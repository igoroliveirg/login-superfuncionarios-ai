import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createStore} from '../store.mjs';
import {createExecution,BUDGET_CONFIRMATION} from '../execution.mjs';
import {createMeta,AppError} from '../meta.mjs';
import {createServer,BASE} from '../server.mjs';

const owner='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002';
function fixture(t){
  const store=createStore(':memory:',randomBytes(32).toString('hex'));
  store.save(owner,'123','secret-fixture',Date.now()+86400000);store.select(owner,'act_1');t.after(()=>store.close());
  const proposal={kind:'daily_budget',assetId:'123',name:'Campanha de teste',level:'campaign',currency:'BRL',beforeMinor:10000,afterMinor:8000,capturedAt:new Date().toISOString()};
  const draft=store.createDraft(owner,'act_1','request-123456789',proposal);
  return {store,draft,input:{id:draft.id,revision:draft.revision,confirmation:BUDGET_CONFIRMATION}};
}

test('budget execution confirms exact revision, verifies result and never repeats a write',async t=>{
  const {store,draft,input}=fixture(t);let amount=10000,writes=0;
  const meta={readBudget:async()=>({currency:'BRL',dailyBudgetMinor:amount}),updateDailyBudget:async(token,account,level,id,value)=>{assert.equal(token,'secret-fixture');assert.equal(account,'act_1');assert.equal(id,'123');writes++;amount=value;}};
  const engine=createExecution({store,meta,enabled:true});
  await assert.rejects(()=>engine.applyBudget(owner,'act_1','secret-fixture',{...input,confirmation:false}),e=>e.status===400);
  await assert.rejects(()=>engine.applyBudget(owner,'act_1','secret-fixture',{...input,revision:2}),e=>e.status===409);
  assert.equal(writes,0);
  const result=await engine.applyBudget(owner,'act_1','secret-fixture',input);
  assert.equal(result.execution.status,'succeeded');assert.equal(result.execution.result.observedMinor,8000);
  assert.equal(result.draft.status,'succeeded');assert.equal(writes,1);
  await engine.applyBudget(owner,'act_1','secret-fixture',input);
  await engine.verify(owner,'act_1',draft.id,'secret-fixture');assert.equal(writes,1);
  assert.equal(store.execution(other,'act_1',draft.id),null);
  await assert.rejects(()=>engine.applyBudget(other,'act_1','secret-fixture',input),e=>e.status===404);
});

test('concurrent confirmations claim only one operation',async t=>{
  const {store,input}=fixture(t);let release,writes=0,amount=10000;
  const held=new Promise(r=>release=r);
  const engine=createExecution({store,enabled:true,meta:{readBudget:async()=>{await held;return {currency:'BRL',dailyBudgetMinor:amount};},updateDailyBudget:async()=>{writes++;amount=8000;}}});
  const first=engine.applyBudget(owner,'act_1','secret-fixture',input);
  const second=await engine.applyBudget(owner,'act_1','secret-fixture',input);
  assert.equal(second.execution.status,'checking');release();await first;assert.equal(writes,1);
});

test('changed budget, currency, permission or selection stops before transmission',async t=>{
  for(const failure of ['budget','currency','permissions','selection']){
    const child=await t.test(failure,async t=>{
      const {store,input}=fixture(t);let writes=0;
      const engine=createExecution({store,enabled:true,meta:{readBudget:async()=>{
        if(failure==='permissions')throw new AppError(403,'Sem permissão de alteração.');
        if(failure==='selection')store.select(owner,'act_2');
        return {currency:failure==='currency'?'USD':'BRL',dailyBudgetMinor:failure==='budget'?12000:10000};
      },updateDailyBudget:async()=>{writes++;}}});
      const result=await engine.applyBudget(owner,'act_1','secret-fixture',input);
      assert.equal(result.execution.status,'failed');assert.equal(writes,0);
    });
  }
});

test('timeout after a committed write is uncertain and reconciliation is read-only',async t=>{
  const {store,draft,input}=fixture(t);let amount=10000,writes=0;
  const engine=createExecution({store,enabled:true,meta:{readBudget:async()=>({currency:'BRL',dailyBudgetMinor:amount}),updateDailyBudget:async()=>{writes++;amount=8000;throw Error('timeout with sensitive response');}}});
  const result=await engine.applyBudget(owner,'act_1','secret-fixture',input);
  assert.equal(result.execution.status,'uncertain');assert.equal(JSON.stringify(result).includes('sensitive'),false);
  await engine.applyBudget(owner,'act_1','secret-fixture',input);assert.equal(writes,1);
  const verified=await engine.verify(owner,'act_1',draft.id,'secret-fixture');assert.equal(verified.execution.status,'succeeded');assert.equal(writes,1);
});

test('stale interrupted preflight cannot later send and failed verification never fabricates success',async t=>{
  const {store,draft,input}=fixture(t);store.beginExecution(owner,'act_1',draft.id,1);
  const engine=createExecution({store,meta:{},enabled:true,now:()=>Date.now()+120000});
  assert.equal((await engine.verify(owner,'act_1',draft.id,'secret-fixture')).execution.status,'failed');
  assert.equal(store.markSending(owner,'act_1',draft.id),false);
});

test('Meta adapter validates owner and permissions, sends only integer daily_budget',async()=>{
  const requests=[];
  const meta=createMeta({version:'v26.0',appId:'app',secret:'fixture'},async(input,options)=>{
    const url=new URL(input);requests.push({url,options});
    if(url.pathname.endsWith('debug_token'))return Response.json({data:{is_valid:true,app_id:'app',scopes:['ads_read','ads_management']}});
    if(url.pathname.endsWith('me/adaccounts'))return Response.json({data:[{id:'act_1',currency:'BRL'}]});
    if(options.method==='POST'){assert.deepEqual([...options.body],[['daily_budget','8000']]);return Response.json({success:true});}
    return Response.json({id:'123',account_id:'1',daily_budget:'10000',lifetime_budget:'0'});
  });
  assert.equal((await meta.readBudget('fixture-token','act_1','campaign','123')).dailyBudgetMinor,10000);
  await meta.updateDailyBudget('fixture-token','act_1','campaign','123',8000);
  assert.equal(requests.filter(r=>r.options.method==='POST').length,1);
  await assert.rejects(()=>meta.updateDailyBudget('token','act_1','campaign','123',1.1));
  await assert.rejects(()=>meta.readBudget('token','act_2','campaign','123'),e=>e.status===403);
  assert.ok(requests.every(r=>r.url.origin==='https://graph.facebook.com'));
  assert.ok(requests.every(r=>!r.url.searchParams.has('daily_budget')));
});

test('HTTP execution requires auth, origin, account and confirmation; disabled environment stays read-only',async t=>{
  const {store,draft,input}=fixture(t);let amount=10000,writes=0;
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture',budgetExecution:true};
  const meta={readBudget:async()=>({currency:'BRL',dailyBudgetMinor:amount}),updateDailyBudget:async()=>{writes++;amount=8000;}};
  const server=createServer({config,store,meta,fetcher:async()=>Response.json({id:owner,email_confirmed_at:'2026-01-01'})});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));config.origin=`http://127.0.0.1:${server.address().port}`;t.after(()=>server.close());
  const call=async(body,headers={})=>fetch(config.origin+BASE+'/api/execute-budget',{method:'POST',headers:{Origin:config.origin,Authorization:'Bearer test','Content-Type':'application/json',...headers},body:JSON.stringify(body)});
  assert.equal((await call({account:'act_1',...input},{Authorization:''})).status,401);
  assert.equal((await call({account:'act_1',...input},{Origin:'https://evil.test'})).status,403);
  assert.equal((await call({account:'act_2',...input})).status,409);
  assert.equal((await call({account:'act_1',...input,confirmation:null})).status,400);
  assert.equal(writes,0);
  const response=await call({account:'act_1',...input});assert.equal(response.status,200);assert.equal((await response.json()).execution.status,'succeeded');assert.equal(writes,1);
  await call({account:'act_1',...input});assert.equal(writes,1);
  const disabled=createExecution({store,meta});await assert.rejects(()=>disabled.applyBudget(owner,'act_1','secret-fixture',input),e=>e.status===503);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {followupWindow,followupSnapshot} from '../budget-followup.mjs';
import {createStore} from '../store.mjs';
import {createServer,BASE} from '../server.mjs';

test('followup excludes confirmation day, uses account timezone and caps 30 days',()=>{
  const execution={status:'succeeded',result:{verifiedAt:'2026-09-01T01:00:00Z'}};
  assert.equal(followupWindow(execution,'America/Sao_Paulo',Date.parse('2026-09-01T12:00:00Z')),null);
  assert.deepEqual(followupWindow(execution,'America/Sao_Paulo',Date.parse('2026-09-04T12:00:00Z')),{since:'2026-09-01',until:'2026-09-03'});
  assert.deepEqual(followupWindow(execution,'America/Sao_Paulo',Date.parse('2026-11-04T12:00:00Z')),{since:'2026-09-01',until:'2026-09-30'});
  assert.throws(()=>followupWindow({...execution,status:'uncertain'},'UTC'),e=>e.status===409);
});
test('followup preserves metric unit, missing data and rejects incomplete ranges',()=>{
  const range={since:'2026-09-01',until:'2026-09-03'},proposal={baseline:{measurement:{goal:'impressions'}}};
  const row={start:range.since,end:range.until,spend:100,impressions:10000};
  assert.equal(followupSnapshot(proposal,row,range).measurement.cost,10);
  assert.equal(followupSnapshot(proposal,row,range).measurement.costUnit,1000);
  assert.equal(followupSnapshot(proposal,{...row,spend:null},range).measurement.cost,null);
  assert.throws(()=>followupSnapshot(proposal,{...row,end:'2026-09-02'},range),e=>e.status===422);
});
test('authenticated followup persists observations scoped to owner and account without Meta writes',async t=>{
  const owner='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002';
  const store=createStore(':memory:',randomBytes(32).toString('hex'));
  for(const id of [owner,other]){store.save(id,'123','fixture',Date.now()+86400000);store.select(id,'act_1');}
  const draft=store.createDraft(owner,'act_1','followup-request-fixture',{kind:'daily_budget',assetId:'123',level:'campaign',currency:'BRL',baseline:{measurement:{goal:'leads'}}});
  store.beginExecution(owner,'act_1',draft.id,1);store.markSending(owner,'act_1',draft.id);
  store.finishExecution(owner,'act_1',draft.id,'succeeded',{verifiedAt:'2026-01-01T12:00:00Z'},['sending']);
  let reads=0;
  const meta={accounts:async()=>[{id:'act_1',currency:'BRL',timezone:'UTC'}],assets:async(_token,_account,_period,level,range)=>{
    if(!range)return {rows:level==='campaign'?[{id:'900',objective:'OUTCOME_AWARENESS'}]:[{id:'901',campaignId:'900',objective:null,dailyBudget:100,spend:100,impressions:10000,leads:10}]};
    reads++;assert.equal(level,'campaign');assert.deepEqual(range,{since:'2026-01-02',until:'2026-01-31'});
    return {rows:[{id:'123',start:range.since,end:range.until,spend:100,leads:10}]};
  }};
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const server=createServer({store,config,meta,fetcher:async(_url,opts)=>Response.json({id:opts.headers.Authorization==='Bearer other'?other:owner,email_confirmed_at:'2026-01-01'})});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));config.origin='http://127.0.0.1:'+server.address().port;
  t.after(()=>{server.close();store.close();});
  const call=async(method,who='user')=>fetch(config.origin+BASE+'/api/budget-followup?account=act_1&id='+draft.id,{method,headers:{Authorization:'Bearer '+who,Origin:config.origin,'Content-Type':'application/json'},...(method==='POST'?{body:JSON.stringify({account:'act_1',id:draft.id})}:{})});
  assert.equal((await call('POST','other')).status,404);
  const response=await call('POST');assert.equal(response.status,200);assert.equal((await response.json()).observations[0].measurement.cost,10);
  assert.equal((await call('POST')).status,200);
  assert.equal((await (await call('GET')).json()).observations.length,1);
  assert.equal(reads,2);assert.deepEqual(store.budgetObservations(other,'act_1',draft.id),[]);
  const createAdset=async requestId=>fetch(config.origin+BASE+'/api/drafts',{method:'POST',headers:{Authorization:'Bearer user',Origin:config.origin,'Content-Type':'application/json'},body:JSON.stringify({account:'act_1',requestId,assetId:'901',level:'adset',amount:80,reason:'Test'})});
  const adset=await createAdset('followup-adset-inherited');assert.equal(adset.status,201);
  assert.equal((await adset.json()).draft.proposal.baseline.measurement.costUnit,1000);
  const workspace=store.workspace(owner,'act_1');workspace.value.campaigns['900']={goal:'leads',targetCost:20};
  store.saveWorkspace(owner,'act_1',workspace.value,workspace.revision);
  const overridden=await createAdset('followup-adset-override');assert.equal(overridden.status,201);
  assert.equal((await overridden.json()).draft.proposal.baseline.measurement.goal,'leads');
  store.remove(owner);assert.deepEqual(store.budgetObservations(owner,'act_1',draft.id),[]);
});

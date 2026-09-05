import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdtempSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {createStore} from '../store.mjs';
import {createServer,BASE} from '../server.mjs';
import {BUDGET_CONFIRMATION} from '../execution.mjs';

const owner='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002';
async function fixture(t){
  const store=createStore(':memory:',randomBytes(32).toString('hex'));
  for(const who of [owner,other]){store.save(who,'123','fixture-token',Date.now()+86400000);store.select(who,'act_1');}
  let amount=10000,writes=0,afterRead=()=>{};
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture',budgetExecution:true};
  const meta={accounts:async()=>[{id:'act_1',currency:'BRL'}],assets:async()=>{await afterRead();return {rows:[{id:'123',name:'Campanha de teste',dailyBudget:amount/100}]};},readBudget:async()=>({currency:'BRL',dailyBudgetMinor:amount}),updateDailyBudget:async(_token,_account,_level,_id,value)=>{writes++;amount=value;}};
  const server=createServer({store,config,meta,fetcher:async(_url,opts)=>Response.json({id:opts.headers.Authorization==='Bearer other'?other:owner,email_confirmed_at:'2026-01-01'})});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));config.origin=`http://127.0.0.1:${server.address().port}`;
  t.after(()=>{server.close();store.close();});
  const call=async(path,input,who='user',origin=config.origin)=>{
    const response=await fetch(config.origin+BASE+'/api/'+path,{method:input?'POST':'GET',headers:{Authorization:'Bearer '+who,Origin:origin,'Content-Type':'application/json'},body:input?JSON.stringify(input):undefined});
    return {status:response.status,data:await response.json()};
  };
  const initial={account:'act_1',requestId:'stable-draft-request',level:'campaign',assetId:'123',amount:80,reason:'Revisão inicial.'};
  const created=await call('drafts',initial);assert.equal(created.status,201);
  const draft=created.data.draft,input={account:'act_1',id:draft.id,revision:1,amount:70,reason:'Nova proposta privada.'};
  return {store,call,draft,input,initial,writes:()=>writes,setAmount:value=>{amount=value;},afterRead:fn=>{afterRead=fn;}};
}

test('editing refreshes remote baseline and old approval cannot execute the new revision',async t=>{
  const f=await fixture(t);f.setAmount(12000);
  const edited=await f.call('edit-draft',f.input);assert.equal(edited.status,200);
  assert.equal(edited.data.draft.id,f.draft.id);assert.equal(edited.data.draft.revision,2);
  assert.equal(edited.data.draft.proposal.beforeMinor,12000);assert.equal(edited.data.draft.proposal.afterMinor,7000);
  assert.equal(edited.data.draft.status,'draft');assert.equal(f.writes(),0);
  const approval={account:'act_1',id:f.draft.id,revision:1,confirmation:BUDGET_CONFIRMATION};
  assert.equal((await f.call('execute-budget',approval)).status,409);assert.equal(f.writes(),0);
  assert.equal((await f.call('cancel-draft',{account:'act_1',id:f.draft.id,revision:1})).status,409);
  const executed=await f.call('execute-budget',{...approval,revision:2});
  assert.equal(executed.data.execution.status,'succeeded');assert.equal(executed.data.execution.approvedRevision,2);assert.equal(f.writes(),1);
  assert.equal((await f.call('edit-draft',{...f.input,revision:2})).status,409);
});

test('edit protects account, owner, origin and proposal identity',async t=>{
  const f=await fixture(t);
  assert.equal((await f.call('edit-draft',{...f.input,account:'act_2'})).status,409);
  assert.equal((await f.call('edit-draft',f.input,'other')).status,404);
  assert.equal((await f.call('edit-draft',f.input,'user','https://wrong.test')).status,403);
  assert.equal((await f.call('edit-draft',{...f.input,assetId:'999'})).status,400);
  assert.equal((await f.call('edit-draft',{...f.input,amount:70.123})).status,400);
  assert.equal((await f.call('edit-draft',{...f.input,amount:100})).status,400);
  assert.equal(f.store.draft(owner,'act_1',f.draft.id).revision,1);assert.equal(f.writes(),0);
});

test('concurrent edits and retries cannot overwrite a newer proposal',async t=>{
  const f=await fixture(t);
  const responses=await Promise.all([f.call('edit-draft',f.input),f.call('edit-draft',{...f.input,amount:60})]);
  assert.deepEqual(responses.map(r=>r.status).sort(),[200,409]);
  const saved=f.store.draft(owner,'act_1',f.draft.id);
  assert.equal(saved.revision,2);
  assert.equal((await f.call('edit-draft',f.input)).status,409);
  // A replay of the original creation request must not restore its old values.
  const replay=await f.call('drafts',f.initial);
  assert.equal(replay.data.draft.revision,2);assert.deepEqual(replay.data.draft.proposal,saved.proposal);
  assert.equal(f.writes(),0);
});

test('edit revalidates selection and concurrent execution after its external read',async t=>{
  const f=await fixture(t);
  f.afterRead(()=>f.store.select(owner,'act_2'));
  assert.equal((await f.call('edit-draft',f.input)).status,409);
  f.store.select(owner,'act_1');
  f.afterRead(()=>f.store.beginExecution(owner,'act_1',f.draft.id,1));
  assert.equal((await f.call('edit-draft',f.input)).status,409);
  assert.equal(f.store.draft(owner,'act_1',f.draft.id).revision,1);
  assert.equal(f.store.execution(owner,'act_1',f.draft.id).status,'checking');assert.equal(f.writes(),0);
});

test('edited draft and execution receipt survive reopening storage without exposing content',()=>{
  const filename=mkdtempSync(tmpdir()+'/sf-draft-edit-')+'/db.sqlite',key=randomBytes(32).toString('hex');
  let store=createStore(filename,key);
  const proposal={kind:'daily_budget',level:'campaign',assetId:'123',period:'last_7d',beforeMinor:10000,afterMinor:8000,reason:'Private edit persistence fixture'};
  const draft=store.createDraft(owner,'act_1','stable-draft-request',proposal);
  store.editDraft(owner,'act_1',draft.id,1,{...proposal,afterMinor:7000});
  store.beginExecution(owner,'act_1',draft.id,2);assert.equal(store.markSending(owner,'act_1',draft.id),true);
  store.finishExecution(owner,'act_1',draft.id,'uncertain',{message:'Conferir resultado'},['sending']);store.close();
  store=createStore(filename,key);
  assert.equal(store.draft(owner,'act_1',draft.id).revision,2);assert.equal(store.draft(owner,'act_1',draft.id).status,'uncertain');
  assert.equal(store.execution(owner,'act_1',draft.id).approvedRevision,2);
  assert.throws(()=>store.editDraft(owner,'act_1',draft.id,2,proposal),e=>e.status===409);
  assert.equal(store.draft(other,'act_1',draft.id),null);store.close();
  assert.equal(readFileSync(filename).includes(Buffer.from(proposal.reason)),false);
});

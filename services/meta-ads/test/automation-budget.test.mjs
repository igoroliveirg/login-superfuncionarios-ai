import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createStore} from '../store.mjs';
import {validateAutomation,createAutomationWorker,BUDGET_AUTOMATION_CONFIRMATION} from '../automations.mjs';
import {createServer,BASE} from '../server.mjs';
const owner='00000000-0000-4000-8000-000000000001',account='act_1';
const value={name:'Verba',campaignIds:['1'],metric:'spend',op:'gt',threshold:1,period:'last_7d',intervalMinutes:60,maxRuns:10,action:'budget',budget:{percent:10,currency:'BRL',maxDailyMinor:20000,maxChangeMinor:1500,maxTotalChangeMinor:2100}};
function setup(t,patch={}){
  const store=createStore(':memory:',randomBytes(32).toString('hex'));t.after(()=>store.close());let time=Date.now(),budget=10000,writes=0;
  store.save(owner,'1','fixture',time+86400000);store.select(owner,account);
  const r=store.createAutomation(owner,account,{...value,...patch},time);store.setAutomationStatus(owner,account,r.id,1,'active',time);
  const meta={assets:async()=>({rows:[{id:'1',name:'Campanha',spend:100}]}),readBudget:async()=>({currency:'BRL',dailyBudgetMinor:budget}),updateDailyBudget:async(_t,_a,_l,id,after)=>{assert.equal(id,'1');writes++;budget=after;}};
  const worker=createAutomationWorker({store,meta,budgetEnabled:true,now:()=>time});
  return {store,r,meta,worker,advance:()=>time+=3600000,writes:()=>writes,budget:()=>budget,time:()=>time};
}
test('budget rule validates percentage, supported currency and explicit independent caps',()=>{
  assert.deepEqual(validateAutomation(value),value);
  for(const b of [{percent:0},{percent:21},{currency:'JPY'},{maxDailyMinor:0},{maxChangeMinor:NaN},{maxTotalChangeMinor:1.5}])assert.throws(()=>validateAutomation({...value,budget:{...value.budget,...b}}));
});
test('budget recurrence verifies values, counts absolute changes and blocks when lifetime ceiling is reached',async t=>{
  const s=setup(t);await s.worker.tick();assert.equal(s.writes(),1);assert.equal(s.budget(),11000);
  assert.equal(s.store.automationActions(owner,account,s.r.id)[0].status,'verified');
  s.advance();await s.worker.tick();assert.equal(s.budget(),12100);assert.equal(s.store.automation(owner,account,s.r.id).value.totalChangeMinor,2100);
  s.advance();await s.worker.tick();assert.equal(s.writes(),2);assert.equal(s.store.automation(owner,account,s.r.id).status,'blocked');
  assert.match(s.store.automationRuns(owner,account,s.r.id)[0].actions[0].message,/tetos/);
});
test('daily cap, per-change cap, currency mismatch and disabled capability prevent writes',async t=>{
  for(const patch of [{budget:{...value.budget,maxDailyMinor:10000}},{budget:{...value.budget,maxChangeMinor:999}},{budget:{...value.budget,currency:'USD'}}]){
    const s=setup(t,patch);await s.worker.tick();assert.equal(s.writes(),0);
  }
  const s=setup(t);await createAutomationWorker({store:s.store,meta:s.meta,now:s.time}).tick();assert.equal(s.writes(),0);
});
test('uncertain send is never retried and prevents a second rule from updating the same campaign',async t=>{
  const s=setup(t),update=s.meta.updateDailyBudget;s.meta.updateDailyBudget=async(...a)=>{await update(...a);throw Error('secret transport failure');};
  await s.worker.tick();assert.equal(s.writes(),1);const action=s.store.automationActions(owner,account,s.r.id)[0];assert.equal(action.status,'uncertain');assert.equal(JSON.stringify(action).includes('secret'),false);
  const other=s.store.createAutomation(owner,account,value,s.time());s.store.setAutomationStatus(owner,account,other.id,1,'active',s.time());await s.worker.tick();assert.equal(s.writes(),1);
  const current=s.store.automation(owner,account,s.r.id);s.store.setAutomationStatus(owner,account,s.r.id,current.revision,'active',s.time());s.advance();await s.worker.tick();assert.equal(s.writes(),1);
});
test('edit in preflight suspends old revision and preserves history; no old authorization reaches Meta',async t=>{
  const s=setup(t),read=s.meta.readBudget;
  s.meta.readBudget=async()=>{const r=s.store.automation(owner,account,s.r.id);s.store.editAutomation(owner,account,r.id,r.revision,{...value,name:'Nova regra'},s.time());return read();};
  await s.worker.tick();assert.equal(s.writes(),0);const updated=s.store.automation(owner,account,s.r.id);
  assert.equal(updated.status,'suspended');assert.equal(updated.value.name,'Nova regra');assert.equal(updated.value.runCount,1);assert.equal(s.store.automationVersions(owner,account,s.r.id)[0].value.name,'Verba');
  assert.throws(()=>s.store.editAutomation(owner,account,s.r.id,2,value),e=>e.status===409);
  const history=s.store.automationRuns(owner,account,s.r.id)[0];assert.equal(history.authorizedRule.name,'Verba');assert.equal(history.authorizedRule.authorization.revision,2);
});
test('suspension after dispatch preserves the verified remote result and stops future actions',async t=>{
  const s=setup(t),update=s.meta.updateDailyBudget;
  s.meta.updateDailyBudget=async(...a)=>{await update(...a);const r=s.store.automation(owner,account,s.r.id);s.store.setAutomationStatus(owner,account,r.id,r.revision,'suspended',s.time());};
  await s.worker.tick();assert.equal(s.writes(),1);assert.equal(s.store.automationActions(owner,account,s.r.id)[0].status,'verified');assert.equal(s.store.automationRuns(owner,account,s.r.id)[0].status,'cancelled');
  s.advance();await s.worker.tick();assert.equal(s.writes(),1);
});
test('manual and automatic reservations protect the same campaign across owners',async t=>{
  const s=setup(t),other='other',proposal={kind:'daily_budget',level:'campaign',assetId:'1',currency:'BRL',beforeMinor:10000,afterMinor:11000};
  const draft=s.store.createDraft(other,account,'request-one',proposal);s.store.beginExecution(other,account,draft.id,1);s.store.markSending(other,account,draft.id);
  await s.worker.tick();assert.equal(s.writes(),0);
  s.store.finishExecution(other,account,draft.id,'succeeded',{},['sending']);
  const r=s.store.automation(owner,account,s.r.id);s.store.setAutomationStatus(owner,account,r.id,r.revision,'active',s.time());s.advance();
  const run=s.store.claimAutomation(s.time());s.store.reserveAutomationAction(run,'1',10000,11000,'BRL',s.time(),'fixture');
  const next=s.store.createDraft(other,account,'request-two',proposal);s.store.beginExecution(other,account,next.id,1);assert.throws(()=>s.store.markSending(other,account,next.id),e=>e.status===409);
});
test('API previews exact budgets, requires budget opt-in, edits suspended and verifies uncertain sends without retry',async t=>{
  const s=setup(t),config={automations:true,budgetExecution:true,origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const server=createServer({config,store:s.store,meta:s.meta,fetcher:async()=>Response.json({id:owner,email_confirmed_at:'2026-01-01'})});await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>server.close());config.origin=`http://127.0.0.1:${server.address().port}`;
  const call=body=>fetch(config.origin+BASE+'/api/automations',{method:'POST',headers:{Authorization:'Bearer fixture',Origin:config.origin,'Content-Type':'application/json'},body:JSON.stringify({account,...body})});
  const preview=await(await call({operation:'simulate',value})).json();assert.equal(preview.result.items[0].budget.afterMinor,11000);assert.equal(s.writes(),0);
  assert.equal((await call({operation:'activate',id:s.r.id,revision:2,confirmation:'ATIVAR MONITORAMENTO'})).status,400);
  assert.equal((await call({operation:'activate',id:s.r.id,revision:2,confirmation:BUDGET_AUTOMATION_CONFIRMATION})).status,200);
  const edit=await(await call({operation:'edit',id:s.r.id,revision:3,value:{...value,name:'Editada'}})).json();assert.equal(edit.automation.status,'suspended');assert.equal(edit.automation.revision,4);
  assert.equal((await call({operation:'activate',id:s.r.id,revision:4,confirmation:BUDGET_AUTOMATION_CONFIRMATION})).status,200);
  const run=s.store.claimAutomation(Date.now()+1),action=s.store.reserveAutomationAction(run,'1',10000,11000,'BRL',Date.now()-60001,'fixture');
  const verify={operation:'verify-budget',id:s.r.id,actionId:action.id};assert.equal((await(await call(verify)).json()).verified,false);
  s.meta.readBudget=async()=>({currency:'BRL',dailyBudgetMinor:11000});assert.equal((await(await call(verify)).json()).verified,true);assert.equal(s.writes(),0);
});

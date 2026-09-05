import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createStore} from '../store.mjs';
import {validateAutomation,evaluateAutomation,createAutomationWorker,AUTOMATION_CONFIRMATION} from '../automations.mjs';
import {createServer,BASE} from '../server.mjs';
const owner='00000000-0000-4000-8000-000000000001',account='act_1';
const value={name:'Custo alto',campaignIds:['1'],metric:'cpl',op:'gt',threshold:20,period:'last_7d',intervalMinutes:60,maxRuns:2,action:'monitor'};
function setup(t,filename=':memory:',key=randomBytes(32).toString('hex')){
  const store=createStore(filename,key);t.after(()=>store.close());store.save(owner,'1','fixture',Date.now()+86400000);store.select(owner,account);
  return store;
}
test('automation validates finite scope and limits; no missing metric becomes zero or matches',()=>{
  assert.deepEqual(validateAutomation(value),value);
  for(const patch of [{campaignIds:[]},{campaignIds:['1','1']},{metric:'anything'},{threshold:Infinity},{maxRuns:0},{intervalMinutes:1},{action:'budget'},{action:'ai'}])assert.throws(()=>validateAutomation({...value,...patch}));
  const result=evaluateAutomation({...value,campaignIds:['1','2','3']},[{id:'1',name:'A',spend:100,leads:4},{id:'2',name:'B',spend:100,leads:null}]);
  assert.equal(result.matched,1);assert.equal(result.items[1].observed,null);assert.deepEqual(result.missing,['3']);
});
test('two workers claim each scheduled occurrence once, skip catch-up bursts, stop at cap and preserve history across reopen',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'ads-rules-')),key=randomBytes(32).toString('hex');t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const first=setup(t,join(dir,'db.sqlite'),key),second=createStore(join(dir,'db.sqlite'),key);t.after(()=>second.close());
  let time=Date.now(),calls=0;
  const r=first.createAutomation(owner,account,value,time);assert.equal(r.status,'suspended');assert.equal(first.claimAutomation(time),null);
  first.setAutomationStatus(owner,account,r.id,1,'active',time);
  const meta={assets:async()=>{calls++;return {rows:[{id:'1',name:'A',leads:4,spend:100}]};}};
  const a=createAutomationWorker({store:first,meta,now:()=>time}),b=createAutomationWorker({store:second,meta,now:()=>time});
  await Promise.all([a.tick(),b.tick()]);assert.equal(calls,1);assert.equal(first.automationRuns(owner,account,r.id)[0].matched,1);
  time+=21600000;await Promise.all([a.tick(),b.tick()]);assert.equal(calls,2);assert.equal(first.automation(owner,account,r.id).status,'completed');
  assert.equal(await a.tick(),null);assert.equal(first.automationRuns('other',account,r.id).length,0);
  const reopened=createStore(join(dir,'db.sqlite'),key);assert.equal(reopened.automationRuns(owner,account,r.id).length,2);reopened.close();
});
test('suspension in flight cancels results, revoked token blocks and an abandoned claim is not replayed',async t=>{
  const store=setup(t);let time=Date.now(),release;
  let r=store.createAutomation(owner,account,value,time);r=store.setAutomationStatus(owner,account,r.id,1,'active',time);
  const worker=createAutomationWorker({store,now:()=>time,meta:{assets:()=>new Promise(resolve=>{release=resolve;})}});
  const work=worker.tick();store.setAutomationStatus(owner,account,r.id,r.revision,'suspended',time);
  release({rows:[{id:'1',leads:1,spend:30}]});await work;
  assert.equal(store.automationRuns(owner,account,r.id)[0].status,'cancelled');
  r=store.automation(owner,account,r.id);r=store.setAutomationStatus(owner,account,r.id,r.revision,'active',time);
  time++;const claim=store.claimAutomation(time);assert.ok(claim);time+=300001;assert.equal(store.claimAutomation(time),null);
  assert.equal(store.automation(owner,account,r.id).status,'blocked');assert.equal(store.automationRuns(owner,account,r.id)[0].status,'interrupted');
  const other=store.createAutomation(owner,account,value,time);store.setAutomationStatus(owner,account,other.id,1,'active',time);
  store.select(owner,'act_2');await createAutomationWorker({store,meta:{assets:()=>assert.fail('No API call after revocation')},now:()=>time}).tick();
  assert.equal(store.automation(owner,account,other.id).status,'blocked');
  store.remove(owner);assert.deepEqual(store.automations(owner,account),[]);assert.deepEqual(store.automationRuns(owner,account,r.id),[]);
});
test('authenticated API simulates exact scope, stores suspended, requires opt-in and protects revisions',async t=>{
  const store=setup(t),config={automations:true,origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const server=createServer({config,store,fetcher:async()=>Response.json({id:owner,email_confirmed_at:'2026-01-01'}),meta:{assets:async()=>({rows:[{id:'1',name:'A',spend:100,leads:4}]})}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>server.close());config.origin=`http://127.0.0.1:${server.address().port}`;
  const call=body=>fetch(config.origin+BASE+'/api/automations',{method:body?'POST':'GET',headers:{Authorization:'Bearer fixture',Origin:config.origin,'Content-Type':'application/json'},body:body?JSON.stringify({account,...body}):undefined});
  const simulation=await(await call({operation:'simulate',value})).json();assert.equal(simulation.result.matched,1);assert.equal(store.automations(owner,account).length,0);
  assert.equal((await call({operation:'create',value:{...value,campaignIds:['999']}})).status,403);
  const saved=await(await call({operation:'create',value})).json();assert.equal(saved.automation.status,'suspended');
  const input={operation:'activate',id:saved.automation.id,revision:1};assert.equal((await call(input)).status,400);
  const active=await(await call({...input,confirmation:AUTOMATION_CONFIRMATION})).json();assert.equal(active.automation.status,'active');
  assert.equal((await call({...input,confirmation:AUTOMATION_CONFIRMATION})).status,409);
  assert.equal((await call({operation:'suspend',id:input.id,revision:2})).status,200);
  const list=await(await call()).json();assert.equal(list.automations[0].status,'suspended');assert.equal(list.workerEnabled,true);
});

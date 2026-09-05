import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createStore} from '../store.mjs';
import {createByok} from '../byok.mjs';
import {createCampaignAudit} from '../campaign-audit.mjs';
import {createAutomationWorker,validateAutomation,AUDIT_AUTOMATION_CONFIRMATION} from '../automations.mjs';
import {createServer,BASE} from '../server.mjs';
const owner='11111111-1111-4111-8111-111111111111',account='act_1',key='sk-syntheticOnlyNoRealConsumption123456';
const value={name:'Auditoria paga',campaignIds:['1'],metric:'spend',op:'gt',threshold:0,period:'last_7d',intervalMinutes:60,maxRuns:10,action:'audit',maxAiCalls:1};
const output=()=>Response.json({status:'completed',usage:{input_tokens:10,output_tokens:5},output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({findings:[{campaignId:'1',metric:'spend',hypothesis:'reference',nextStep:'Conferir a referência.'}]})}]}]});
function setup(t){
  const store=createStore(':memory:',randomBytes(32).toString('hex'));t.after(()=>store.close());let time=Date.now(),paid=0,spend=100;
  store.save(owner,'1','meta-fixture',time+86400000);store.select(owner,account);store.saveAiCredential(owner,{key,textLimit:20,imageLimit:0},null);
  const r=store.createAutomation(owner,account,value,time);store.setAutomationStatus(owner,account,r.id,1,'active',time,store.aiCredential(owner).revision);
  const meta={assets:async()=>({rows:[{id:'1',name:'A',objective:'OUTCOME_LEADS',spend,leads:5,start:'2026-08-01',end:'2026-08-07'}]}),accounts:async()=>[{id:account,currency:'BRL',timezone:'America/Sao_Paulo'}]};
  const transport={call:async()=>output()};
  const ownAi=createByok({store,fetcher:async(url,options)=>{assert.equal(String(url),'https://api.openai.com/v1/responses');assert.equal(options.headers.Authorization,'Bearer '+key);paid++;return transport.call();}});
  const membership={check:async()=>{}};
  const auditor=createCampaignAudit({store,ownAi}),worker=createAutomationWorker({store,meta,auditor,assertMember:id=>membership.check(id),now:()=>time});
  return {store,r,meta,transport,worker,membership,paid:()=>paid,advance:()=>time+=3600000,change:()=>spend++,time:()=>time};
}
test('recurring audit requires explicit finite AI quota and binds activation to the authorized key revision',t=>{
  assert.deepEqual(validateAutomation(value),value);for(const maxAiCalls of [undefined,0,101,1.5])assert.throws(()=>validateAutomation({...value,maxAiCalls}));
  const s=setup(t),rule=s.store.automation(owner,account,s.r.id);
  assert.throws(()=>s.store.setAutomationStatus(owner,account,rule.id,rule.revision,'active',s.time(),'different-key'),e=>e.status===409);
});
test('scheduled audits reuse cached results, consume one metered call and block new data at routine quota',async t=>{
  const s=setup(t);await s.worker.tick();assert.equal(s.paid(),1);assert.equal(s.store.aiUsage(owner).counts.text,1);assert.equal(s.store.automation(owner,account,s.r.id).value.aiCalls,1);
  s.advance();await s.worker.tick();assert.equal(s.paid(),1);assert.equal(s.store.automationRuns(owner,account,s.r.id)[0].reused,true);
  s.change();s.advance();await s.worker.tick();assert.equal(s.paid(),1);assert.equal(s.store.automation(owner,account,s.r.id).status,'blocked');assert.match(s.store.automationRuns(owner,account,s.r.id)[0].message,/Limite de chamadas/);
  assert.equal(s.store.campaignAudits(owner,account).length,1);
});
test('revoked or unavailable membership blocks before a paid reservation',async t=>{
  for(const deniedAt of [1,2]){const s=setup(t);let checks=0;s.membership.check=async id=>{assert.equal(id,owner);if(++checks===deniedAt)throw Error('revoked');};await s.worker.tick();assert.equal(s.paid(),0);assert.equal(s.store.automation(owner,account,s.r.id).status,'blocked');assert.equal(s.store.automation(owner,account,s.r.id).value.aiCalls||0,0);assert.equal(s.store.campaignAudits(owner,account).length,0);}
  const s=setup(t);await s.worker.tick();s.membership.check=async()=>{throw Error('revoked');};s.advance();await s.worker.tick();assert.equal(s.paid(),1);assert.equal(s.store.automation(owner,account,s.r.id).status,'blocked');
});
test('replacement or suspension before payment prevents calls, and revocation after dispatch never retries',async t=>{
  const a=setup(t);a.meta.accounts=async()=>{a.store.saveAiCredential(owner,{key:'sk-newSyntheticKey1234567890',textLimit:20,imageLimit:0},a.store.aiCredential(owner).revision);return [{id:account}];};await a.worker.tick();assert.equal(a.paid(),0);
  const b=setup(t);b.meta.accounts=async()=>{const r=b.store.automation(owner,account,b.r.id);b.store.setAutomationStatus(owner,account,r.id,r.revision,'suspended',b.time());return [{id:account}];};await b.worker.tick();assert.equal(b.paid(),0);
  const c=setup(t);c.transport.call=async()=>{c.store.removeAiCredential(owner,c.store.aiCredential(owner).revision);return output();};await c.worker.tick();assert.equal(c.paid(),1);assert.equal(c.store.campaignAudits(owner,account)[0].status,'uncertain');c.advance();await c.worker.tick();assert.equal(c.paid(),1);
});
test('API requires separate recurring billing consent and the exact displayed key revision',async t=>{
  const s=setup(t),config={automations:true,byok:true,origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const server=createServer({config,store:s.store,meta:s.meta,membership:{configured:true,assertActive:async()=>{}},fetcher:async url=>{assert.equal(String(url).includes('api.openai.com'),false);return Response.json(String(url).includes('member_access')?[{email:'fixture@example.test'}]:{id:owner,email:'fixture@example.test',email_confirmed_at:'2026-01-01'});}});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>server.close());config.origin=`http://127.0.0.1:${server.address().port}`;
  const call=body=>fetch(config.origin+BASE+'/api/automations',{method:'POST',headers:{Authorization:'Bearer fixture',Origin:config.origin,'Content-Type':'application/json'},body:JSON.stringify({account,...body})});
  const draft=await(await call({operation:'create',value})).json();assert.equal(draft.automation.status,'suspended');
  const input={operation:'activate',id:draft.automation.id,revision:1};
  assert.equal((await call({...input,confirmation:'ATIVAR MONITORAMENTO'})).status,400);
  assert.equal((await call({...input,confirmation:AUDIT_AUTOMATION_CONFIRMATION})).status,409);
  assert.equal((await call({...input,confirmation:AUDIT_AUTOMATION_CONFIRMATION,credentialRevision:'old-revision'})).status,409);
  const activated=await(await call({...input,confirmation:AUDIT_AUTOMATION_CONFIRMATION,credentialRevision:s.store.aiCredential(owner).revision})).json();assert.equal(activated.automation.status,'active');assert.equal(activated.automation.value.authorization.credentialRevision,s.store.aiCredential(owner).revision);
  await call({operation:'suspend',id:draft.automation.id,revision:2});assert.equal(s.paid(),0);
});

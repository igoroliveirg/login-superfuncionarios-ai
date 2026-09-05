import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createStore} from '../store.mjs';
import {defaultWorkspace} from '../workspace.mjs';
import {auditSnapshot,validateAuditResult,createCampaignAudit,publicCampaignAudit} from '../campaign-audit.mjs';
import {createServer,BASE} from '../server.mjs';
const owner='11111111-1111-4111-8111-111111111111',key='sk-fixtureNoRealBilling1234567890';
const rows=[{id:'1',name:'Campanha',objective:'OUTCOME_LEADS',spend:100,leads:5,start:'2026-08-01',end:'2026-08-07',ctr:2}];
const workspace={value:defaultWorkspace(),revision:1};
const snapshot=()=>auditSnapshot({rows,workspace,period:'last_7d',campaignIds:['1']});
const result=()=>({findings:[{campaignId:'1',metric:'cost',hypothesis:'reference',nextStep:'Comparar com a referência da conta.'}]});
const response=value=>({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(value)}]}],usage:{input_tokens:20,output_tokens:10}});
function setup(t){const store=createStore(':memory:',randomBytes(32).toString('hex'));t.after(()=>store.close());return store;}
test('legacy output is retained internally but never exposed as validated recommendations',()=>{
  const old={id:'old',status:'ready',snapshot:snapshot(),result:{summary:'Invented 900%',findings:[]}};
  const output=publicCampaignAudit(old);assert.equal(output.status,'legacy_unvalidated');assert.equal(output.result,undefined);
  assert.equal(old.result.summary,'Invented 900%');assert.ok(!JSON.stringify(output).includes('900%'));
  const current={...old,result:validateAuditResult(result(),snapshot())};assert.deepEqual(publicCampaignAudit(current),current);
});
test('audit rejects invented quantities and budget actions while resolving scoped evidence',()=>{
  for(const observation of ['Investimento de um real.','Investimento de uma dúzia de reais.','Investimento de 999999 BRL.','ROAS de 900%.','Retorno de nove vezes.','Valor ９００.','Valor {{spend}}.']){
    const r=result();r.findings[0].observation=observation;assert.throws(()=>validateAuditResult(r,snapshot()),e=>e.status===502);
  }
  const r=result();assert.equal(validateAuditResult(r,snapshot()).findings[0].observed,20);
  r.findings[0].nextStep='Aumentar orçamento em 500%.';assert.throws(()=>validateAuditResult(r,snapshot()),e=>e.status===502);
  for(const summary of ['ROAS confirmado de 900%.','Valor {{observed}}.']){const r=result();r.summary=summary;assert.throws(()=>validateAuditResult(r,snapshot()),e=>e.status===502);}
});
test('snapshot scopes campaigns and returned evidence uses real numbers, not numbers supplied by the model',()=>{
  assert.throws(()=>auditSnapshot({rows,workspace,period:'last_7d',campaignIds:['9']}),e=>e.status===403);
  const r=result();r.findings[0].observed=999;assert.throws(()=>validateAuditResult(r,snapshot()));
  for(const patch of [{campaignId:'9'},{metric:'frequency'},{metric:'revenue'},{observation:''}]){const r=result();Object.assign(r.findings[0],patch);assert.throws(()=>validateAuditResult(r,snapshot()));}
});
test('matching data reuses one paid result; concurrent requests, invalid output and revocation never retry',async t=>{
  const store=setup(t);let calls=0,release;
  const service=createCampaignAudit({store,ownAi:{relay:()=>{calls++;return new Promise(r=>release=r);}}});
  const first=service.analyze(owner,'act_1',snapshot());await assert.rejects(()=>service.analyze(owner,'act_1',snapshot()),e=>e.status===409);release(response(result()));const ready=await first;
  const reused=await service.analyze(owner,'act_1',snapshot());assert.equal(reused.reused,true);assert.equal(reused.audit.id,ready.audit.id);assert.equal(calls,1);assert.deepEqual(store.campaignAudits('other','act_1'),[]);
  const changed={...snapshot(),contextRevision:2};let authorized=true;
  const work=service.analyze(owner,'act_1',changed,()=>{if(!authorized)throw Error('revoked');});authorized=false;release(response(result()));await assert.rejects(()=>work);await assert.rejects(()=>service.analyze(owner,'act_1',changed),e=>e.status===409);assert.equal(calls,2);
});
test('HTTP audit uses own metered key, requires consent, reuses cache and never falls back without a user key',async t=>{
  const store=setup(t);store.save(owner,'1','meta-fixture',Date.now()+60000);store.select(owner,'act_1');store.saveAiCredential(owner,{key,textLimit:5,imageLimit:0},null);
  let paid=0;
  const config={byok:true,origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const server=createServer({config,store,meta:{assets:async()=>({rows}),accounts:async()=>[{id:'act_1',currency:'BRL',timezone:'America/Sao_Paulo'}]},fetcher:async(url,options)=>{
    if(String(url).includes('api.openai.com')){paid++;assert.equal(options.headers.Authorization,'Bearer '+key);const body=JSON.parse(options.body);assert.equal(body.store,false);assert.equal(body.text.format.strict,true);return Response.json(response(result()));}
    return Response.json(String(url).includes('member_access')?[{email:'member@example.test'}]:{id:owner,email:'member@example.test',email_confirmed_at:'2026-01-01'});
  }});await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>server.close());config.origin=`http://127.0.0.1:${server.address().port}`;
  const call=body=>fetch(config.origin+BASE+'/api/campaign-audits',{method:body?'POST':'GET',headers:{Authorization:'Bearer fixture',Origin:config.origin,'Content-Type':'application/json'},body:body?JSON.stringify({account:'act_1',...body}):undefined});
  assert.equal((await call({campaignIds:['1']})).status,400);assert.equal(paid,0);
  const input={campaignIds:['1'],credentialRevision:(await(await call()).json()).ai.revision,confirmation:'ANALISAR COM MINHA OPENAI'};
  store.saveAiCredential(owner,{key,textLimit:5,imageLimit:0},input.credentialRevision);
  assert.equal((await call(input)).status,409);assert.equal(paid,0);
  input.credentialRevision=(await(await call()).json()).ai.revision;
  const first=await call(input);assert.equal(first.status,200);assert.equal((await first.json()).audit.result.findings[0].observed,20);
  assert.equal((await(await call(input)).json()).reused,true);assert.equal(paid,1);assert.equal(store.aiUsage(owner).counts.text,1);
  store.removeAiCredential(owner,store.aiCredential(owner).revision);assert.equal((await call(input)).status,403);assert.equal(paid,1);
  const history=await(await call()).json();assert.equal(history.audits.length,1);assert.equal(JSON.stringify(history).includes(key),false);
  const legacy=store.claimCampaignAudit(owner,'act_1','legacy-fixture',snapshot());
  store.finishCampaignAudit(owner,'act_1',legacy.audit.id,'ready',{result:{summary:'Invented 900%',findings:[]}});
  const updated=await(await call()).json();assert.equal(updated.audits.length,2);
  assert.equal(updated.audits.find(a=>a.id===legacy.audit.id).status,'legacy_unvalidated');
  assert.equal(JSON.stringify(updated).includes('900%'),false);assert.equal(paid,1);
  assert.equal(store.campaignAudits(owner,'act_1').find(a=>a.id===legacy.audit.id).result.summary,'Invented 900%');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdtempSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {createStore} from '../store.mjs';
import {createServer,BASE} from '../server.mjs';
import {defaultWorkspace} from '../workspace.mjs';
import {AppError} from '../meta.mjs';
import {generationConfiguration,createTextProvider,createGeneration,validateCreativeContent} from '../generation.mjs';

const owner='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002';
const content=()=>({headline:'Uma operação com IA',body:'Conheça a imersão para gestores.',description:'Confira os detalhes.',rationale:'Testar interesse no tema de atendimento.',visualBrief:'Usar uma foto autorizada da sala da imersão.',claimsToVerify:['Confirmar a data do evento.'],destination:'https://example.test/imersao'});
const input=(dailyLimit=5)=>({requestId:'request-generation-0001',prompt:'Um anúncio sobre a operação de atendimento.',goal:'leads',workspaceRevision:1,confirmation:'GERAR PROPOSTA',policyId:createGeneration({provider:{...provider(),dailyLimit}}).capabilities().policyId});
function setup(filename=':memory:',key=randomBytes(32).toString('hex')){
  const store=createStore(filename,key);
  for(const who of [owner,other]){
    store.save(who,'123','private-meta-fixture',Date.now()+86400000);store.select(who,'act_1');
    store.saveWorkspace(who,'act_1',{...defaultWorkspace(),business:{name:'Empresa teste',offer:'Oferta privada única',audience:'Gestores',tone:'Simples',destination:'https://example.test/imersao',brandNotes:'Materiais autorizados apenas.'}},0);
  }
  return store;
}
const provider=(generate=async()=>({content:content(),provider:'openai',model:'fixture-model'}))=>({enabled:true,model:'fixture-model',dailyLimit:5,maxOutputTokens:1024,generate});

test('chosen concept is validated before consumption, persists and participates in idempotency',async t=>{
  const store=setup();t.after(()=>store.close());let calls=0;
  const concept={template:'demonstration',name:'Mostrar atendimento',approach:'Demonstrar a aplicação real',opening:'Uma pergunta de um cliente',visual:'Tela autorizada do produto'};
  const generation=createGeneration({store,provider:provider(async proposal=>{calls++;assert.deepEqual(proposal.concept,{...concept,source:'user_reviewed'});return {content:content(),provider:'fixture',model:'fixture'};})});
  await assert.rejects(generation.generate(owner,'act_1',{...input(),concept:{...concept,opening:''}},()=>{}),e=>e.status===400);assert.equal(calls,0);
  const record=await generation.generate(owner,'act_1',{...input(),concept},()=>{});assert.equal(record.proposal.concept.visual,concept.visual);
  await generation.generate(owner,'act_1',{...input(),concept},()=>{});assert.equal(calls,1);
  await assert.rejects(generation.generate(owner,'act_1',{...input(),concept:{...concept,name:'Outro conceito'}},()=>{}),e=>e.status===409);assert.equal(calls,1);
});

test('HTTP variation lineage uses authorized original and persists through edits without extra generation',async t=>{
  const store=setup();let calls=0;const textProvider=provider(async proposal=>{calls++;assert.equal(proposal.lineage.original.body,'Texto original autorizado');return {content:content(),provider:'openai',model:'fixture'};});
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const server=createServer({config,store,textProvider,fetcher:async()=>Response.json({id:owner,email_confirmed_at:'2026-01-01'}),meta:{accounts:async()=>[{id:'act_1'}],assets:async(_t,_a,_p,level)=>({rows:level==='campaign'?[{id:'10',objective:'OUTCOME_LEADS'}]:[{id:'1',campaignId:'10',name:'Original',creative:{id:'20',body:'Texto original autorizado'},spend:100,leads:5}]})}});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));config.origin=`http://127.0.0.1:${server.address().port}`;t.after(()=>{server.close();store.close();});
  const call=body=>fetch(config.origin+BASE+'/api/creative-proposals',{method:'POST',headers:{Authorization:'Bearer fixture',Origin:config.origin,'Content-Type':'application/json'},body:JSON.stringify({account:'act_1',...input(),...body})});
  const lineage={adId:'1',hypothesis:'Uma abertura direta',criterion:'Avaliar custo após 20 resultados',original:{body:'Texto forjado'}};
  assert.equal((await call({lineage:{...lineage,adId:'999'}})).status,403);
  assert.equal((await call({lineage,goal:'purchases'})).status,409);
  assert.equal((await call({lineage:{...lineage,experimentId:'other-user-experiment'}})).status,409);assert.equal(calls,0);
  const response=await call({lineage});assert.equal(response.status,200);const record=(await response.json()).proposal;
  assert.equal(record.proposal.lineage.adId,'1');assert.equal(record.proposal.lineage.original.body,'Texto original autorizado');
  const edited=store.editCreative(owner,'act_1',record.id,record.revision,{...content(),headline:'Revisado'});assert.deepEqual(edited.proposal.lineage,record.proposal.lineage);
  assert.equal((await call({lineage})).status,200);assert.equal(calls,1);
  assert.equal((await call({lineage:{...lineage,hypothesis:'Outra hipótese'}})).status,409);assert.equal(calls,1);
});

test('generation configuration requires explicit opt-in, key, model and bounded limits',()=>{
  assert.equal(generationConfiguration({}).enabled,false);
  const env={META_AI_ENABLED:'1',META_AI_OPENAI_KEY:'fixture-key',META_AI_TEXT_MODEL:'explicit-model',META_AI_DAILY_REQUEST_LIMIT:'5',META_AI_MAX_OUTPUT_TOKENS:'1024'};
  assert.equal(generationConfiguration(env).enabled,true);
  for(const key of Object.keys(env))assert.equal(generationConfiguration({...env,[key]:''}).enabled,false);
  assert.equal(generationConfiguration({...env,META_AI_MAX_OUTPUT_TOKENS:'99999'}).enabled,false);
});

test('OpenAI adapter fixes origin, bounds output, disables storage/tools and validates structured content',async()=>{
  const cfg={enabled:true,key:'secret-fixture',model:'explicit-model',dailyLimit:5,maxOutputTokens:1024};
  const adapter=createTextProvider(cfg,async(url,options)=>{
    assert.equal(url,'https://api.openai.com/v1/responses');assert.equal(options.redirect,'error');
    assert.equal(options.headers.Authorization,'Bearer secret-fixture');
    const body=JSON.parse(options.body);assert.equal(body.model,'explicit-model');assert.equal(body.store,false);assert.equal(body.max_output_tokens,1024);assert.equal(body.tools,undefined);
    assert.equal(body.text.format.strict,true);assert.equal(body.text.format.schema.additionalProperties,false);
    return Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({...content(),destination:'https://untrusted.test'})}]}]});
  });
  const result=await adapter.generate({prompt:'Teste',goal:'leads',business:{destination:'https://example.test/imersao'}});
  assert.equal(result.content.destination,'https://example.test/imersao');assert.equal(result.model,'explicit-model');
  assert.throws(()=>validateCreativeContent({...content(),destination:'javascript:alert(1)'}));
  assert.throws(()=>validateCreativeContent({...content(),claimsToVerify:['x'.repeat(301)]}));
});

test('refusal, incomplete, oversized and upstream failures never leak raw content',async()=>{
  const cfg={enabled:true,key:'secret',model:'model',dailyLimit:5,maxOutputTokens:1024};
  for(const response of [new Response('secret upstream',{status:401}),Response.json({status:'incomplete',output:[]}),Response.json({status:'completed',output:[{type:'message',content:[{type:'refusal',refusal:'secret'}]}]}),new Response('x'.repeat(262145))]){
    await assert.rejects(()=>createTextProvider(cfg,async()=>response).generate({business:{destination:'https://example.test'}}),e=>e.status===502&&!e.message.includes('secret'));
  }
  await assert.rejects(()=>createTextProvider(cfg,async()=>{throw Error('secret network');}).generate({}),e=>e.status===504&&!e.message.includes('secret'));
});

test('paid generation claims once, stores result, isolates owners and invalidates stale edits',async t=>{
  const store=setup();t.after(()=>store.close());let calls=0;
  const service=createGeneration({store,provider:provider(async()=>{calls++;return {content:content(),provider:'openai',model:'fixture'};})});
  const first=await service.generate(owner,'act_1',input(),()=>{});
  const replay=await service.generate(owner,'act_1',input(),()=>{});
  assert.equal(first.status,'ready');assert.equal(replay.id,first.id);assert.equal(calls,1);
  assert.equal(store.creatives(other,'act_1').length,0);assert.equal(store.creatives(owner,'act_2').length,0);
  await assert.rejects(()=>service.generate(owner,'act_1',{...input(),prompt:'Outro pedido'},()=>{}),e=>e.status===409);
  const changed=store.editCreative(owner,'act_1',first.id,1,{...content(),headline:'Título revisado'});
  assert.equal(changed.revision,2);assert.equal(changed.proposal.reviewed,false);
  assert.throws(()=>store.editCreative(owner,'act_1',first.id,1,content()),e=>e.status===409);
  assert.throws(()=>store.editCreative(other,'act_1',first.id,2,content()),e=>e.status===409);
  assert.equal((await service.generate(owner,'act_1',input(),()=>{})).proposal.content.headline,'Título revisado');assert.equal(calls,1);
});

test('concurrent requests and uncertain responses cannot cause duplicate provider calls',async t=>{
  const store=setup();t.after(()=>store.close());let release,calls=0;
  const service=createGeneration({store,provider:provider(async()=>{calls++;await new Promise(r=>release=r);throw new AppError(504,'Resultado incerto.');})});
  const pending=service.generate(owner,'act_1',input(),()=>{});
  assert.equal((await service.generate(owner,'act_1',input(),()=>{})).status,'generating');
  await assert.rejects(()=>service.generate(owner,'act_1',{...input(),requestId:'second-generation-0001'},()=>{}),e=>e.status===409);
  release();const result=await pending;assert.equal(result.status,'uncertain');
  assert.equal((await service.generate(owner,'act_1',input(),()=>{})).status,'uncertain');assert.equal(calls,1);
});

test('quota is global and durable; disconnect cannot reset paid allowance or resurrect proposals',async t=>{
  const dir=mkdtempSync(tmpdir()+'/sf-generation-'),filename=dir+'/db.sqlite',key=randomBytes(32).toString('hex');
  let store=setup(filename,key);
  const service=createGeneration({store,provider:{...provider(),dailyLimit:1}});
  const result=await service.generate(owner,'act_1',input(1),()=>{});
  store.close();assert.equal(readFileSync(filename).includes(Buffer.from('Oferta privada única')),false);
  store=createStore(filename,key);t.after(()=>store.close());
  assert.equal(store.creative(owner,'act_1',result.id).proposal.content.headline,content().headline);
  store.remove(owner);assert.equal(store.creatives(owner,'act_1').length,0);
  assert.equal(store.finishCreative(owner,'act_1',result.id,'ready',{}),null);
  await assert.rejects(()=>createGeneration({store,provider:{...provider(),dailyLimit:1}}).generate(other,'act_1',input(1),()=>{}),e=>e.status===429);
});

test('HTTP proposal flow requires auth, origin, account, context and maintains read-only Meta',async t=>{
  const store=setup();let generated=0;
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const server=createServer({store,config,meta:{accounts:async()=>[{id:'act_1'}]},textProvider:provider(async()=>{generated++;return {content:content(),provider:'openai',model:'fixture'};}),fetcher:async(_url,options)=>Response.json({id:options.headers.Authorization==='Bearer other'?other:owner,email_confirmed_at:'2026-01-01'})});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));config.origin=`http://127.0.0.1:${server.address().port}`;t.after(()=>{server.close();store.close();});
  const call=async(path,body,who='owner',origin=config.origin)=>{const response=await fetch(config.origin+BASE+'/api/'+path,{method:body?'POST':'GET',headers:{Authorization:who?'Bearer '+who:'',Origin:origin,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});return {status:response.status,data:await response.json()};};
  const payload={account:'act_1',...input()};
  assert.equal((await call('creative-proposals',payload,'')).status,401);
  assert.equal((await call('creative-proposals',payload,'owner','https://evil.test')).status,403);
  assert.equal((await call('creative-proposals',{...payload,account:'act_2'})).status,409);
  assert.equal((await call('creative-proposals',{...payload,workspaceRevision:0})).status,409);assert.equal(generated,0);
  assert.equal((await call('creative-proposals',{...payload,policyId:'old-policy'})).status,409);
  assert.equal((await call('creative-proposals',{...payload,confirmation:''})).status,409);assert.equal(generated,0);
  const result=await call('creative-proposals',payload);assert.equal(result.status,200);assert.equal(result.data.proposal.status,'ready');
  assert.equal((await call('creative-proposals',payload)).data.proposal.id,result.data.proposal.id);assert.equal(generated,1);
  const list=await call('creative-proposals');assert.equal(list.data.proposals.length,1);assert.equal(JSON.stringify(list).includes('private-meta-fixture'),false);
  assert.equal((await call('creative-proposals',undefined,'other')).data.proposals.length,0);
  const edit={account:'act_1',id:result.data.proposal.id,revision:1,content:{...content(),headline:'Texto editado'}};
  assert.equal((await call('edit-creative',edit,'other')).status,409);
  assert.equal((await call('edit-creative',edit)).data.proposal.revision,2);
  assert.equal((await call('edit-creative',edit)).status,409);
});

test('interrupted workers become uncertain on read and are never reissued automatically',async t=>{
  const store=setup();t.after(()=>store.close());
  const realNow=Date.now();const mocked=t.mock.method(Date,'now',()=>realNow-100000);
  const claim=store.beginCreative(owner,'act_1','interrupted-request-0001',{prompt:'teste'},3);
  mocked.mock.restore();
  assert.equal(store.creatives(owner,'act_1')[0].status,'uncertain');
  assert.equal(store.beginCreative(owner,'act_1','interrupted-request-0001',{prompt:'teste'},3).started,false);
  assert.equal(store.creative(owner,'act_1',claim.record.id).status,'uncertain');
});

test('switching account keeps a completed paid proposal in its original account; disconnect deletes it',async t=>{
  const store=setup();const cfg={origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  let action='switch';
  const server=createServer({store,config:cfg,meta:{accounts:async()=>[{id:'act_1'},{id:'act_2'}]},fetcher:async()=>Response.json({id:owner,email_confirmed_at:'2026-01-01'}),textProvider:provider(async()=>{
    if(action==='switch')store.select(owner,'act_2');else store.remove(owner);
    return {content:content(),provider:'openai',model:'fixture'};
  })});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));cfg.origin=`http://127.0.0.1:${server.address().port}`;t.after(()=>{server.close();store.close();});
  const call=()=>fetch(cfg.origin+BASE+'/api/creative-proposals',{method:'POST',headers:{Authorization:'Bearer owner',Origin:cfg.origin,'Content-Type':'application/json'},body:JSON.stringify({account:'act_1',...input(),requestId:action+'-generation-0001'})});
  const switched=await call();assert.equal(switched.status,409);assert.equal(store.creatives(owner,'act_1')[0].status,'ready');assert.equal(store.creatives(owner,'act_2').length,0);
  store.select(owner,'act_1');action='disconnect';
  assert.equal((await call()).status,409);assert.equal(store.creatives(owner,'act_1').length,0);
});

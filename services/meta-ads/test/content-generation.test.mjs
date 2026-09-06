import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {AppError} from '../meta.mjs';
import {createStore} from '../store.mjs';
import {createByok} from '../byok.mjs';
import {createContent} from '../content.mjs';
import {createContentGeneration} from '../content-generation.mjs';
import {DatabaseSync} from 'node:sqlite';
import {createContentSources} from '../content-sources.mjs';

const owner='11111111-1111-4111-8111-111111111111';
const other='22222222-2222-4222-8222-222222222222';
const confirmation='GERAR COM MINHA OPENAI';
const credentialRevision='a'.repeat(32);
const result=()=>({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({caption:'Legenda sugerida',parts:[{index:0,text:'Texto sugerido para a arte'}],claimsToVerify:['Confirme o dado declarado.']})}]}]});

async function fixture(t){
  const directory=await mkdtemp(join(tmpdir(),'content-generation-'));
  const key=randomBytes(32).toString('hex');
  const content=createContent({filename:join(directory,'content.sqlite'),key});
  const brand=content.save(owner,{kind:'brand',expectedRevision:0,requestId:'generation-brand-0001',payload:{name:'Marca',context:{facts:['Fato da versão um'],tone:['direto']}}});
  const revision=content.save(owner,{kind:'revision',brandId:brand.id,expectedRevision:0,requestId:'generation-revision-0001',payload:{briefId:null,format:'image',caption:'Legenda original',orderedParts:[{assetId:'export-001'}],sourceIds:[]}});
  const credential={connected:true,revision:credentialRevision};
  let paid=0,lastRelay=null,relayHandler=async()=>result();
  const byok={
    status(){return {...credential};},
    async relay(receivedOwner,input){paid++;lastRelay={owner:receivedOwner,input};return relayHandler(receivedOwner,input);}
  };
  const filename=join(directory,'generation.sqlite');
  let generation=createContentGeneration({filename,key,content,byok});
  t.after(async()=>{generation.close();content.close();await rm(directory,{recursive:true,force:true});});
  const input=(overrides={})=>({brandId:brand.id,contentId:revision.contentId,revisionId:revision.id,credentialRevision,requestId:'generation-request-0001',instruction:'Aprimore com clareza, sem inventar fatos.',selection:{caption:true,partIndices:[0]},confirmation,...overrides});
  return {brand,revision,content,byok,credential,input,filename,get paid(){return paid;},get lastRelay(){return lastRelay;},setRelay(handler){relayHandler=handler;},restart(){generation.close();generation=createContentGeneration({filename,key,content,byok});return generation;},generation:()=>generation};
}

test('generation uses the content revision and its versioned brand context, then persists a replay-safe suggestion',async t=>{
  const f=await fixture(t);
  const updatedBrand=f.content.save(owner,{kind:'brand',id:f.brand.id,expectedRevision:1,requestId:'generation-brand-0002',payload:{name:'Marca',context:{facts:['Fato da versão dois'],tone:['formal']}}});
  assert.equal(updatedBrand.revision,2);
  const created=await f.generation().generate(owner,f.input());
  assert.equal(created.state,'completed');
  assert.deepEqual(created.suggestions,{caption:'Legenda sugerida',parts:[{index:0,text:'Texto sugerido para a arte'}],claimsToVerify:['Confirme o dado declarado.']});
  assert.equal(f.paid,1);
  assert.match(f.lastRelay.input.requestId,/^cg_[a-f0-9]{64}$/);
  assert.notEqual(f.lastRelay.input.requestId,f.input().requestId);
  assert.equal(f.lastRelay.input.kind,'text');
  assert.equal(f.lastRelay.input.payload.text.format.type,'json_schema');
  assert.equal(f.lastRelay.input.payload.text.format.schema.additionalProperties,false);
  const sentContext=JSON.parse(f.lastRelay.input.payload.input[1].content);
  assert.deepEqual(sentContext.brand.context.facts,['Fato da versão um']);
  assert.equal(sentContext.content.revisionId,f.revision.id);

  const restarted=f.restart();
  const replay=await restarted.generate(owner,f.input());
  assert.deepEqual(replay,created);
  assert.equal(f.paid,1);
  assert.deepEqual(await restarted.read(owner,{brandId:f.brand.id,requestId:f.input().requestId}),created);
});

test('generation fails closed before paid relay for consent, current revision, owner, and selection violations',async t=>{
  const f=await fixture(t);
  await assert.rejects(()=>f.generation().generate(owner,f.input({confirmation:'GERAR'})),error=>error.status===400);
  await assert.rejects(()=>f.generation().generate(other,f.input()),error=>error.status===404);
  await assert.rejects(()=>f.generation().generate(owner,f.input({selection:{caption:false,partIndices:[]}})),error=>error.status===422);
  await assert.rejects(()=>f.generation().generate(owner,f.input({selection:{caption:true,partIndices:[1]}})),error=>error.status===422);
  const replacement=f.content.save(owner,{kind:'revision',brandId:f.brand.id,contentId:f.revision.contentId,expectedRevision:1,requestId:'generation-revision-0002',payload:{briefId:null,format:'image',caption:'Nova legenda',orderedParts:[{assetId:'export-002'}],sourceIds:[]}});
  assert.equal(replacement.sequence,2);
  await assert.rejects(()=>f.generation().generate(owner,f.input()),error=>error.status===409);
  assert.equal(f.paid,0);
});

test('a response for a changed content revision remains stale and separate from the editor',async t=>{
  const f=await fixture(t);
  let release,started;const relayStarted=new Promise(resolve=>started=resolve);
  f.setRelay(()=>new Promise(resolve=>{release=resolve;started();}));
  const pending=f.generation().generate(owner,f.input());
  await relayStarted;
  const replacement=f.content.save(owner,{kind:'revision',brandId:f.brand.id,contentId:f.revision.contentId,expectedRevision:1,requestId:'generation-revision-0003',payload:{briefId:null,format:'image',caption:'Editor mudou',orderedParts:[{assetId:'export-003'}],sourceIds:[]}});
  release(result());
  const stale=await pending;
  assert.equal(stale.state,'stale');
  assert.equal(stale.suggestions.caption,'Legenda sugerida');
  assert.equal(f.content.read(owner,{kind:'item',brandId:f.brand.id,id:f.revision.contentId}).currentRevision.id,replacement.id);
  assert.equal(f.paid,1);
});

test('revoked credentials discard returned text and uncertain requests are never charged twice',async t=>{
  const f=await fixture(t);
  f.setRelay(async()=>{f.credential.connected=false;return result();});
  await assert.rejects(()=>f.generation().generate(owner,f.input()),error=>error.status===409);
  const discarded=await f.generation().read(owner,{brandId:f.brand.id,requestId:f.input().requestId});
  assert.equal(discarded.state,'discarded');
  assert.equal(discarded.suggestions,undefined);
  assert.equal(f.paid,1);

  const revokedByRelay=await fixture(t);
  revokedByRelay.setRelay(async()=>{revokedByRelay.credential.revision='b'.repeat(32);throw new AppError(409,'A chave mudou durante a chamada.');});
  await assert.rejects(()=>revokedByRelay.generation().generate(owner,revokedByRelay.input()),error=>error.status===409);
  assert.equal((await revokedByRelay.generation().read(owner,{brandId:revokedByRelay.brand.id,requestId:revokedByRelay.input().requestId})).state,'discarded');
  assert.equal(revokedByRelay.paid,1);

  const retry=await fixture(t);
  retry.setRelay(async()=>{throw Object.assign(new AppError(504,'Tempo limite'),{code:'timeout'});});
  await assert.rejects(()=>retry.generation().generate(owner,retry.input()),error=>error.status===504);
  const uncertain=await retry.generation().read(owner,{brandId:retry.brand.id,requestId:retry.input().requestId});
  assert.equal(uncertain.state,'uncertain');
  assert.equal(retry.paid,1);
  assert.deepEqual(await retry.generation().generate(owner,retry.input()),uncertain);
  assert.equal(retry.paid,1);
  await assert.rejects(()=>retry.generation().generate(owner,retry.input({instruction:'Outro pedido'})),error=>error.status===409);
});

test('generation delegates to the owner BYOK ledger with the fixed text model and never accepts another owner credential revision',async t=>{
  const f=await fixture(t);
  const ledger=createStore(':memory:',randomBytes(32).toString('hex'));
  t.after(()=>ledger.close());
  let paid=0,request;
  const key='sk-'+'fixtureA'.repeat(8),otherKey='sk-'+'fixtureB'.repeat(8);
  const byok=createByok({store:ledger,fetcher:async(url,options)=>{
    if(String(url).includes('/models/'))return Response.json({id:'gpt-4.1-mini'});
    paid++;request=JSON.parse(options.body);return Response.json(result());
  }});
  await byok.save(owner,{key,revision:null,confirmation:'CONECTAR MINHA OPENAI',textLimit:2,imageLimit:0});
  await byok.save(other,{key:otherKey,revision:null,confirmation:'CONECTAR MINHA OPENAI',textLimit:2,imageLimit:0});
  const generation=createContentGeneration({key:randomBytes(32).toString('hex'),content:f.content,byok});
  t.after(()=>generation.close());
  const authorized={...f.input(),credentialRevision:byok.status(owner).revision};
  const generated=await generation.generate(owner,authorized);
  assert.equal(generated.state,'completed');
  assert.equal(paid,1);
  assert.equal(request.model,'gpt-4.1-mini');
  assert.equal(request.store,false);
  assert.equal(byok.status(owner).usage.counts.text,1);
  assert.deepEqual(await generation.read(owner,{brandId:f.brand.id,requestId:authorized.requestId}),generated);
  assert.equal(paid,1);
  await assert.rejects(()=>generation.generate(owner,{...authorized,requestId:'generation-request-0002',credentialRevision:byok.status(other).revision}),error=>error.status===409);
  assert.equal(paid,1);
});

test('suggestions cannot exceed the editor bounds even if the provider ignores its schema',async t=>{
  for(const oversized of [{caption:'a'.repeat(10001),parts:[]},{caption:null,parts:[{index:0,text:'a'.repeat(601)}]}]){
    const f=await fixture(t);
    f.setRelay(async()=>({output:[{content:[{type:'output_text',text:JSON.stringify({...oversized,claimsToVerify:[]})}]}]}));
    await assert.rejects(()=>f.generation().generate(owner,f.input()),error=>error.status===502&&error.code==='invalid_generation_response');
    const job=await f.generation().read(owner,{brandId:f.brand.id,requestId:f.input().requestId});
    assert.equal(job.state,'failed');
    assert.equal(job.suggestions,undefined);
    assert.equal(f.content.read(owner,{kind:'item',brandId:f.brand.id,id:f.revision.contentId}).currentRevision.caption,'Legenda original');
  }
});

test('membership revoked while a generation is running discards its returned suggestion',async t=>{
  const f=await fixture(t);let active=true;
  const generation=createContentGeneration({key:randomBytes(32).toString('hex'),content:f.content,byok:f.byok,assertMember:async()=>{if(!active)throw new AppError(403,'Acesso revogado.');}});
  t.after(()=>generation.close());
  f.setRelay(async()=>{active=false;return result();});
  await assert.rejects(()=>generation.generate(owner,f.input()),error=>error.status===403);
  active=true;
  const job=await generation.read(owner,{brandId:f.brand.id,requestId:f.input().requestId});
  assert.equal(job.state,'discarded');assert.equal(job.suggestions,undefined);
});

test('an expired persisted generation becomes uncertain on restart and never repeats the charge',async t=>{
  const f=await fixture(t);await f.generation().generate(owner,f.input());
  const db=new DatabaseSync(f.filename);db.exec("UPDATE content_generation_requests SET status='intent',result_sealed=NULL,updated_at=0");db.close();
  const generation=f.restart();const recovered=await generation.read(owner,{brandId:f.brand.id,requestId:f.input().requestId});
  assert.equal(recovered.state,'uncertain');assert.equal(recovered.suggestions,undefined);
  assert.deepEqual(await generation.generate(owner,f.input()),recovered);assert.equal(f.paid,1);
});

test('a second service instance leaves a live intent intact and does not relay again',async t=>{
  const f=await fixture(t);let release,started;const startedPromise=new Promise(resolve=>started=resolve);
  f.setRelay(()=>new Promise(resolve=>{release=resolve;started();}));
  const running=f.generation().generate(owner,f.input());await startedPromise;
  // Constructor recovery does not need the encryption key to inspect age.
  const second=createContentGeneration({filename:f.filename,key:randomBytes(32).toString('hex'),content:f.content,byok:f.byok});
  second.close();
  const state=await f.generation().read(owner,{brandId:f.brand.id,requestId:f.input().requestId});assert.equal(state.state,'intent');
  assert.equal((await f.generation().generate(owner,f.input())).state,'intent');assert.equal(f.paid,1);
  release(result());assert.equal((await running).state,'completed');
});

test('revocation during the final source check discards output instead of completing',async t=>{
  const f=await fixture(t);let reads=0;
  const revision=f.content.save(owner,{kind:'revision',brandId:f.brand.id,contentId:f.revision.contentId,expectedRevision:1,requestId:'gen-final-source-revision',payload:{format:'image',caption:'Prazo a revisar',orderedParts:[{assetId:'export-001'}],sourceIds:['source-1']}});
  const sources={async read(){if(++reads===2)f.credential.connected=false;return {id:'source-1',revision:1,name:'Documento',text:'Fonte fictícia.',status:'ready',publicable:false};}};
  const generation=createContentGeneration({key:randomBytes(32).toString('hex'),content:f.content,byok:f.byok,sources});t.after(()=>generation.close());
  await assert.rejects(()=>generation.generate(owner,f.input({revisionId:revision.id})),error=>error.code==='credential_changed');
  const job=await generation.read(owner,{brandId:f.brand.id,requestId:f.input().requestId});assert.equal(job.state,'discarded');assert.equal(job.suggestions,undefined);assert.equal(f.paid,1);
});

test('generation includes selected source evidence and marks output stale when a source changes',async t=>{
  const f=await fixture(t),sources=createContentSources({key:randomBytes(32).toString('hex'),content:f.content});t.after(()=>sources.close());
  const input={kind:'text',name:'Processo real',text:'O prazo registrado foi de duas semanas.',confidential:true,publicable:false,provenance:{author:'Equipe',date:'2026-09-06',rights:'owned',evidence:'Documento da equipe'}};
  const source=await sources.save(owner,{brandId:f.brand.id,expectedRevision:0,requestId:'gen-source-create',source:input});
  const revision=f.content.save(owner,{kind:'revision',brandId:f.brand.id,contentId:f.revision.contentId,expectedRevision:1,requestId:'gen-source-revision',payload:{format:'image',caption:'Prazo a revisar',orderedParts:[{assetId:'export-001'}],sourceIds:[source.id]}});
  const generation=createContentGeneration({key:randomBytes(32).toString('hex'),content:f.content,byok:f.byok,sources});t.after(()=>generation.close());
  f.setRelay(async()=>{await sources.revise(owner,{brandId:f.brand.id,id:source.id,expectedRevision:1,requestId:'gen-source-revise',source:{...input,text:'O prazo foi corrigido para três semanas.'}});return result();});
  const generated=await generation.generate(owner,f.input({revisionId:revision.id}));
  const sent=JSON.parse(f.lastRelay.input.payload.input[1].content);
  assert.equal(sent.sources[0].revision,1);assert.equal(sent.sources[0].excerpt,input.text);
  assert.equal(sent.sources[0].publicable,false);assert.equal(generated.state,'stale');
});

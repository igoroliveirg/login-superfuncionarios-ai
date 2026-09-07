import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {createContent} from '../content.mjs';

const ownerA='11111111-1111-4111-8111-111111111111',ownerB='22222222-2222-4222-8222-222222222222';
const key=()=>randomBytes(32).toString('hex');
const brandPayload={name:'Marca Cacau Secreto',context:{facts:['Oferta comprovada 42'],tone:['direto'],authorizedMaterials:['depoimento privado alfa']}};
const briefPayload={objective:'Ensinar sem vender cedo',audience:'Gestores de pequenas equipes',topic:'Automação responsável',pillar:'Educação',approach:'Partir de um caso real e chegar a uma decisão prática.',sourceIds:['source-1']};
const revisionPayload={briefId:null,format:'carousel',caption:'Legenda ultrassecreta do lançamento',orderedParts:[{id:'slide-1',text:'Abertura confidencial'},{id:'slide-2',text:'Prova 42'}],sourceIds:['source-1']};

function memory(t){const content=createContent({key:key()});t.after(()=>content.close());return content;}
function saveBrand(content,owner=ownerA,requestId='brand-request-0001',payload=brandPayload){return content.save(owner,{kind:'brand',expectedRevision:0,requestId,payload});}

test('revision invalidation hook runs only for a validated new commit, never malformed edits or replay',t=>{
  const content=memory(t),brand=saveBrand(content);
  const first=content.save(ownerA,{kind:'revision',brandId:brand.id,expectedRevision:0,requestId:'hook-first-0001',payload:revisionPayload});
  const edit={kind:'revision',brandId:brand.id,contentId:first.contentId,expectedRevision:1,requestId:'hook-edit-0001',payload:{...revisionPayload,caption:'Revisão válida'}};
  let invalidated=0;const options={beforeCommit:()=>{invalidated++;}};
  assert.throws(()=>content.save(ownerA,{...edit,payload:{...edit.payload,format:'invalid'}},options));
  assert.throws(()=>content.save(ownerA,{...edit,requestId:'bad'},options));
  assert.equal(invalidated,0);
  const next=content.save(ownerA,edit,options);assert.equal(invalidated,1);
  assert.deepEqual(content.save(ownerA,edit,options),next);assert.equal(invalidated,1);
});

test('saves, lists and reads brands and briefs without Ads or AI dependencies',t=>{
  const content=memory(t),brand=saveBrand(content);
  assert.equal(brand.ownerId,ownerA);assert.equal(brand.revision,1);assert.deepEqual(content.list(ownerA,{kind:'brands'}),[brand]);
  const brief=content.save(ownerA,{kind:'brief',brandId:brand.id,expectedRevision:0,requestId:'brief-request-0001',payload:briefPayload});
  assert.equal(brief.approach,briefPayload.approach);
  assert.equal(brief.brandId,brand.id);assert.equal(brief.revision,1);assert.deepEqual(content.read(ownerA,{kind:'brief',brandId:brand.id,id:brief.id}),brief);assert.deepEqual(content.list(ownerA,{kind:'briefs',brandId:brand.id}),[brief]);
});

test('enforces owner and brand scope for reads and cross-brand references',t=>{
  const content=memory(t),brandA=saveBrand(content),brandB=saveBrand(content,ownerA,'brand-request-0002',{...brandPayload,name:'Outra marca'}),foreign=saveBrand(content,ownerB,'brand-request-0003',{...brandPayload,name:'Marca B'});
  const brief=content.save(ownerA,{kind:'brief',brandId:brandA.id,expectedRevision:0,requestId:'brief-request-0002',payload:briefPayload});
  assert.throws(()=>content.read(ownerB,{kind:'brand',id:brandA.id}),error=>error.status===404&&error.code==='not_found');
  assert.throws(()=>content.read(ownerA,{kind:'brief',brandId:brandB.id,id:brief.id}),error=>error.status===404);
  assert.throws(()=>content.save(ownerB,{kind:'brief',brandId:brandA.id,expectedRevision:0,requestId:'brief-request-0003',payload:briefPayload}),error=>error.status===404);
  assert.throws(()=>content.save(ownerA,{kind:'revision',brandId:brandB.id,expectedRevision:0,requestId:'revision-request-0001',payload:{...revisionPayload,briefId:brief.id}}),error=>error.status===404);
  assert.equal(content.read(ownerB,{kind:'brand',id:foreign.id}).name,'Marca B');
});

test('uses CAS for mutable records and appends immutable content revisions',t=>{
  const content=memory(t),brand=saveBrand(content);
  const updated=content.save(ownerA,{kind:'brand',id:brand.id,expectedRevision:1,requestId:'brand-request-0004',payload:{...brandPayload,name:'Marca Cacau v2'}});
  assert.equal(updated.revision,2);assert.throws(()=>content.save(ownerA,{kind:'brand',id:brand.id,expectedRevision:1,requestId:'brand-request-0005',payload:brandPayload}),error=>error.status===409&&error.currentRevision===2);
  const brief=content.save(ownerA,{kind:'brief',brandId:brand.id,expectedRevision:0,requestId:'brief-request-0004',payload:briefPayload});
  const changedBrief=content.save(ownerA,{kind:'brief',brandId:brand.id,id:brief.id,expectedRevision:1,requestId:'brief-request-0005',payload:{...briefPayload,topic:'Novo assunto'}});
  assert.equal(changedBrief.revision,2);assert.throws(()=>content.save(ownerA,{kind:'brief',brandId:brand.id,id:brief.id,expectedRevision:1,requestId:'brief-request-0006',payload:briefPayload}),error=>error.status===409&&error.currentRevision===2);
  const first=content.save(ownerA,{kind:'revision',brandId:brand.id,expectedRevision:0,requestId:'revision-request-0002',payload:{...revisionPayload,briefId:brief.id}});
  const second=content.save(ownerA,{kind:'revision',brandId:brand.id,contentId:first.contentId,expectedRevision:1,requestId:'revision-request-0003',payload:{...revisionPayload,caption:'Nova legenda'}});
  assert.equal(first.sequence,1);assert.equal(first.brandRevision,2);assert.equal(first.briefRevision,2);assert.equal(second.sequence,2);assert.equal(second.parentRevisionId,first.id);assert.notEqual(second.manifestHash,first.manifestHash);
  assert.equal(content.read(ownerA,{kind:'revision',brandId:brand.id,id:first.id}).caption,revisionPayload.caption);
  assert.deepEqual(content.list(ownerA,{kind:'revisions',brandId:brand.id,contentId:first.contentId}).map(row=>row.sequence),[2,1]);
  assert.throws(()=>content.save(ownerA,{kind:'revision',brandId:brand.id,contentId:first.contentId,expectedRevision:1,requestId:'revision-request-0004',payload:revisionPayload}),error=>error.status===409&&error.currentRevision===2);
});

test('lists lightweight editorial items and reads their current immutable revision',t=>{
  const content=memory(t),brand=saveBrand(content);
  const first=content.save(ownerA,{kind:'revision',brandId:brand.id,expectedRevision:0,requestId:'item-read-0001',payload:revisionPayload});
  const second=content.save(ownerA,{kind:'revision',brandId:brand.id,contentId:first.contentId,expectedRevision:1,requestId:'item-read-0002',payload:{...revisionPayload,format:'image',caption:'Versão atual da peça'}});
  const [item]=content.list(ownerA,{kind:'items',brandId:brand.id,limit:100});
  assert.deepEqual({...item,updatedAt:undefined},{id:first.contentId,brandId:brand.id,stage:'producing',currentRevisionId:second.id,revision:2,format:'image',caption:'Versão atual da peça',updatedAt:undefined});
  assert.equal(Number.isSafeInteger(item.updatedAt),true);
  assert.equal(Object.hasOwn(item,'orderedParts'),false);
  const record=content.read(ownerA,{kind:'item',brandId:brand.id,id:first.contentId});
  assert.deepEqual(record.item,item);assert.equal(record.currentRevision.id,second.id);assert.equal(record.currentRevision.caption,'Versão atual da peça');
  assert.throws(()=>content.list(ownerB,{kind:'items',brandId:brand.id}),error=>error.status===404&&error.code==='not_found');
  assert.throws(()=>content.read(ownerB,{kind:'item',brandId:brand.id,id:first.contentId}),error=>error.status===404&&error.code==='not_found');
});

test('persists editorial workflow and an evidenced channel variant in the immutable revision',t=>{
  const content=memory(t),brand=saveBrand(content),origin=content.save(ownerA,{kind:'revision',brandId:brand.id,expectedRevision:0,requestId:'variant-origin-0001',payload:revisionPayload});
  const workflow={assignee:'Equipe de conteúdo',dueAt:'2026-09-10T14:00',blocker:'Aguardando foto aprovada'};
  const variantOf={contentId:origin.contentId,revisionId:origin.id,channel:'linkedin'};
  const variant=content.save(ownerA,{kind:'revision',brandId:brand.id,expectedRevision:0,requestId:'variant-save-0001',payload:{...revisionPayload,caption:'Versão adaptada sem alterar a original',workflow,channel:'linkedin',variantOf}});
  assert.deepEqual(variant.workflow,workflow);assert.equal(variant.channel,'linkedin');assert.deepEqual(variant.variantOf,variantOf);
  const listed=content.list(ownerA,{kind:'items',brandId:brand.id}).find(item=>item.id===variant.contentId);
  assert.deepEqual(listed.workflow,workflow);assert.equal(listed.channel,'linkedin');assert.deepEqual(listed.variantOf,variantOf);
  assert.throws(()=>content.save(ownerA,{kind:'revision',brandId:brand.id,expectedRevision:0,requestId:'variant-missing-0001',payload:{...revisionPayload,variantOf:{contentId:'missing',revisionId:'missing-revision',channel:'instagram'}}}),error=>error.status===404);
});

test('explicit brand-memory edits append recoverable snapshots without rewriting existing content',t=>{
  const content=memory(t),brand=saveBrand(content),firstMemory=content.list(ownerA,{kind:'brand-revisions',brandId:brand.id})[0];
  const revision=content.save(ownerA,{kind:'revision',brandId:brand.id,expectedRevision:0,requestId:'content-before-memory-0001',payload:revisionPayload});
  assert.deepEqual(content.read(ownerA,{kind:'brand',id:brand.id}),brand);
  const changed={...brandPayload,context:{facts:['Prova revisada'],tone:['consultivo'],authorizedMaterials:['material-2']}};
  const update={kind:'brand',id:brand.id,expectedRevision:1,requestId:'brand-memory-update-0001',payload:changed};
  const current=content.save(ownerA,update);
  assert.equal(current.revision,2);assert.deepEqual(content.save(ownerA,update),current);
  const history=content.list(ownerA,{kind:'brand-revisions',brandId:brand.id});
  assert.equal(history.length,2);assert.equal(history[0].revision,2);assert.equal(history[1].id,firstMemory.id);
  assert.deepEqual(content.read(ownerA,{kind:'brand-revision',brandId:brand.id,id:firstMemory.id}).context,brandPayload.context);
  const saved=content.read(ownerA,{kind:'revision',brandId:brand.id,id:revision.id});
  assert.equal(saved.brandRevision,1);assert.equal(saved.brandRevisionId,firstMemory.id);
  assert.throws(()=>content.read(ownerB,{kind:'brand-revision',brandId:brand.id,id:firstMemory.id}),error=>error.status===404&&error.code==='not_found');
  assert.throws(()=>content.save(ownerA,{...update,expectedRevision:1,requestId:'brand-memory-update-0002'}),error=>error.status===409&&error.currentRevision===2);
});

test('legacy brand data backfills only its current evidenced memory and never invents prior history',t=>{
  const directory=mkdtempSync(join(tmpdir(),'content-memory-migration-')),filename=join(directory,'content.sqlite'),secretKey=key();t.after(()=>rmSync(directory,{recursive:true,force:true}));
  let content=createContent({filename,key:secretKey}),brand=saveBrand(content),oldMemory=content.list(ownerA,{kind:'brand-revisions',brandId:brand.id})[0];
  const oldContent=content.save(ownerA,{kind:'revision',brandId:brand.id,expectedRevision:0,requestId:'legacy-content-0001',payload:revisionPayload});
  content.save(ownerA,{kind:'brand',id:brand.id,expectedRevision:1,requestId:'legacy-brand-update-0001',payload:{...brandPayload,context:{facts:['Estado atual verificável'],tone:['direto'],authorizedMaterials:[]}}});content.close();
  const db=new DatabaseSync(filename);db.exec('DROP TABLE content_brand_revisions');db.close();
  content=createContent({filename,key:secretKey});t.after(()=>content.close());
  const history=content.list(ownerA,{kind:'brand-revisions',brandId:brand.id});
  assert.deepEqual(history.map(item=>item.revision),[2]);assert.deepEqual(history[0].context.facts,['Estado atual verificável']);
  assert.equal(content.read(ownerA,{kind:'revision',brandId:brand.id,id:oldContent.id}).brandRevisionId,oldMemory.id);
  assert.throws(()=>content.read(ownerA,{kind:'brand-revision',brandId:brand.id,id:oldMemory.id}),error=>error.status===503&&error.code==='brand_history_unavailable');
});

test('replays identical requestIds and rejects idempotency payload mismatches',t=>{
  const content=memory(t),input={kind:'brand',expectedRevision:0,requestId:'brand-idempotent-0001',payload:brandPayload};
  const first=content.save(ownerA,input),again=content.save(ownerA,input);assert.deepEqual(again,first);assert.equal(content.list(ownerA,{kind:'brands'}).length,1);
  assert.throws(()=>content.save(ownerA,{...input,payload:{...brandPayload,name:'Payload diferente'}}),error=>error.status===409&&error.code==='idempotency_conflict');
  const revision={kind:'revision',brandId:first.id,expectedRevision:0,requestId:'revision-idempotent-0001',payload:revisionPayload};
  const saved=content.save(ownerA,revision);assert.deepEqual(content.save(ownerA,revision),saved);assert.equal(content.list(ownerA,{kind:'revisions',brandId:first.id,contentId:saved.contentId}).length,1);
});

test('rejects unknown operations, fields and client-controlled owner or status',t=>{
  const content=memory(t);
  for(const input of [
    {kind:'approval',expectedRevision:0,requestId:'unknown-request-0001',payload:{}},
    {kind:'brand-learning',expectedRevision:0,requestId:'unknown-request-memory-0001',payload:{}},
    {kind:'brand',expectedRevision:0,requestId:'unknown-request-0002',payload:{...brandPayload,status:'ready'}},
    {kind:'brand',expectedRevision:0,requestId:'unknown-request-0003',payload:brandPayload,ownerId:ownerB},
    {kind:'brand',expectedRevision:0,requestId:'unknown-request-0004',payload:{...brandPayload,unexpected:true}}
  ])assert.throws(()=>content.save(ownerA,input),error=>error.status===400);
  const brand=saveBrand(content,ownerA,'brand-request-0006');
  assert.throws(()=>content.list(ownerA,{kind:'brands',status:'ready'}),error=>error.status===400);
  assert.throws(()=>content.read(ownerA,{kind:'brand',id:brand.id,unknown:true}),error=>error.status===400);
});

test('persists across restart and keeps sensitive metadata out of SQLite plaintext',t=>{
  const directory=mkdtempSync(join(tmpdir(),'content-core-')),filename=join(directory,'content.sqlite'),secretKey=key();t.after(()=>rmSync(directory,{recursive:true,force:true}));
  let content=createContent({filename,key:secretKey}),brand=saveBrand(content),brief=content.save(ownerA,{kind:'brief',brandId:brand.id,expectedRevision:0,requestId:'brief-persist-0001',payload:briefPayload});
  const revisionInput={kind:'revision',brandId:brand.id,expectedRevision:0,requestId:'revision-persist-0001',payload:{...revisionPayload,briefId:brief.id}},revision=content.save(ownerA,revisionInput);content.close();
  content=createContent({filename,key:secretKey});assert.deepEqual(content.read(ownerA,{kind:'brand',id:brand.id}),brand);assert.deepEqual(content.read(ownerA,{kind:'brief',brandId:brand.id,id:brief.id}),brief);assert.deepEqual(content.save(ownerA,revisionInput),revision);content.close();
  const raw=readFileSync(filename).toString('utf8');for(const sensitive of ['Marca Cacau Secreto','depoimento privado alfa','Ensinar sem vender cedo','Legenda ultrassecreta do lançamento','Abertura confidencial'])assert.equal(raw.includes(sensitive),false,sensitive);
});

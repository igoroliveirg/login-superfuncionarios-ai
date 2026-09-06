import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createContent} from '../content.mjs';
import {createContentSources} from '../content-sources.mjs';

const owner='11111111-1111-4111-8111-111111111111';
const other='22222222-2222-4222-8222-222222222222';
const provenance={author:'Equipe editorial',date:'2026-09-06',evidence:'Documento autorizado',rights:'owned'};

async function setup(t){
  const directory=await mkdtemp(join(tmpdir(),'content-sources-'));
  const key=randomBytes(32).toString('hex');
  const content=createContent({filename:join(directory,'content.sqlite'),key});
  const brand=content.save(owner,{kind:'brand',expectedRevision:0,requestId:'source-brand-0001',payload:{name:'Marca fonte',context:{}}});
  const filename=join(directory,'sources.sqlite');
  let fetches=0,fetchLink=async()=>{fetches++;return {url:'https://public.example.test/page',mime:'text/plain',bytes:Buffer.from('Texto extraído do link')};};
  let sources=createContentSources({filename,key,content,fetchLink});
  t.after(async()=>{sources.close();content.close();await rm(directory,{recursive:true,force:true});});
  return {brand,content,get sources(){return sources;},restart(){sources.close();sources=createContentSources({filename,key,content,fetchLink});return sources;},get fetches(){return fetches;},withoutFetcher(){sources.close();sources=createContentSources({filename,key,content});return sources;}};
}

test('stores versioned private local text documents with declared rights and durable owner isolation',async t=>{
  const f=await setup(t);
  const created=await f.sources.save(owner,{brandId:f.brand.id,expectedRevision:0,requestId:'source-save-0001',source:{kind:'file',name:'notas.md',mime:'text/markdown',bytesBase64:Buffer.from('# Notas\nFato verificável').toString('base64'),confidential:true,publicable:false,provenance}});
  assert.equal(created.revision,1);
  assert.equal(created.confidential,true);
  assert.equal(created.publicable,false);
  assert.equal(created.text,'# Notas\nFato verificável');
  assert.equal((await f.sources.list(owner,{brandId:f.brand.id}))[0].text,undefined);
  await assert.rejects(()=>f.sources.read(other,{brandId:f.brand.id,id:created.id}),error=>error.status===404);

  const revised=await f.sources.save(owner,{brandId:f.brand.id,id:created.id,expectedRevision:1,requestId:'source-save-0002',source:{kind:'text',name:'notas revisadas',text:'Fato corrigido',confidential:false,publicable:true,provenance}});
  assert.equal(revised.revision,2);
  assert.equal(revised.text,'Fato corrigido');
  const restored=f.restart();
  assert.deepEqual(await restored.read(owner,{brandId:f.brand.id,id:created.id}),revised);
});

test('an image source references only a private same-brand asset and never invents a description',async t=>{
  const f=await setup(t),asset={id:'asset-image-0001',ownerId:owner,brandId:f.brand.id,filename:'equipe.png',publicable:false,source:{origin:'upload',author:provenance.author,date:provenance.date,evidence:provenance.evidence,rights:provenance.rights,url:null}};
  const sources=createContentSources({key:randomBytes(32).toString('hex'),content:f.content,assets:{read:async(actualOwner,{brandId,id})=>{
    assert.equal(actualOwner,owner);assert.equal(brandId,f.brand.id);assert.equal(id,asset.id);return asset;
  }}});t.after(()=>sources.close());
  const saved=await sources.save(owner,{brandId:f.brand.id,expectedRevision:0,requestId:'source-image-0001',source:{kind:'image',name:'Foto da equipe',assetId:asset.id,text:'',confidential:true,publicable:false,provenance}});
  assert.equal(saved.kind,'image');assert.equal(saved.assetId,asset.id);assert.equal(saved.text,'');assert.equal(saved.provenance.rights,'owned');
  await assert.rejects(()=>sources.save(owner,{brandId:f.brand.id,expectedRevision:0,requestId:'source-image-0002',source:{kind:'image',name:'Foto sem prova',assetId:asset.id,text:'Descrição inventada',confidential:false,publicable:true,provenance:{...provenance,rights:'unknown',evidence:''}}}),error=>error.status===422);
});

test('membership is revalidated after an image-library lookup before persisting a source',async t=>{
  const f=await setup(t);let active=true;
  const sources=createContentSources({key:randomBytes(32).toString('hex'),content:f.content,assertMember:async()=>{if(!active)throw Object.assign(new Error('Revogado'),{status:403});},assets:{read:async()=>{active=false;return {id:'asset-image-0002',ownerId:owner,brandId:f.brand.id,publicable:false,source:{origin:'upload',author:provenance.author,date:provenance.date,evidence:provenance.evidence,rights:provenance.rights}};}}});t.after(()=>sources.close());
  await assert.rejects(()=>sources.save(owner,{brandId:f.brand.id,expectedRevision:0,requestId:'source-image-revoked-0001',source:{kind:'image',name:'Foto privada',assetId:'asset-image-0002',text:'',confidential:true,publicable:false,provenance}}),error=>error.status===403);
  active=true;assert.deepEqual(await sources.list(owner,{brandId:f.brand.id}),[]);
});

test('source ingestion rejects unsafe declarations and fails closed when link extraction capability is unavailable',async t=>{
  const f=await setup(t);
  await assert.rejects(()=>f.sources.save(owner,{brandId:f.brand.id,expectedRevision:0,requestId:'source-save-1001',source:{kind:'text',name:'Confidencial',text:'Segredo',confidential:true,publicable:true,provenance}}),error=>error.status===422);
  await assert.rejects(()=>f.sources.save(owner,{brandId:f.brand.id,expectedRevision:0,requestId:'source-save-1002',source:{kind:'file',name:'arquivo.pdf',mime:'application/pdf',bytes:Buffer.from('%PDF'),confidential:false,publicable:false,provenance}}),error=>error.status===503&&error.code==='capability_missing');
  await assert.rejects(()=>f.sources.save(owner,{brandId:f.brand.id,expectedRevision:0,requestId:'source-save-1004',source:{kind:'file',name:'arquivo.txt',mime:'text/plain',bytesBase64:'not base64!',confidential:false,publicable:false,provenance}}),error=>error.status===422&&error.code==='invalid_source');
  const saved=await f.sources.save(owner,{brandId:f.brand.id,expectedRevision:0,requestId:'source-save-1003',source:{kind:'link',name:'Página autorizada',url:'https://public.example.test/page',confidential:false,publicable:false,provenance}});
  f.withoutFetcher();
  await assert.rejects(()=>f.sources.extract(owner,{brandId:f.brand.id,id:saved.id,expectedRevision:1,requestId:'source-extract-1001'}),error=>error.status===503&&error.code==='capability_missing');
});

test('link extraction is idempotent, revisable, and never turns declared source rights into approval',async t=>{
  const f=await setup(t);
  const saved=await f.sources.save(owner,{brandId:f.brand.id,expectedRevision:0,requestId:'source-save-2001',source:{kind:'link',name:'Página autorizada',url:'https://public.example.test/page',confidential:false,publicable:false,provenance:{...provenance,rights:'unknown',evidence:''}}});
  const first=await f.sources.extract(owner,{brandId:f.brand.id,id:saved.id,expectedRevision:1,requestId:'source-extract-2001'});
  assert.equal(first.revision,2);
  assert.equal(first.text,'Texto extraído do link');
  assert.equal(first.publicable,false);
  assert.equal(f.fetches,1);
  assert.deepEqual(await f.sources.extract(owner,{brandId:f.brand.id,id:saved.id,expectedRevision:1,requestId:'source-extract-2001'}),first);
  assert.equal(f.fetches,1);
  await assert.rejects(()=>f.sources.extract(owner,{brandId:f.brand.id,id:saved.id,expectedRevision:1,requestId:'source-extract-2001',extra:true}),error=>error.status===400);
});

test('source invalidation follows validation and CAS and is skipped on create and identical replay',async t=>{
  const f=await setup(t),events=[],sources=createContentSources({key:randomBytes(32).toString('hex'),content:f.content,onInvalidate:(owner,scope)=>events.push({owner,...scope}),fetchLink:async()=>({text:'Verified text',mime:'text/plain'})});t.after(()=>sources.close());
  const source={kind:'text',name:'Source',text:'Original',confidential:false,publicable:true,provenance},created=await sources.save(owner,{brandId:f.brand.id,expectedRevision:0,requestId:'source-new-hook',source});assert.equal(events.length,0);
  const input={brandId:f.brand.id,id:created.id,expectedRevision:1,requestId:'source-edit-hook',source:{...source,text:'Revised'}};
  await assert.rejects(sources.revise(owner,{...input,source:{...source,confidential:true}}),e=>e.status===422);await assert.rejects(sources.revise(owner,{...input,expectedRevision:2}),e=>e.status===409);assert.equal(events.length,0);
  await sources.revise(owner,input);await sources.revise(owner,input);assert.deepEqual(events,[{owner,brandId:f.brand.id,sourceId:created.id}]);
});

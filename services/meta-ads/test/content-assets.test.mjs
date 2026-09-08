import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createContentAssets} from '../content-assets.mjs';

const ownerA='11111111-1111-4111-8111-111111111111';
const ownerB='22222222-2222-4222-8222-222222222222';
const brandA='brand-a';
const image=Buffer.from('deterministic decoded image fixture');
const source={origin:'Envio manual autorizado',author:'Equipe editorial',date:'2026-09-06',evidence:'Autorização registrada internamente.',rights:'unknown',url:null};

function resolver(owner,brandId){
  if(owner===ownerA&&brandId===brandA)return {id:brandId};
  const error=new Error('Marca não encontrada.');error.status=404;error.code='not_found';throw error;
}

test('stores decoded private assets with source rights and never exposes bytes in library metadata',async t=>{
  let decodes=0;
  const assets=createContentAssets({key:randomBytes(32).toString('hex'),resolveBrand:resolver,decodeImage:async bytes=>{decodes++;assert.deepEqual(bytes,image);return {mime:'image/png',width:1080,height:1350};}});
  t.after(()=>assets.close());
  const asset=await assets.upload(ownerA,{brandId:brandA,requestId:'asset-upload-0001',bytes:image,filename:'imagem-editorial.png',source});
  assert.equal(decodes,1);assert.equal(asset.publicable,false);assert.deepEqual(asset.source,source);assert.equal(asset.mime,'image/png');assert.equal(asset.size,image.length);
  const library=await assets.list(ownerA,{brandId:brandA});
  assert.deepEqual(library,[asset]);assert.equal(JSON.stringify(library).includes(image.toString()),false);
  assert.deepEqual(await assets.read(ownerA,{brandId:brandA,id:asset.id}),asset);
  assert.deepEqual(await assets.file(ownerA,{brandId:brandA,id:asset.id}),{asset,bytes:image});
});

test('requires a real decoder, scopes hashes to each owner and enforces replay and quota boundaries',async t=>{
  const licensed={...source,rights:'licensed',url:'https://evidence.example.test/license'};
  let decodes=0;
  const assets=createContentAssets({key:randomBytes(32).toString('hex'),resolveBrand:(owner,brandId)=>owner===ownerA||owner===ownerB?{id:brandId}:null,decodeImage:async()=>{decodes++;return {mime:'image/jpeg',width:1200,height:800};},maxFileBytes:image.length,maxBrandBytes:image.length});
  t.after(()=>assets.close());
  const input={brandId:brandA,requestId:'asset-replay-0001',bytes:image,filename:'licensed.jpg',source:licensed};
  const first=await assets.upload(ownerA,input);
  assert.equal(first.publicable,true);assert.equal(first.source.url,'https://evidence.example.test/license');
  assert.deepEqual(await assets.upload(ownerA,input),first);assert.equal(decodes,1);
  await assert.rejects(()=>assets.upload(ownerA,{...input,filename:'other.jpg'}),error=>error.status===409&&error.code==='idempotency_conflict');
  await assert.rejects(()=>assets.upload(ownerA,{...input,requestId:'asset-invalid-date-0001',source:{...licensed,date:'2026-99-99'}}),error=>error.status===422&&error.code==='invalid_source');
  await assert.rejects(()=>assets.upload(ownerA,{...input,requestId:'asset-extra-field-0001',unexpected:true}),error=>error.status===400&&error.code==='unknown_field');
  await assert.rejects(()=>assets.upload(ownerA,{...input,requestId:'asset-unsafe-url-0001',source:{...licensed,url:'https://reader:secret@evidence.example.test/license'}}),error=>error.status===422&&error.code==='invalid_source');
  await assert.rejects(()=>assets.upload(ownerA,{...input,requestId:'asset-quota-0001'}),error=>error.status===413&&error.code==='asset_quota_exceeded');
  const other=await assets.upload(ownerB,{...input,requestId:'asset-owner-b-0001'});
  assert.notEqual(other.id,first.id);await assert.rejects(()=>assets.read(ownerB,{brandId:brandA,id:first.id}),error=>error.status===404&&error.code==='not_found');
  const missing=createContentAssets({key:randomBytes(32).toString('hex'),resolveBrand:resolver});t.after(()=>missing.close());
  await assert.rejects(()=>missing.upload(ownerA,{...input,requestId:'asset-no-decoder-0001'}),error=>error.status===503&&error.code==='image_decoder_unavailable');
});

test('caps each brand library by asset count independently from its byte quota',async t=>{
  const assets=createContentAssets({key:randomBytes(32).toString('hex'),resolveBrand:resolver,decodeImage:async()=>({mime:'image/png',width:100,height:100}),maxFileBytes:image.length,maxBrandBytes:image.length*2,maxBrandAssets:1});
  t.after(()=>assets.close());
  await assets.upload(ownerA,{brandId:brandA,requestId:'asset-count-0001',bytes:image,filename:'one.png',source});
  await assert.rejects(()=>assets.upload(ownerA,{brandId:brandA,requestId:'asset-count-0002',bytes:image,filename:'two.png',source}),error=>error.status===413&&error.code==='asset_count_exceeded');
});

test('server commit guard is separate from client fields and brand scope is checked again afterwards',async t=>{
  let available=true;
  const assets=createContentAssets({key:randomBytes(32).toString('hex'),resolveBrand:(owner,brandId)=>available?resolver(owner,brandId):null,decodeImage:async()=>({mime:'image/png',width:100,height:100})});
  t.after(()=>assets.close());
  const input={brandId:brandA,requestId:'asset-guard-0001',bytes:image,filename:'one.png',source};
  await assert.rejects(assets.upload(ownerA,input,{beforeCommit:async()=>{available=false;}}),e=>e.status===404);
  available=true;assert.deepEqual(await assets.list(ownerA,{brandId:brandA}),[]);
  await assert.rejects(assets.upload(ownerA,{...input,beforeCommit:'skip'}),e=>e.code==='unknown_field');
  const saved=await assets.upload(ownerA,input);
  await assert.rejects(assets.upload(ownerA,input,{beforeCommit:async()=>{throw new Error('session revoked');}}),e=>e.message==='session revoked');
  assert.deepEqual(await assets.list(ownerA,{brandId:brandA}),[saved]);
});

test('persists encrypted bytes across restart without sharing them across owners',async t=>{
  const directory=mkdtempSync(join(tmpdir(),'content-assets-')),filename=join(directory,'assets.sqlite'),key=randomBytes(32).toString('hex');t.after(()=>rmSync(directory,{recursive:true,force:true}));
  const options={filename,key,resolveBrand:(owner,brandId)=>owner===ownerA?{id:brandId}:null,decodeImage:async()=>({mime:'image/webp',width:800,height:800})};
  let assets=createContentAssets(options);
  const saved=await assets.upload(ownerA,{brandId:brandA,requestId:'asset-persist-0001',bytes:image,filename:'privado.webp',source:{...source,rights:'owned',evidence:'Direito próprio confirmado.'}});
  assets.close();
  assets=createContentAssets(options);
  assert.deepEqual(await assets.read(ownerA,{brandId:brandA,id:saved.id}),saved);
  assert.deepEqual((await assets.file(ownerA,{brandId:brandA,id:saved.id})).bytes,image);
  await assert.rejects(()=>assets.file(ownerB,{brandId:brandA,id:saved.id}),error=>error.status===404&&error.code==='not_found');
  assets.close();
  const raw=readFileSync(filename).toString('utf8');assert.equal(raw.includes(image.toString()),false);assert.equal(raw.includes('Direito próprio confirmado.'),false);
});

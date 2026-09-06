import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {randomBytes} from 'node:crypto';
import {createServer,BASE} from '../server.mjs';
import {createStore} from '../store.mjs';
import {createContent} from '../content.mjs';
import {createContentAssets} from '../content-assets.mjs';

const ownerA='11111111-1111-4111-8111-111111111111';
const ownerB='22222222-2222-4222-8222-222222222222';
const source={origin:'Arquivo próprio de teste',author:'Autora de teste',date:'2026-09-06',evidence:'Registro de autoria no acervo',rights:'owned'};

function composition(sourceId){
  return {version:1,sourceId,format:'square',fit:'cover',background:'#123456',imageX:.5,imageY:.5,zoom:1,layers:[]};
}

async function startHarness(t){
  const directory=await mkdtemp(join(tmpdir(),'content-editor-http-'));
  const key=randomBytes(32).toString('hex');
  const contentPath=join(directory,'content.sqlite');
  const assetsPath=join(directory,'assets.sqlite');
  let server=null,store=null;
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const decodeImage=async bytes=>{
    const fixture=bytes.toString('utf8');
    if(fixture.startsWith('export-square-'))return {mime:'image/png',width:1080,height:1080};
    if(fixture.startsWith('source-'))return {mime:'image/png',width:1600,height:1200};
    throw new Error('fixture is not an image');
  };
  const fetcher=async(url,options={})=>{
    if(String(url).endsWith('/auth/v1/user')){
      const id=options.headers?.Authorization==='Bearer owner-b'?ownerB:ownerA;
      return Response.json({id,email:`${id}@example.test`,email_confirmed_at:'2026-01-01'});
    }
    if(String(url).includes('/member_access?'))return Response.json([{email:'member@example.test'}]);
    throw new Error(`Unexpected dependency: ${url}`);
  };
  async function start(){
    const content=createContent({filename:contentPath,key});
    const assets=createContentAssets({filename:assetsPath,key,resolveBrand:(owner,brandId)=>content.read(owner,{kind:'brand',id:brandId}),decodeImage});
    store=createStore(':memory:',randomBytes(32).toString('hex'));
    server=createServer({config,store,content,contentAssets:assets,meta:{},fetcher});
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    config.origin=`http://127.0.0.1:${server.address().port}`;
  }
  async function stop(){
    if(server?.listening)await new Promise(resolve=>server.close(resolve));
    if(store){store.close();store=null;}
    server=null;
  }
  t.after(async()=>{await stop();await rm(directory,{recursive:true,force:true});});
  await start();
  async function request(path,{method='GET',token='owner-a',body,headers={}}={}){
    const response=await fetch(`${config.origin}${BASE}/api/${path}`,{
      method,
      headers:{Authorization:`Bearer ${token}`,...(method==='POST'?{Origin:config.origin,'Content-Type':'application/json'}:{}),...headers},
      body:body===undefined?undefined:Buffer.isBuffer(body)?body:JSON.stringify(body)
    });
    const type=response.headers.get('content-type')||'';
    return {response,status:response.status,data:type.includes('application/json')?await response.json():null};
  }
  async function save(token,body){return request('content-save',{method:'POST',token,body});}
  async function upload(token,metadata,bytes){
    const encoded=Buffer.from(JSON.stringify(metadata)).toString('base64url');
    const result=await request('content-assets',{method:'POST',token,body:Buffer.from(bytes),headers:{'Content-Type':'application/octet-stream','X-Content-Metadata':encoded}});
    assert.equal(result.status,201);
    return result.data.asset;
  }
  return {request,save,upload,start,stop};
}

async function brand(save,token='owner-a',requestId='brand-create-0001'){
  const result=await save(token,{kind:'brand',expectedRevision:0,requestId,payload:{name:'Estúdio editorial',context:{tone:['direto'],facts:['Somente fatos autorizados']}}});
  assert.equal(result.status,201);
  return result.data.record;
}

function revisionInput(brandId,requestId,original,exported,{contentId,expectedRevision=0,caption='Legenda aprovada'}={}){
  return {kind:'revision',brandId,...(contentId?{contentId}:{}),expectedRevision,requestId,payload:{briefId:null,format:'image',caption,orderedParts:[{assetId:exported.id,sourceAssetId:original.id,composition:composition(original.id)}],sourceIds:[]}};
}

test('manual editor persists a revision, replays idempotently, and detects changed exports even with the same caption',async t=>{
  const {request,save,upload,start,stop}=await startHarness(t);
  const editorialBrand=await brand(save);
  const original=await upload('owner-a',{brandId:editorialBrand.id,requestId:'original-upload-0001',filename:'original.png',source},'source-original-a');
  const firstExport=await upload('owner-a',{brandId:editorialBrand.id,requestId:'export-upload-0001',filename:'export-a.png',source},'export-square-a');
  const firstInput=revisionInput(editorialBrand.id,'revision-save-0001',original,firstExport);
  const first=await save('owner-a',firstInput);
  assert.equal(first.status,201);
  assert.equal(first.data.record.sequence,1);
  assert.equal(first.data.record.orderedParts[0].assetId,firstExport.id);
  assert.equal(first.data.record.orderedParts[0].sourceAssetId,original.id);
  assert.equal(first.data.record.orderedParts[0].publicable,true);

  const replay=await save('owner-a',firstInput);
  assert.equal(replay.status,201);
  assert.deepEqual(replay.data.record,first.data.record);

  const stale=await save('owner-a',revisionInput(editorialBrand.id,'revision-save-0002',original,firstExport,{contentId:first.data.record.contentId,expectedRevision:0}));
  assert.equal(stale.status,409);
  assert.equal(stale.data.code,'revision_conflict');
  assert.equal(stale.data.currentRevision,1);

  const secondExport=await upload('owner-a',{brandId:editorialBrand.id,requestId:'export-upload-0002',filename:'export-b.png',source},'export-square-b');
  const update=await save('owner-a',revisionInput(editorialBrand.id,'revision-save-0003',original,secondExport,{contentId:first.data.record.contentId,expectedRevision:1}));
  assert.equal(update.status,200);
  assert.equal(update.data.record.caption,first.data.record.caption);
  assert.equal(update.data.record.sequence,2);
  assert.notEqual(update.data.record.manifestHash,first.data.record.manifestHash);
  assert.equal(update.data.record.orderedParts[0].assetId,secondExport.id);
  assert.notEqual(update.data.record.orderedParts[0].sha256,first.data.record.orderedParts[0].sha256);

  await stop();
  await start();
  const persisted=await request(`content-record?kind=item&brandId=${encodeURIComponent(editorialBrand.id)}&id=${encodeURIComponent(first.data.record.contentId)}`);
  assert.equal(persisted.status,200);
  assert.equal(persisted.data.record.item.currentRevisionId,update.data.record.id);
  assert.equal(persisted.data.record.currentRevision.manifestHash,update.data.record.manifestHash);
  const limited=await request(`content-workspace?kind=items&brandId=${encodeURIComponent(editorialBrand.id)}&limit=1`);
  assert.equal(limited.status,200);
  assert.equal(limited.data.items.length,1);
  for(const invalidLimit of ['0','101']){
    const invalid=await request(`content-workspace?kind=items&brandId=${encodeURIComponent(editorialBrand.id)}&limit=${invalidLimit}`);
    assert.equal(invalid.status,400);
    assert.equal(invalid.data.code,'invalid_limit');
  }
  const duplicate=await request(`content-workspace?kind=items&brandId=${encodeURIComponent(editorialBrand.id)}&limit=1&limit=2`);
  assert.equal(duplicate.status,400);
  assert.equal(duplicate.data.code,'invalid_query');
});

test('manual editor rejects malformed and cross-scope originals or exports',async t=>{
  const {save,upload}=await startHarness(t);
  const firstBrand=await brand(save);
  const secondBrand=await brand(save,'owner-a','brand-create-0002');
  const foreignOwnerBrand=await brand(save,'owner-b','brand-create-0003');
  const localOriginal=await upload('owner-a',{brandId:firstBrand.id,requestId:'original-upload-1001',filename:'local-original.png',source},'source-local');
  const localExport=await upload('owner-a',{brandId:firstBrand.id,requestId:'export-upload-1001',filename:'local-export.png',source},'export-square-local');
  const crossBrandOriginal=await upload('owner-a',{brandId:secondBrand.id,requestId:'original-upload-1002',filename:'other-original.png',source},'source-other-brand');
  const crossOwnerExport=await upload('owner-b',{brandId:foreignOwnerBrand.id,requestId:'export-upload-1003',filename:'other-owner-export.png',source},'export-square-other-owner');

  const malformed=await save('owner-a',[]);
  assert.equal(malformed.status,400);
  assert.equal(malformed.data.code,'invalid_payload');

  const foreignExport=await save('owner-a',revisionInput(firstBrand.id,'revision-save-1001',localOriginal,crossOwnerExport));
  assert.equal(foreignExport.status,404);
  assert.equal(foreignExport.data.code,'not_found');

  const foreignOriginal=await save('owner-a',revisionInput(firstBrand.id,'revision-save-1002',crossBrandOriginal,localExport));
  assert.equal(foreignOriginal.status,404);
  assert.equal(foreignOriginal.data.code,'not_found');
});

test('asset files keep private delivery headers and content routes fail closed when unavailable',async t=>{
  const {request,save,upload}=await startHarness(t);
  const editorialBrand=await brand(save);
  const asset=await upload('owner-a',{brandId:editorialBrand.id,requestId:'original-upload-2001',filename:'arquivo.png',source},'source-file-header');
  const file=await request(`content-asset-file?brandId=${encodeURIComponent(editorialBrand.id)}&id=${encodeURIComponent(asset.id)}`);
  assert.equal(file.status,200);
  assert.equal(file.response.headers.get('content-type'),'image/png');
  assert.equal(file.response.headers.get('content-length'),String(Buffer.byteLength('source-file-header')));
  assert.equal(file.response.headers.get('content-disposition'),'inline; filename="image.png"');
  assert.equal(file.response.headers.get('cache-control'),'no-store');
  assert.equal(file.response.headers.get('x-content-type-options'),'nosniff');
  assert.deepEqual(Buffer.from(await file.response.arrayBuffer()),Buffer.from('source-file-header'));

  const store=createStore(':memory:',randomBytes(32).toString('hex'));
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const unavailable=createServer({config,store,meta:{},fetcher:async url=>String(url).endsWith('/auth/v1/user')?Response.json({id:ownerA,email:'member@example.test',email_confirmed_at:'2026-01-01'}):Response.json([{email:'member@example.test'}])});
  await new Promise(resolve=>unavailable.listen(0,'127.0.0.1',resolve));
  config.origin=`http://127.0.0.1:${unavailable.address().port}`;
  t.after(async()=>{if(unavailable.listening)await new Promise(resolve=>unavailable.close(resolve));store.close();});
  const response=await fetch(`${config.origin}${BASE}/api/content-workspace?kind=brands`,{headers:{Authorization:'Bearer owner-a'}});
  assert.equal(response.status,503);
  const body=await response.json();
  assert.equal(body.code,'content_unavailable');
  assert.equal(body.retryable,false);

  const oversized=await request('content-save',{method:'POST',body:{kind:'brand',expectedRevision:0,requestId:'oversized-save-0001',payload:{name:'x'.repeat(131073),context:{}}}});
  assert.equal(oversized.status,413);
  assert.equal(oversized.data.code,'payload_too_large');
});

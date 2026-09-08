import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import sharp from 'sharp';
import {createServer,BASE} from '../server.mjs';
import {createStore} from '../store.mjs';
import {createContent} from '../content.mjs';
import {createContentAssets} from '../content-assets.mjs';
import {decodeContentImage} from '../content-image.mjs';

test('member uploads and retrieves a decoded private original with provenance, without Ads',async t=>{
  const owner='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222';
  const key=randomBytes(32).toString('hex'),store=createStore(':memory:',key),content=createContent({key});
  const brand=content.save(owner,{kind:'brand',expectedRevision:0,requestId:'asset-brand-http',payload:{name:'Studio',context:{}}});
  const assets=createContentAssets({filename:':memory:',key,resolveBrand:(id,brandId)=>content.read(id,{kind:'brand',id:brandId}),decodeImage:decodeContentImage});
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.test',anon:'fixture'};
  const server=createServer({config,store,content,contentAssets:assets,meta:{},fetcher:async(url,opts)=>String(url).includes('/auth/v1/user')?Response.json({id:opts.headers.Authorization==='Bearer other'?other:owner,email:'member@example.test',email_confirmed_at:'2026-01-01'}):Response.json([{email:'member@example.test'}])});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));config.origin=`http://127.0.0.1:${server.address().port}`;
  t.after(async()=>{await new Promise(resolve=>server.close(resolve));store.close();});
  const bytes=await sharp({create:{width:320,height:240,channels:3,background:'#123456'}}).png().toBuffer();
  const metadata={brandId:brand.id,requestId:'upload-http-image-1',filename:'foto.png',source:{origin:'Arquivo próprio de teste',author:'Autor de teste',date:'2026-09-06',evidence:'Fotografia própria',rights:'owned'}};
  const headers={Authorization:'Bearer member',Origin:config.origin,'Content-Type':'application/octet-stream','X-Content-Metadata':Buffer.from(JSON.stringify(metadata)).toString('base64url')};
  const response=await fetch(`${config.origin}${BASE}/api/content-assets`,{method:'POST',headers,body:bytes});
  assert.equal(response.status,201);const {asset}=await response.json();assert.equal(asset.mime,'image/png');assert.equal(asset.width,320);assert.equal(asset.publicable,true);assert.equal(asset.bytes,undefined);
  const list=await fetch(`${config.origin}${BASE}/api/content-assets?brandId=${brand.id}`,{headers:{Authorization:'Bearer member'}});
  assert.equal(list.status,200);assert.equal((await list.json()).assets[0].id,asset.id);
  const path=`${config.origin}${BASE}/api/content-asset-file?brandId=${brand.id}&id=${asset.id}`;
  const file=await fetch(path,{headers:{Authorization:'Bearer member'}});assert.equal(file.status,200);assert.equal(file.headers.get('content-type'),'image/png');assert.equal(file.headers.get('cache-control'),'no-store');assert.deepEqual(Buffer.from(await file.arrayBuffer()),bytes);
  assert.equal((await fetch(path)).status,401);
  assert.equal((await fetch(path,{headers:{Authorization:'Bearer other'}})).status,404);
  const denied=await fetch(`${config.origin}${BASE}/api/content-assets`,{method:'POST',headers:{...headers,Origin:'https://evil.test'},body:bytes});assert.equal(denied.status,403);
});

test('an upload cannot commit after session revocation, membership loss or owner change during decoding',async t=>{
  for(const outcome of ['session','membership','owner'])await t.test(outcome,async t=>{
    const owner='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222';
    const key=randomBytes(32).toString('hex'),store=createStore(':memory:',key),content=createContent({key});
    const brand=content.save(owner,{kind:'brand',expectedRevision:0,requestId:'revocation-brand-001',payload:{name:'Test fixture',context:{}}});
    let revoked=false,release,entered;const gate=new Promise(r=>release=r),started=new Promise(r=>entered=r);
    const assets=createContentAssets({key,resolveBrand:(o,id)=>content.read(o,{kind:'brand',id}),decodeImage:async bytes=>{entered();await gate;return decodeContentImage(bytes);}});
    const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.test',anon:'fixture'};
    const server=createServer({config,store,content,contentAssets:assets,meta:{},fetcher:async url=>{
      if(String(url).includes('/auth/v1/user'))return revoked&&outcome==='session'?Response.json({}, {status:401}):Response.json({id:revoked&&outcome==='owner'?other:owner,email:'member@example.test',email_confirmed_at:'2026-01-01'});
      return Response.json(revoked&&outcome==='membership'?[]:[{email:'member@example.test'}]);
    }});
    await new Promise(r=>server.listen(0,'127.0.0.1',r));config.origin=`http://127.0.0.1:${server.address().port}`;
    t.after(async()=>{release();server.closeAllConnections();await new Promise(r=>server.close(r));store.close();});
    const bytes=await sharp({create:{width:100,height:100,channels:3,background:'#123456'}}).png().toBuffer();
    const metadata={brandId:brand.id,requestId:'revoked-upload-001',filename:'test.png',source:{origin:'Fixture',author:'Fixture',date:'2026-09-06',evidence:'Fixture only',rights:'owned'}};
    const headers={Authorization:'Bearer member',Origin:config.origin,'Content-Type':'application/octet-stream','X-Content-Metadata':Buffer.from(JSON.stringify(metadata)).toString('base64url')};
    const pending=fetch(`${config.origin}${BASE}/api/content-assets`,{method:'POST',headers,body:bytes});
    await started;revoked=true;release();
    const response=await pending;
    assert.equal(response.status,{session:401,membership:403,owner:409}[outcome]);
    assert.equal((await assets.list(owner,{brandId:brand.id})).length,0);
    // The failed attempt did not reserve an idempotent success or consume quota.
    revoked=false;
    const retry=await fetch(`${config.origin}${BASE}/api/content-assets`,{method:'POST',headers,body:bytes});assert.equal(retry.status,201);
    assert.equal((await assets.list(owner,{brandId:brand.id})).length,1);
    const injected={...metadata,requestId:'client-callback-001',beforeCommit:'skip'};
    const rejected=await fetch(`${config.origin}${BASE}/api/content-assets`,{method:'POST',headers:{...headers,'X-Content-Metadata':Buffer.from(JSON.stringify(injected)).toString('base64url')},body:bytes});
    assert.equal(rejected.status,400);
  });
});

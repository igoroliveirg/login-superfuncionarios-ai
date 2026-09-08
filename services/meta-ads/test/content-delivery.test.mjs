import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdtempSync,rmSync,readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import sharp from 'sharp';
import {createContent} from '../content.mjs';
import {createContentAssets} from '../content-assets.mjs';
import {decodeContentImage} from '../content-image.mjs';
import {createContentDelivery} from '../content-delivery.mjs';

async function fixture(t){
  const root=mkdtempSync(join(tmpdir(),'delivery-')),key=randomBytes(32).toString('hex'),owner='owner';let at=Date.parse('2026-10-01T12:00:00Z');
  const content=createContent({key}),brand=content.save(owner,{kind:'brand',expectedRevision:0,requestId:'brand-delivery',payload:{name:'Delivery test',context:{}}}),assets=createContentAssets({filename:join(root,'assets.sqlite'),key,decodeImage:decodeContentImage,resolveBrand:(o,id)=>content.read(o,{kind:'brand',id})}),bytes=await sharp({create:{width:1080,height:1080,channels:3,background:'#ffffff'}}).jpeg().toBuffer();
  const asset=await assets.upload(owner,{brandId:brand.id,requestId:'upload-delivery',filename:'export.jpg',bytes,source:{origin:'Private export',author:'Owner',date:'2026-09-06',rights:'owned',evidence:'Owner declaration'}}),scope={ownerId:owner,brandId:brand.id,profileId:'profile'},binding={...scope,externalProfileId:'123',connectionId:'connection',credentialRevision:'1',provider:'instagram_login'},expected={assetId:asset.id,sha256:asset.sha256,mime:asset.mime,width:asset.width,height:asset.height,size:asset.size},context={...binding,status:'connected',expiresAt:at+864e5,attempt:{...binding,id:'attempt',contentRevisionId:'revision',executionActive:true,deliveryState:'preparing',effectPending:{operation:'prepare',step:{kind:'image',index:0}},assets:[expected]}};
  const options={filename:join(root,'delivery.sqlite'),key,origin:'https://platform.example.test',assets,resolveContext:async()=>structuredClone(context),now:()=>at,ttlMs:3600_000},instances=[],open=extra=>{const d=createContentDelivery({...options,...extra});instances.push(d);return d;},delivery=open();
  t.after(()=>{for(const d of instances)d.close();assets.close();content.close();rmSync(root,{recursive:true,force:true});});
  return {root,key,asset,expected,bytes,scope,context,delivery,open,advance:ms=>at+=ms};
}

test('an authorized exact JPEG gets a durable opaque grant usable after the worker lease ends',async t=>{
  const f=await fixture(t),grant=await f.delivery.resolveDelivery(f.scope,'attempt',f.expected);
  assert.equal(grant.immutable,true);assert.equal(grant.sha256,f.asset.sha256);assert.equal(new URL(grant.url).origin,'https://platform.example.test');assert.equal(new URL(grant.url).search,'');
  assert.deepEqual(await f.delivery.resolveDelivery(f.scope,'attempt',f.expected),grant);
  f.context.attempt.executionActive=false;f.context.attempt.deliveryState='processing';f.context.attempt.effectPending=null;
  const read=await f.open().readDelivery(grant.url);assert.equal(read.status,200);assert.deepEqual(read.bytes,f.bytes);assert.equal(read.headers['Content-Type'],'image/jpeg');assert.equal(read.headers['Cache-Control'],'private, no-store');
  const head=await f.delivery.readDelivery(new URL(grant.url).pathname,{method:'HEAD'});assert.equal(head.bytes.length,0);assert.equal(head.headers['Content-Length'],String(f.bytes.length));
  const bearer=new URL(grant.url).pathname.split('/').at(-1);for(const file of readdirSync(f.root))assert.equal(readFileSync(join(f.root,file)).includes(Buffer.from(bearer)),false);
});

test('untrusted URLs, expired grants, foreign scope and changed attempt binding cannot retrieve bytes',async t=>{
  const f=await fixture(t),grant=await f.delivery.resolveDelivery(f.scope,'attempt',f.expected);
  for(const url of [grant.url+'?assetId=foreign',grant.url+'#fragment',grant.url.replace('platform.example.test','other.test'),grant.url.slice(0,-1)+'!',grant.url+'/extra'])await assert.rejects(f.delivery.readDelivery(url),e=>e.status===404);
  await assert.rejects(f.delivery.resolveDelivery({...f.scope,ownerId:'other'},'attempt',f.expected),e=>e.status===404);
  f.context.credentialRevision='2';await assert.rejects(f.delivery.readDelivery(grant.url),e=>e.status===404);f.context.credentialRevision='1';f.advance(3600_001);await assert.rejects(f.delivery.readDelivery(grant.url),e=>e.status===404);
});

test('minting requires an active exact intent while cancellation, revocation and cross-asset access revoke delivery',async t=>{
  const f=await fixture(t);f.context.attempt.executionActive=false;await assert.rejects(f.delivery.resolveDelivery(f.scope,'attempt',f.expected),e=>e.status===404);f.context.attempt.executionActive=true;
  await assert.rejects(f.delivery.resolveDelivery(f.scope,'attempt',{...f.expected,sha256:'0'.repeat(64)}),e=>e.status===404);const grant=await f.delivery.resolveDelivery(f.scope,'attempt',f.expected);
  f.context.attempt.deliveryState='cancelled';await assert.rejects(f.delivery.readDelivery(grant.url),e=>e.status===404);
  f.context.attempt.deliveryState='uncertain';f.context.attempt.publishStartedAt=Date.parse('2026-10-01T12:00:00Z');f.context.attempt.stopRequested='cancelled';assert.equal((await f.delivery.readDelivery(grant.url)).status,200);
  f.context.status='disconnected';await assert.rejects(f.delivery.readDelivery(grant.url),e=>e.status===404);
});

test('wrong storage keys, altered immutable metadata and credential changes during resolution expose no bytes',async t=>{
  const f=await fixture(t),grant=await f.delivery.resolveDelivery(f.scope,'attempt',f.expected);
  await assert.rejects(f.open({key:randomBytes(32).toString('hex')}).readDelivery(grant.url),e=>e.status===404);
  f.context.attempt.assets[0].width=100;await assert.rejects(f.delivery.readDelivery(grant.url),e=>e.status===404);
  await assert.rejects(f.delivery.readDelivery(grant.url,{method:'POST'}),e=>e.status===405);
});

test('the configured minimum TTL and uppercase hexadecimal key remain valid',async t=>{
  const f=await fixture(t),delivery=f.open({key:f.key.toUpperCase(),ttlMs:60_000}),grant=await delivery.resolveDelivery(f.scope,'attempt',f.expected);
  assert.equal(grant.expiresAt-Date.parse('2026-10-01T12:00:00Z'),60_000);
  assert.equal((await delivery.readDelivery(grant.url)).status,200);
  f.advance(60_000);await assert.rejects(delivery.readDelivery(grant.url),e=>e.status===404);
});

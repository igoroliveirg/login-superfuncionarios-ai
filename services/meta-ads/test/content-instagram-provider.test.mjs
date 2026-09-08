import test from 'node:test';
import assert from 'node:assert/strict';
import {createContentInstagramProvider} from '../content-instagram-provider.mjs';

function fixture(overrides={}){
  const at=Date.parse('2026-10-01T12:00:00Z'),scope={ownerId:'owner',brandId:'brand',profileId:'profile'},binding={...scope,externalProfileId:'123',connectionId:'connection',credentialRevision:'1',provider:'instagram_login'};
  const limits={minParts:1,maxParts:10,mimeTypes:['image/jpeg'],maxCaptionLength:2200,minWidth:1,maxWidth:1080,minHeight:1,maxHeight:1350,minAspectRatio:.5,maxAspectRatio:2,maxBytes:5e6};
  const asset={assetId:'asset',sha256:'a'.repeat(64),mime:'image/jpeg',width:1080,height:1080,size:100};
  const context={...binding,token:'SECRET_FIXTURE_TOKEN',accountType:'BUSINESS',status:'connected',expiresAt:at+864e5,grants:Object.fromEntries(['instagram_business_basic','instagram_business_content_publish'].map(g=>[g,{status:'granted',expiresAt:at+864e5}])),capabilities:{...binding,id:'cap',apiVersion:'v99.0',observedAt:at-1,validUntil:at+864e5,operations:Object.fromEntries(['prepare','publish','inspect','reconcile'].map(op=>[op,{status:'supported',evidenceId:'test-only'}])),formats:{image:{status:'supported',evidenceId:'test-only',constraints:limits},carousel:{status:'supported',evidenceId:'test-only',constraints:{...limits,minParts:2}}}},attempt:{...binding,id:'attempt',contentRevisionId:'revision',format:'image',caption:'Caption',assets:[asset],children:[],containerId:null,mediaId:null,effectPending:{operation:'prepare',step:{kind:'image',index:0}}}};
  context.attempt.executionActive=true;
  const calls=[],options={resolveContext:async()=>structuredClone(context),resolveDelivery:async(s,a,item)=>({...scope,attemptId:a,assetId:item.assetId,sha256:item.sha256,url:'https://delivery.example.test/asset?grant=fixture',expiresAt:at+3600_000,evidenceId:'delivery',immutable:true}),transport:async(url,init)=>{calls.push({url:String(url),...init});return {ok:true,status:200,json:async()=>({id:'777'})};},apiVersion:'v99.0',now:()=>at,enabled:true,evidence:{id:'test-only',apiVersion:'v99.0',verifiedAt:at-1,validUntil:at+864e5,publicationVerified:true,deliveryVerified:true,policyVerified:true,deliveryOrigins:['https://delivery.example.test'],minDeliveryValidityMs:300_000},...overrides};
  return {scope,context,calls,options,provider:createContentInstagramProvider(options)};
}

test('only a persisted exact image intent with verified delivery can create a container',async()=>{
  const f=fixture();assert.deepEqual(await f.provider.prepare(f.scope,'attempt',{kind:'image',index:0}),{containerId:'777'});
  const call=f.calls[0];assert.equal(call.method,'POST');assert.equal(call.url,'https://graph.instagram.com/v99.0/123/media');assert.equal(call.headers.Authorization,'Bearer SECRET_FIXTURE_TOKEN');assert.equal(call.body.get('caption'),'Caption');assert.equal(call.body.get('image_url'),'https://delivery.example.test/asset?grant=fixture');assert.equal(call.redirect,'error');assert.doesNotMatch(call.url,/SECRET/);
});

test('disabled gates, mismatched intents, invalid delivery and revoked grants cause no external writes',async()=>{
  for(const kind of ['disabled','gate','intent','delivery','grants']){
    const f=fixture();if(kind==='disabled')f.options.enabled=false;if(kind==='gate')f.options.evidence.policyVerified=false;if(kind==='intent')f.context.attempt.effectPending=null;if(kind==='delivery')f.options.resolveDelivery=async()=>({url:'http://127.0.0.1'});if(kind==='grants')f.context.grants.instagram_business_content_publish.status='revoked';
    const p=createContentInstagramProvider(f.options);await assert.rejects(p.prepare(f.scope,'attempt',{kind:'image',index:0}),e=>e.noEffect===true);assert.equal(f.calls.length,0,kind);
  }
});

test('carousel order and final publication use only persisted remote identifiers',async()=>{
  const f=fixture(),a=f.context.attempt;a.format='carousel';a.assets.push({...a.assets[0],assetId:'asset2'});a.children=['601','602'];a.effectPending={operation:'prepare',step:{kind:'carousel',children:['601','602']}};
  assert.deepEqual(await f.provider.prepare(f.scope,'attempt',a.effectPending.step),{containerId:'777'});
  assert.equal(f.calls[0].body.get('children'),'601,602');assert.equal(f.calls[0].body.get('media_type'),'CAROUSEL');
  a.containerId='777';a.publishStartedAt=Date.parse('2026-10-01T12:00:00Z');a.effectPending={operation:'publish'};
  assert.deepEqual(await f.provider.publish(f.scope,'attempt'),{mediaId:'777'});assert.equal(f.calls[1].url,'https://graph.instagram.com/v99.0/123/media_publish');assert.equal(f.calls[1].body.get('creation_id'),'777');
});

test('timeouts and incomplete provider responses preserve uncertain effect instead of authorizing retry',async()=>{
  for(const transport of [async()=>{throw Error('SECRET_FIXTURE_TOKEN');},async()=>({ok:true,json:async()=>({})}),async()=>({ok:false,json:async()=>({error:{message:'SECRET_FIXTURE_TOKEN'}})})]){
    const f=fixture({transport});await assert.rejects(f.provider.prepare(f.scope,'attempt',{kind:'image',index:0}),e=>e.code==='INSTAGRAM_EFFECT_UNCERTAIN'&&e.noEffect!==true&&e.retryable===false&&!e.message.includes('SECRET'));
  }
});

test('revoking connection during delivery resolution prevents the write',async()=>{
  const f=fixture(),delivery=f.options.resolveDelivery;f.options.resolveDelivery=async(...args)=>{f.context.status='disconnected';return delivery(...args);};
  await assert.rejects(createContentInstagramProvider(f.options).prepare(f.scope,'attempt',{kind:'image',index:0}),e=>e.noEffect===true&&e.code==='INSTAGRAM_CONNECTION_EXPIRED');assert.equal(f.calls.length,0);
});

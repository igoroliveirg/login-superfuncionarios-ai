import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createContentSocial} from '../content-social.mjs';
import {createInstagramPublishing} from '../instagram-publishing.mjs';

const at=Date.parse('2026-09-06T12:00:00Z');
const scope={ownerId:'owner-a',brandId:'brand-a'};
const nonce='browser-nonce-fixture-000000000001';
const token='fixture-private-social-token';
const request={brandId:scope.brandId,provider:'instagram_login',requestId:'connect-0001',browserNonce:nonce};
function setup(t,extra={}){
  let clock=at,allowed=true;
  const directory=mkdtempSync(join(tmpdir(),'content-social-test-'));
  const options={filename:join(directory,'social.sqlite'),key:randomBytes(32).toString('hex'),now:()=>clock,
    resolveBrand:async(ownerId,brandId)=>allowed&&ownerId===scope.ownerId&&brandId===scope.brandId?{ownerId,brandId}:null,
    transport:async()=>{throw Error('No real network permitted');},...extra};
  let service=createContentSocial(options);
  t.after(()=>{service.close();rmSync(directory,{recursive:true,force:true});});
  return {get service(){return service;},options,directory,advance(ms){clock+=ms;},revoke(){allowed=false;},restart(){service.close();service=createContentSocial(options);}};
}
const rejects=(fn,code)=>assert.rejects(fn,e=>e.code===code&&!JSON.stringify(e).includes(token));
function provider(overrides={}){
  return {evidence:{id:'protocol-fixture',apiVersion:'v26.0',observedAt:at-1000,validUntil:at+3_600_000},
    authorizationUrl:({state})=>'https://www.instagram.com/oauth/authorize?state='+state,
    exchange:async()=>({token,expiresAt:at+3_600_000}),
    inspect:async()=>({externalProfileId:'17840001',handle:'example_fixture',accountType:'BUSINESS',
      grants:{instagram_business_basic:{status:'granted',expiresAt:at+3_600_000},instagram_business_content_publish:{status:'granted',expiresAt:at+3_600_000}},
      capabilities:{apiVersion:'v26.0',observedAt:at,validUntil:at+60_000,operations:{inspect:{status:'supported',evidenceId:'inspect-fixture'},reconcile:{status:'supported',evidenceId:'reconcile-fixture'}}}}),...overrides};
}
async function connect(s,requestId='connect-0001'){
  const started=await s.service.start(scope.ownerId,{...request,requestId});
  const state=new URL(started.url).searchParams.get('state');
  return {state,started,connection:await s.service.complete({state,browserNonce:nonce,code:'fixture-code'})};
}

test('workspace status is independent of Ads and unknown OAuth is explicitly gated',async t=>{
  const s=setup(t);
  assert.deepEqual(await s.service.status(scope.ownerId,{brandId:scope.brandId}),{connections:[],oauthEnabled:[]});
  await rejects(()=>s.service.start(scope.ownerId,request),'SOCIAL_PROTOCOL_UNVERIFIED');
  await rejects(()=>s.service.complete({state:'unknown',browserNonce:nonce,code:'fixture-code'}),'SOCIAL_FLOW_INVALID');
  await rejects(()=>s.service.status('owner-b',{brandId:scope.brandId}),'SOCIAL_NOT_FOUND');
});

test('publishing capability requires server activation, verified protocol and exact observed format constraints',async t=>{
  const p=provider(),inspect=p.inspect;p.evidence.publicationVerified=true;
  const constraints={minParts:1,maxParts:1,mimeTypes:['image/jpeg'],minWidth:320,maxWidth:1080,minHeight:320,maxHeight:1350,minAspectRatio:.5,maxAspectRatio:2,maxBytes:5000000,maxCaptionLength:2200};
  p.inspect=async()=>{const observation=await inspect();observation.capabilities.operations.prepare={status:'supported',evidenceId:'prepare-fixture'};observation.capabilities.operations.publish={status:'supported',evidenceId:'publish-fixture'};observation.capabilities.formats={image:{status:'supported',evidenceId:'format-fixture',constraints}};return observation;};
  const s=setup(t,{providers:{instagram_login:p},allowPublishing:true}),{connection}=await connect(s);
  assert.equal(connection.capabilities.operations.publish.status,'supported');assert.deepEqual(connection.capabilities.formats.image.constraints,constraints);
  s.advance(61_000);assert.equal((await s.service.status(scope.ownerId,{brandId:scope.brandId})).connections[0].capabilities.operations.publish.status,'unknown');
  const off=setup(t,{providers:{instagram_login:p}});assert.equal((await connect(off)).connection.capabilities.operations.publish.status,'unsupported');
});

test('disconnect invalidates only after command validation and CAS, without repeating on replay',async t=>{
  const events=[],s=setup(t,{providers:{instagram_login:provider()},onInvalidate:(owner,value)=>events.push({owner,...value})}),{connection}=await connect(s),input={brandId:scope.brandId,connectionId:connection.connectionId,expectedRevision:1,requestId:'disconnect-hook'};
  await assert.rejects(s.service.disconnect(scope.ownerId,{...input,extra:true}),e=>e.status===400);await assert.rejects(s.service.disconnect(scope.ownerId,{...input,expectedRevision:2}),e=>e.status===409);assert.equal(events.length,0);
  await s.service.disconnect(scope.ownerId,input);await s.service.disconnect(scope.ownerId,input);assert.deepEqual(events,[{owner:scope.ownerId,brandId:scope.brandId,connectionId:connection.connectionId,profileId:connection.profileId}]);
});

test('trusted provider establishes scoped encrypted identity with restart and one-use browser state',async t=>{
  const s=setup(t,{providers:{instagram_login:provider()}});
  const started=await s.service.start(scope.ownerId,request);
  assert.deepEqual(await s.service.start(scope.ownerId,request),started);
  const state=new URL(started.url).searchParams.get('state');
  s.restart();
  await rejects(()=>s.service.complete({state,browserNonce:'different-browser-nonce-0000000000',code:'fixture-code'}),'SOCIAL_FLOW_INVALID');
  const connection=await s.service.complete({state,browserNonce:nonce,code:'fixture-code'});
  assert.equal(connection.externalProfileId,'17840001');assert.equal(connection.status,'connected');
  assert.equal(connection.capabilities.operations.publish.status,'unsupported');
  assert.equal(JSON.stringify(connection).includes(token),false);
  s.restart();assert.deepEqual((await s.service.status(scope.ownerId,{brandId:scope.brandId})).connections,[connection]);
  await rejects(()=>s.service.complete({state,browserNonce:nonce,code:'fixture-code'}),'SOCIAL_FLOW_INVALID');
  await rejects(()=>s.service.start(scope.ownerId,{...request,browserNonce:'changed-browser-nonce-00000000000'}),'SOCIAL_REQUEST_CONFLICT');
  for(const file of readdirSync(s.directory))assert.equal(readFileSync(join(s.directory,file)).includes(Buffer.from(token)),false);
});

test('disconnect wins over an in-flight callback, preserves the brand and blocks stale retries',async t=>{
  const p=provider(),s=setup(t,{providers:{instagram_login:p}});
  const {connection}=await connect(s);
  let entered,release;
  const waiting=new Promise(resolve=>{entered=resolve;});
  const gate=new Promise(resolve=>{release=resolve;});
  p.exchange=async()=>{entered();await gate;return {token,expiresAt:at+3_600_000};};
  const started=await s.service.start(scope.ownerId,{...request,requestId:'reconnect-0001'});
  const pending=s.service.complete({state:new URL(started.url).searchParams.get('state'),browserNonce:nonce,code:'reconnect-code'});
  await waiting;
  const command={brandId:scope.brandId,connectionId:connection.connectionId,expectedRevision:1,requestId:'disconnect-0001'};
  const disconnected=await s.service.disconnect(scope.ownerId,command);
  release();await rejects(()=>pending,'SOCIAL_CONTEXT_CHANGED');
  assert.equal(disconnected.status,'disconnected');assert.equal(disconnected.revision,2);
  assert.deepEqual(await s.service.disconnect(scope.ownerId,command),disconnected);
  await rejects(()=>s.service.disconnect(scope.ownerId,{...command,requestId:'disconnect-0002'}),'SOCIAL_REVISION_CONFLICT');
  assert.deepEqual(await s.options.resolveBrand(scope.ownerId,scope.brandId),scope);
  const status=await s.service.status(scope.ownerId,{brandId:scope.brandId});
  assert.equal(status.connections[0].status,'disconnected');assert.equal(JSON.stringify(status).includes(token),false);
  await rejects(()=>s.service.resolvePublishingContext({...scope,profileId:connection.profileId}),'SOCIAL_DISCONNECTED');
});

test('persisted resolver feeds the real read adapter without accepting client grants or foreign attempts',async t=>{
  let attempt;
  const transport=async(url,options)=>{
    assert.equal(options.method,'GET');assert.equal(url.searchParams.has('access_token'),false);
    const id=url.pathname.split('/').at(-1);
    return Response.json(id==='17840001'?{id}:{id:'18000001',owner:{id:'17840001'},permalink:'https://www.instagram.com/p/Fixture_123/',timestamp:'2026-09-06T11:59:00Z'});
  };
  const s=setup(t,{providers:{instagram_login:provider()},resolveAttempt:async(_scope,id)=>id==='attempt-1'?attempt:null});
  const {connection:c}=await connect(s);
  attempt={...scope,profileId:c.profileId,externalProfileId:c.externalProfileId,connectionId:c.connectionId,credentialRevision:c.credentialRevision,provider:c.provider,id:'attempt-1',contentRevisionId:'revision-1',mediaId:'18000001'};
  const adapter=createInstagramPublishing({resolveContext:s.service.resolvePublishingContext,transport,now:s.options.now,apiVersion:'v26.0'});
  const linked={...scope,profileId:c.profileId};
  const result=await adapter.reconcile(linked,'attempt-1');
  assert.equal(result.state,'published');assert.equal(result.receipt.externalProfileId,c.externalProfileId);
  await assert.rejects(()=>adapter.publish(linked,'attempt-1'),e=>e.code==='INSTAGRAM_WRITES_DISABLED');
  await rejects(()=>s.service.resolvePublishingContext({...linked,grants:{instagram_business_basic:{status:'granted'}}}),'SOCIAL_INVALID_INPUT');
  attempt={...attempt,brandId:'brand-foreign'};
  await rejects(()=>s.service.resolvePublishingContext(linked,'attempt-1'),'SOCIAL_ATTEMPT_MISMATCH');
  await rejects(()=>s.service.resolvePublishingContext({...linked,ownerId:'owner-b'},'attempt-1'),'SOCIAL_NOT_FOUND');
});

test('refresh replaces evidence from the trusted provider and discards a result after disconnect',async t=>{
  const p=provider(),inspect=p.inspect,s=setup(t,{providers:{instagram_login:p}});
  const {connection:c}=await connect(s);
  const cmd={brandId:scope.brandId,connectionId:c.connectionId,expectedRevision:1,requestId:'refresh-0001'};
  s.advance(60_001);
  assert.equal((await s.service.status(scope.ownerId,{brandId:scope.brandId})).connections[0].capabilities.operations.reconcile.status,'unknown');
  p.inspect=async()=>{const observation=await inspect();observation.grants.instagram_business_content_publish.status='declined';observation.capabilities.observedAt=at+60_001;observation.capabilities.validUntil=at+120_000;return observation;};
  const updated=await s.service.refresh(scope.ownerId,cmd);
  assert.equal(updated.revision,2);assert.equal(updated.credentialRevision,c.credentialRevision);
  assert.equal(updated.capabilities.operations.inspect.status,'unknown');assert.equal(updated.capabilities.operations.reconcile.status,'supported');
  assert.deepEqual(await s.service.refresh(scope.ownerId,cmd),updated);
  let enter,release;const entered=new Promise(r=>{enter=r;}),gate=new Promise(r=>{release=r;});
  p.inspect=async()=>{enter();await gate;return inspect();};
  const pending=s.service.refresh(scope.ownerId,{...cmd,expectedRevision:2,requestId:'refresh-0002'});await entered;
  await s.service.disconnect(scope.ownerId,{...cmd,expectedRevision:2,requestId:'disconnect-0002'});
  release();await rejects(()=>pending,'SOCIAL_CONTEXT_CHANGED');
  assert.equal((await s.service.status(scope.ownerId,{brandId:scope.brandId})).connections[0].status,'disconnected');
});

test('OAuth state binds the verified protocol revision and malformed exchange never reaches identity inspection',async t=>{
  const p=provider(),s=setup(t,{providers:{instagram_login:p}});
  const pending=await s.service.start(scope.ownerId,request);
  p.evidence={...p.evidence,id:'different-protocol'};
  await rejects(()=>s.service.complete({state:new URL(pending.url).searchParams.get('state'),browserNonce:nonce,code:'fixture-code'}),'SOCIAL_PROTOCOL_CHANGED');
  p.exchange=async()=>({expiresAt:at+300_000});
  p.inspect=async()=>{assert.fail('Invalid credential must not reach the identity provider');};
  const next=await s.service.start(scope.ownerId,{...request,requestId:'connect-0002'});
  const input={state:new URL(next.url).searchParams.get('state'),browserNonce:nonce,code:'fixture-code'};
  await rejects(()=>s.service.complete(input),'SOCIAL_IDENTITY_INVALID');
  await rejects(()=>s.service.complete(input),'SOCIAL_FLOW_INVALID');
  assert.deepEqual((await s.service.status(scope.ownerId,{brandId:scope.brandId})).connections,[]);
});

test('status never advertises a read after its grant expired and unknown evidence never enables writes',async t=>{
  const p=provider(),inspect=p.inspect;
  p.inspect=async()=>{const v=await inspect();v.grants.instagram_business_basic.expiresAt=at+5000;v.capabilities.operations.publish={status:'supported',evidenceId:'untrusted-write-claim'};return v;};
  const s=setup(t,{providers:{instagram_login:p}});await connect(s);s.advance(5001);
  const c=(await s.service.status(scope.ownerId,{brandId:scope.brandId})).connections[0];
  assert.equal(c.capabilities.operations.reconcile.status,'unknown');
  assert.equal(c.capabilities.operations.inspect.status,'unknown');
  assert.equal(c.capabilities.operations.publish.status,'unsupported');
  const adapter=createInstagramPublishing({resolveContext:s.service.resolvePublishingContext,transport:s.options.transport,now:s.options.now,apiVersion:'v26.0'});
  assert.equal((await adapter.capabilities({...scope,profileId:c.profileId})).operations.reconcile.status,'unknown');
});

test('two service instances cannot exchange the same callback and replacement or expired flows are rejected',async t=>{
  const s=setup(t,{providers:{instagram_login:provider()}}),other=createContentSocial(s.options);
  try{
    const started=await s.service.start(scope.ownerId,request),input={state:new URL(started.url).searchParams.get('state'),browserNonce:nonce,code:'fixture-code'};
    const settled=await Promise.allSettled([s.service.complete(input),other.complete(input)]);
    assert.deepEqual(settled.map(r=>r.status).sort(),['fulfilled','rejected']);
    assert.equal(settled.find(r=>r.status==='rejected').reason.code,'SOCIAL_FLOW_INVALID');
    assert.equal((await other.status(scope.ownerId,{brandId:scope.brandId})).connections.length,1);
    const old=await s.service.start(scope.ownerId,{...request,requestId:'connect-older'});
    const next=await other.start(scope.ownerId,{...request,requestId:'connect-newer'});
    await rejects(()=>s.service.complete({...input,state:new URL(old.url).searchParams.get('state')}),'SOCIAL_FLOW_INVALID');
    s.advance(600_001);
    await rejects(()=>other.complete({...input,state:new URL(next.url).searchParams.get('state')}),'SOCIAL_FLOW_INVALID');
  }finally{other.close();}
});

test('revoked authority and provider failure cannot persist a connection or expose credentials',async t=>{
  const p=provider(),s=setup(t,{providers:{instagram_login:p}});
  p.inspect=async()=>{s.revoke();return provider().inspect();};
  const started=await s.service.start(scope.ownerId,request);
  await rejects(()=>s.service.complete({state:new URL(started.url).searchParams.get('state'),browserNonce:nonce,code:'fixture-code'}),'SOCIAL_NOT_FOUND');
  const q=provider({exchange:async()=>{throw Error('secret '+token);}}),s2=setup(t,{providers:{instagram_login:q}});
  const flow=await s2.service.start(scope.ownerId,request),input={state:new URL(flow.url).searchParams.get('state'),browserNonce:nonce,code:'fixture-code'};
  const error=await s2.service.complete(input).catch(e=>e);
  assert.equal(error.code,'SOCIAL_PROVIDER_UNAVAILABLE');assert.equal(error.message.includes(token),false);assert.equal(error.stack.includes(token),false);assert.equal(error.cause,undefined);
  await rejects(()=>s2.service.complete(input),'SOCIAL_FLOW_INVALID');
  assert.deepEqual((await s2.service.status(scope.ownerId,{brandId:scope.brandId})).connections,[]);
});

test('unknown capability evidence remains unavailable and a reconnect cannot silently replace the external profile',async t=>{
  const p=provider(),inspect=p.inspect,s=setup(t,{providers:{instagram_login:p}});
  p.inspect=async()=>{const v=await inspect();v.capabilities=null;return v;};
  const {connection:c}=await connect(s);
  assert.equal(c.capabilities.operations.inspect.status,'unknown');assert.equal(c.capabilities.operations.publish.status,'unsupported');
  p.inspect=async()=>({...await inspect(),externalProfileId:'17849999'});
  const started=await s.service.start(scope.ownerId,{...request,requestId:'wrong-profile'});
  await rejects(()=>s.service.complete({state:new URL(started.url).searchParams.get('state'),browserNonce:nonce,code:'fixture-code'}),'SOCIAL_IDENTITY_CHANGED');
  assert.equal((await s.service.status(scope.ownerId,{brandId:scope.brandId})).connections[0].externalProfileId,'17840001');
  await rejects(()=>s.service.start(scope.ownerId,{...request,grants:{ads_management:true}}),'SOCIAL_INVALID_INPUT');
});

test('identity inspection transport cannot perform writes, redirects, or credential-bearing URLs',async t=>{
  for(const mode of ['POST','foreign-host','token-query']){
    let externalRequests=0;
    const p=provider(),s=setup(t,{providers:{instagram_login:p},transport:async()=>{externalRequests++;throw Error('request reached external boundary');}});
    p.inspect=async({transport})=>transport(mode==='foreign-host'?'https://example.com/me':mode==='token-query'?'https://graph.instagram.com/me?access_token='+token:'https://graph.instagram.com/17840001/media_publish',{method:mode==='POST'?'POST':'GET'});
    const started=await s.service.start(scope.ownerId,request);
    await rejects(()=>s.service.complete({state:new URL(started.url).searchParams.get('state'),browserNonce:nonce,code:'fixture-code'}),'SOCIAL_PROVIDER_UNAVAILABLE');
    assert.equal(externalRequests,0);
  }
});

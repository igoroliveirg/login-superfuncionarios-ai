import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createContent} from '../content.mjs';
import {createContentAssets} from '../content-assets.mjs';
import {createContentEditor} from '../content-editor.mjs';
import {createContentReview} from '../content-review.mjs';
import {createContentPublishing} from '../content-publishing.mjs';

async function fixture(t,{carousel=false}={}){
  const root=mkdtempSync(join(tmpdir(),'publishing-')),key=randomBytes(32).toString('hex'),owner='owner-a';let at=Date.parse('2026-10-01T12:00:00Z');
  const content=createContent({filename:join(root,'core.sqlite'),key,now:()=>at});
  const brand=content.save(owner,{kind:'brand',expectedRevision:0,requestId:'brand-001',payload:{name:'Fixture',context:{}}});
  const assets=createContentAssets({key,resolveBrand:(o,id)=>content.read(o,{kind:'brand',id}),decodeImage:async()=>({mime:'image/jpeg',width:1080,height:1080})});
  const source={origin:'Fixture',author:'Fixture',date:'2026-09-06',rights:'owned',evidence:'Fixture only'};
  const original=await assets.upload(owner,{brandId:brand.id,requestId:'original-001',filename:'original.jpg',bytes:Buffer.from('original'),source});
  const output=await assets.upload(owner,{brandId:brand.id,requestId:'output-001',filename:'output.jpg',bytes:Buffer.from('output'),source});
  const editor=createContentEditor({content,assets}),part={assetId:output.id,sourceAssetId:original.id,composition:{sourceId:original.id,format:'square',fit:'cover',background:'#ffffff',imageX:.5,imageY:.5,zoom:1,layers:[]}};
  const payload={format:carousel?'carousel':'image',caption:'Fixture caption',orderedParts:carousel?[part,part]:[part],sourceIds:[]};
  const revision=await editor.save(owner,{kind:'revision',brandId:brand.id,expectedRevision:0,requestId:'revision-001',payload});
  const binding={ownerId:owner,brandId:brand.id,profileId:'profile-a',externalProfileId:'123456',connectionId:'connection-a',credentialRevision:'1',provider:'instagram_login'};
  const limits={minParts:1,maxParts:1,mimeTypes:['image/jpeg'],minWidth:100,maxWidth:1080,minHeight:100,maxHeight:1350,minAspectRatio:.5,maxAspectRatio:2,maxBytes:5_000_000,maxCaptionLength:2200};
  const profile={...binding,status:'connected',accountType:'BUSINESS',expiresAt:at+30*864e5,grants:{instagram_business_basic:{status:'granted',expiresAt:at+30*864e5},instagram_business_content_publish:{status:'granted',expiresAt:at+30*864e5}},capabilities:{...binding,id:'cap-001',apiVersion:'v99.0',observedAt:at-1000,validUntil:at+30*864e5,operations:{publish:{status:'supported',evidenceId:'fixture-only'}},formats:{image:{status:'supported',evidenceId:'fixture-image',constraints:limits},carousel:{status:'supported',evidenceId:'fixture-carousel',constraints:{...limits,minParts:2,maxParts:3}}}}};
  const review=createContentReview({key,content,assets,resolveProfile:async()=>structuredClone(profile),now:()=>at});
  const approval=await review.approve(owner,{brandId:brand.id,revisionId:revision.id,profileId:'profile-a',expectedManifestHash:revision.manifestHash,requestId:'approve-001',confirmation:'APROVAR ESTA VERSAO'});
  const calls=[];let publishing;
  const adapter={prepare:async(scope,id,step)=>{calls.push(['prepare',step]);return {containerId:String(900+calls.length)};},inspect:async()=>({state:'ready_to_publish'}),publish:async()=>{calls.push(['publish']);return {mediaId:'888'};},reconcile:async(scope,id)=>{const attempt=await publishing.resolveAttempt(scope,id);return {state:'published',receipt:{...scope,attemptId:id,contentRevisionId:revision.id,externalProfileId:'123456',mediaId:attempt.mediaId,permalink:'https://www.instagram.com/p/FIXTURE/',publishedAt:new Date(at).toISOString(),verifiedAt:new Date(at).toISOString(),evidence:{provider:'instagram_login',apiVersion:'v99.0',capabilitiesId:'cap-001',ownerVerified:true,method:'GET'}}};}};
  const instances=[],options={filename:join(root,'publishing.sqlite'),key,content,review,adapter,assertMember:async()=>{},now:()=>at,leaseMs:1000,pollMs:100};
  const open=overrides=>{const p=createContentPublishing({...options,...overrides});instances.push(p);return p;};publishing=open();
  t.after(()=>{for(const p of instances)p.close();review.close();assets.close();content.close();rmSync(root,{recursive:true,force:true});});
  const input={brandId:brand.id,revisionId:revision.id,dueAtUtc:new Date(at).toISOString(),localDateTime:'2026-10-01T09:00:00',timeZone:'America/Sao_Paulo',offset:'-03:00',requestId:'plan-001'};
  const auth={...input,requestId:'authorize-001',approvalId:approval.id,profileId:'profile-a',manifestHash:revision.manifestHash,mode:'scheduled',maxLatenessSeconds:3600,confirmation:'AUTORIZAR PUBLICACAO'};
  return {owner,brand,content,assets,editor,review,profile,revision,approval,payload,publishing,adapter,calls,open,input,auth,advance:ms=>at+=ms};
}

test('editorial plans persist without authorizing effects and reject timezone/owner ambiguities',async t=>{
  const f=await fixture(t),s=await f.publishing.plan(f.owner,f.input);
  assert.equal(s.state,'planned');assert.equal(s.approvalId,null);
  assert.deepEqual(await f.publishing.plan(f.owner,f.input),s);
  assert.equal((await f.open().read(f.owner,{brandId:f.brand.id,scheduleId:s.id})).id,s.id);
  assert.deepEqual(await f.publishing.tick(),[]);assert.equal(f.calls.length,0);
  await assert.rejects(f.publishing.plan(f.owner,{...f.input,offset:'+00:00'}),e=>e.status===422||e.status===409);
  await assert.rejects(f.publishing.read('other',{brandId:f.brand.id,scheduleId:s.id}),e=>e.status===404);
  await assert.rejects(f.publishing.plan(f.owner,{...f.input,requestId:'dst-gap-001',dueAtUtc:'2026-03-08T07:30:00Z',localDateTime:'2026-03-08T02:30:00',timeZone:'America/New_York',offset:'-05:00'}),e=>e.status===422);
});

test('authorization binds an exact approval and CAS commands cannot duplicate or silently resume it',async t=>{
  const f=await fixture(t),p=f.publishing;
  await assert.rejects(p.authorize(f.owner,{...f.auth,confirmation:'yes'}),e=>e.status===400);
  await assert.rejects(p.authorize(f.owner,{...f.auth,manifestHash:'0'.repeat(64)}),e=>e.status===409);
  const s=await p.authorize(f.owner,f.auth);assert.equal(s.state,'queued');assert.equal(s.externalProfileId,'123456');assert.equal(f.calls.length,0);
  assert.deepEqual(await p.authorize(f.owner,f.auth),s);
  await assert.rejects(p.authorize(f.owner,{...f.auth,requestId:'duplicate-002'}),e=>e.code==='PUBLISH_DUPLICATE_INTENT');
  const command={brandId:f.brand.id,scheduleId:s.id,expectedRevision:s.revision,requestId:'pause-001'};
  const paused=await p.pause(f.owner,command);assert.equal(paused.state,'paused');
  await assert.rejects(p.cancel(f.owner,{...command,requestId:'stale-cancel'}),e=>e.status===409);
  const rescheduled=await p.reschedule(f.owner,{...f.auth,requestId:'reschedule-001',scheduleId:s.id,expectedRevision:paused.revision,confirmation:'REAGENDAR PUBLICACAO'});
  assert.equal(rescheduled.scheduleRevision,2);assert.equal(rescheduled.state,'queued');
  const cancelled=await p.cancel(f.owner,{brandId:f.brand.id,scheduleId:s.id,expectedRevision:rescheduled.revision,requestId:'cancel-001'});
  assert.equal(cancelled.state,'cancelled');assert.deepEqual(await p.tick(),[]);
  assert.equal((await p.list(f.owner,{brandId:f.brand.id,state:'cancelled'})).length,1);
});

test('authorized carousel survives restart and publishes ordered containers once with a verified receipt',async t=>{
  const f=await fixture(t,{carousel:true}),s=await f.publishing.authorize(f.owner,f.auth),worker=f.open();
  await worker.tick();const result=await worker.read(f.owner,{brandId:f.brand.id,scheduleId:s.id});
  assert.equal(result.state,'published');assert.equal(result.receipt.mediaId,'888');assert.equal(result.receipt.contentRevisionId,f.revision.id);
  assert.deepEqual(f.calls.filter(x=>x[0]==='prepare').map(x=>x[1].kind),['child','child','carousel']);
  assert.deepEqual(await f.publishing.tick(),[]);assert.equal(f.calls.filter(x=>x[0]==='publish').length,1);
});

test('uncertain writes are never retried after restart and missing receipts never become publication',async t=>{
  const f=await fixture(t),s=await f.publishing.authorize(f.owner,f.auth);
  f.adapter.publish=async()=>{f.calls.push(['publish']);throw Error('private provider payload');};
  await f.publishing.tick();assert.equal((await f.publishing.read(f.owner,{brandId:f.brand.id,scheduleId:s.id})).state,'uncertain');
  f.advance(200);await f.open().tick();
  const result=await f.publishing.read(f.owner,{brandId:f.brand.id,scheduleId:s.id});
  assert.equal(result.state,'uncertain');assert.equal(result.receipt,null);assert.equal(f.calls.filter(x=>x[0]==='publish').length,1);assert.doesNotMatch(JSON.stringify(result),/private provider/);
});

test('expired lease recovers observation and a stale worker cannot start another effect',async t=>{
  const f=await fixture(t),s=await f.publishing.authorize(f.owner,f.auth);let release,entered;const started=new Promise(r=>entered=r);
  f.adapter.prepare=async()=>{f.calls.push(['prepare']);entered();return new Promise(r=>release=r);};
  const first=f.publishing.tick();await started;assert.deepEqual(await f.open().tick(),[]);
  f.advance(1100);await f.open().tick();release({containerId:'123'});await first;
  const result=await f.publishing.read(f.owner,{brandId:f.brand.id,scheduleId:s.id});assert.equal(result.state,'uncertain');assert.equal(result.attempt.containerId,null);assert.equal(f.calls.length,1);
});

test('cancel committed before sending prevents publication; cancellation during send stays uncertain',async t=>{
  const f=await fixture(t),s=await f.publishing.authorize(f.owner,f.auth);
  f.adapter.inspect=async()=>{const current=await f.publishing.read(f.owner,{brandId:f.brand.id,scheduleId:s.id});await f.publishing.cancel(f.owner,{brandId:f.brand.id,scheduleId:s.id,expectedRevision:current.revision,requestId:'cancel-race'});return {state:'ready_to_publish'};};
  await f.publishing.tick();assert.equal((await f.publishing.read(f.owner,{brandId:f.brand.id,scheduleId:s.id})).state,'cancelled');assert.equal(f.calls.filter(x=>x[0]==='publish').length,0);
  const g=await fixture(t),next=await g.publishing.authorize(g.owner,g.auth);
  g.adapter.publish=async()=>{const current=await g.publishing.read(g.owner,{brandId:g.brand.id,scheduleId:next.id});await g.publishing.cancel(g.owner,{brandId:g.brand.id,scheduleId:next.id,expectedRevision:current.revision,requestId:'cancel-sending'});return {mediaId:'888'};};
  await g.publishing.tick();const cancelled=await g.publishing.read(g.owner,{brandId:g.brand.id,scheduleId:next.id});assert.equal(cancelled.state,'uncertain');assert.equal(cancelled.stopRequested,'cancelled');assert.equal(cancelled.receipt,null);
});

test('editing, revocation, disconnect and excessive lateness block automatic publication',async t=>{
  for(const action of ['edit','revoke','disconnect','late']){
    const f=await fixture(t),s=await f.publishing.authorize(f.owner,f.auth);
    if(action==='edit')await f.editor.save(f.owner,{kind:'revision',brandId:f.brand.id,contentId:f.revision.contentId,expectedRevision:1,requestId:'edit-001',payload:{...f.payload,caption:'Changed'}});
    if(action==='revoke')await f.review.revoke(f.owner,{brandId:f.brand.id,approvalId:f.approval.id,requestId:'revoke-001'});
    if(action==='disconnect')f.publishing.invalidateBrand(f.owner,f.brand.id);
    if(action==='late')f.advance(3_601_000);
    await f.publishing.tick();const result=await f.publishing.read(f.owner,{brandId:f.brand.id,scheduleId:s.id});assert.equal(result.state,'blocked',action);assert.equal(f.calls.length,0,action);
  }
});

test('verified media receipts retain their original revision and are not invalidated by later edits',async t=>{
  const f=await fixture(t),s=await f.publishing.authorize(f.owner,f.auth);await f.publishing.tick();
  f.publishing.invalidateBrand(f.owner,f.brand.id);const result=await f.publishing.read(f.owner,{brandId:f.brand.id,scheduleId:s.id});assert.equal(result.state,'published');assert.equal(result.receipt.contentRevisionId,f.revision.id);
  await assert.rejects(f.publishing.cancel(f.owner,{brandId:f.brand.id,scheduleId:s.id,expectedRevision:result.revision,requestId:'cancel-published'}),e=>e.status===409);
});

test('only proven no-effect failures retry with a finite budget and explicit reauthorization recovers a preflight block',async t=>{
  const f=await fixture(t),s=await f.publishing.authorize(f.owner,f.auth);let requests=0;
  f.adapter.prepare=async()=>{requests++;throw Object.assign(Error('Temporarily unavailable'),{code:'FIXTURE_UNAVAILABLE',noEffect:true,retryable:true});};
  for(let n=0;n<5;n++){await f.publishing.tick();f.advance(20_000);}
  const blocked=await f.publishing.read(f.owner,{brandId:f.brand.id,scheduleId:s.id});assert.equal(blocked.state,'blocked');assert.equal(requests,3);
  const renewed=await f.publishing.reschedule(f.owner,{...f.auth,requestId:'retry-authorized',scheduleId:s.id,expectedRevision:blocked.revision,confirmation:'REAGENDAR PUBLICACAO'});assert.equal(renewed.state,'queued');assert.equal(renewed.attempt,null);
});

test('missing permalink stays verifying and manual reconciliation never republishes',async t=>{
  const f=await fixture(t),s=await f.publishing.authorize(f.owner,f.auth),reconcile=f.adapter.reconcile;
  f.adapter.reconcile=async(...args)=>{const r=await reconcile(...args);delete r.receipt.permalink;return r;};await f.publishing.tick();
  let result=await f.publishing.read(f.owner,{brandId:f.brand.id,scheduleId:s.id});assert.equal(result.state,'verifying');assert.equal(result.receipt,null);
  for(let n=0;n<5;n++){f.advance(200);await f.publishing.tick();}result=await f.publishing.read(f.owner,{brandId:f.brand.id,scheduleId:s.id});assert.equal(result.nextCheckAt,null);
  f.adapter.reconcile=reconcile;await f.publishing.reconcile(f.owner,{brandId:f.brand.id,scheduleId:s.id,requestId:'reconcile-001'});await f.publishing.tick();assert.equal((await f.publishing.read(f.owner,{brandId:f.brand.id,scheduleId:s.id})).state,'published');assert.equal(f.calls.filter(x=>x[0]==='publish').length,1);
});

test('ambiguous local time requires an explicit matching offset and preserves the selected instant',async t=>{
  const f=await fixture(t);
  const early=await f.publishing.plan(f.owner,{...f.input,requestId:'dst-early',dueAtUtc:'2026-11-01T05:30:00Z',localDateTime:'2026-11-01T01:30:00',timeZone:'America/New_York',offset:'-04:00'}),late=await f.publishing.plan(f.owner,{...f.input,requestId:'dst-later',dueAtUtc:'2026-11-01T06:30:00Z',localDateTime:'2026-11-01T01:30:00',timeZone:'America/New_York',offset:'-05:00'});
  assert.equal(Date.parse(late.dueAtUtc)-Date.parse(early.dueAtUtc),3600_000);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createContent} from '../content.mjs';
import {createContentAssets} from '../content-assets.mjs';
import {createContentEditor} from '../content-editor.mjs';
import {createContentReview} from '../content-review.mjs';
import {createContentSocial} from '../content-social.mjs';
import {createContentSources} from '../content-sources.mjs';

async function fixture(t){
  const root=mkdtempSync(join(tmpdir(),'content-review-')),key=randomBytes(32).toString('hex'),owner='owner-a';
  let at=1_800_000_000_000;
  const content=createContent({filename:join(root,'core.sqlite'),key,now:()=>at});
  const brand=content.save(owner,{kind:'brand',expectedRevision:0,requestId:'brand-review-01',payload:{name:'Review test',context:{}}});
  const assets=createContentAssets({filename:join(root,'assets.sqlite'),key,now:()=>at,resolveBrand:(o,b)=>content.read(o,{kind:'brand',id:b}),decodeImage:async()=>({mime:'image/png',width:1080,height:1080})});
  const upload=(requestId,bytes,rights='owned')=>assets.upload(owner,{brandId:brand.id,requestId,bytes:Buffer.from(bytes),filename:'image.png',source:{origin:'Original privado',author:'Autor',date:'2026-09-06',evidence:'Declaração de propriedade',rights}});
  const original=await upload('original-001','original'),exported=await upload('exported-001','exported');
  const composition={sourceId:original.id,format:'square',fit:'contain',background:'#ffffff',imageX:.5,imageY:.5,zoom:1,layers:[]};
  const editor=createContentEditor({content,assets});
  const payload={format:'image',caption:'Legenda de teste',sourceIds:[],orderedParts:[{assetId:exported.id,sourceAssetId:original.id,composition}]};
  const revision=await editor.save(owner,{kind:'revision',brandId:brand.id,expectedRevision:0,requestId:'revision-001',payload});
  const binding={ownerId:owner,brandId:brand.id,profileId:'profile-a',externalProfileId:'123456',connectionId:'connection-a',credentialRevision:'1',provider:'instagram_login'};
  const constraints={minParts:1,maxParts:1,mimeTypes:['image/png'],minWidth:320,maxWidth:1080,minHeight:320,maxHeight:1920,minAspectRatio:.5,maxAspectRatio:2,maxBytes:5_000_000,maxCaptionLength:2200};
  const profile={...binding,status:'connected',accountType:'BUSINESS',expiresAt:at+100_000,token:'NEVER_RETURN_THIS_TOKEN',grants:{instagram_business_basic:{status:'granted',expiresAt:at+100_000},instagram_business_content_publish:{status:'granted',expiresAt:at+100_000}},capabilities:{...binding,id:'capability-001',apiVersion:'v99.0',observedAt:at-1000,validUntil:at+50_000,operations:{publish:{status:'supported',evidenceId:'fixture-only'}},formats:{image:{status:'supported',evidenceId:'fixture-image',constraints},carousel:{status:'supported',evidenceId:'fixture-carousel',constraints:{...constraints,minParts:2,maxParts:3}}}}};
  const instances=[];
  const options={filename:join(root,'review.sqlite'),key,content,assets,resolveProfile:async()=>structuredClone(profile),now:()=>at};
  const open=overrides=>{const review=createContentReview({...options,...overrides});instances.push(review);return review;};
  const review=open();
  t.after(()=>{for(const instance of instances)instance.close();assets.close();content.close();rmSync(root,{recursive:true,force:true});});
  const query={brandId:brand.id,revisionId:revision.id,profileId:profile.profileId};
  const approveInput={...query,expectedManifestHash:revision.manifestHash,requestId:'approve-001',confirmation:'APROVAR ESTA VERSAO'};
  return {owner,brand,assets,content,editor,revision,profile,original,exported,payload,query,approveInput,review,open,upload,advance:ms=>at+=ms};
}

test('validate checks the real current revision but never approves or changes editorial state',async t=>{
  const f=await fixture(t),before=f.content.read(f.owner,{kind:'item',brandId:f.brand.id,id:f.revision.contentId});
  const result=await f.review.validate(f.owner,f.query);
  assert.equal(result.valid,true);assert.equal(result.manifestHash,f.revision.manifestHash);assert.equal(result.approvalId,undefined);
  assert.deepEqual(f.content.read(f.owner,{kind:'item',brandId:f.brand.id,id:f.revision.contentId}),before);
  assert.equal(JSON.stringify(result).includes('NEVER_RETURN_THIS_TOKEN'),false);
  await assert.rejects(f.review.validate('other',f.query),e=>e.status===404);
  await f.editor.save(f.owner,{kind:'revision',brandId:f.brand.id,contentId:f.revision.contentId,expectedRevision:1,requestId:'revision-002',payload:{...f.payload,caption:'Texto novo'}});
  const stale=await f.review.validate(f.owner,f.query);assert.equal(stale.valid,false);assert.ok(stale.issues.some(i=>i.code==='REVIEW_REVISION_STALE'));
});

test('approval pins source revision and provenance, blocking confidentiality and later source edits',async t=>{
  const f=await fixture(t),sources=createContentSources({key:randomBytes(32).toString('hex'),content:f.content});t.after(()=>sources.close());
  const source={kind:'text',name:'Evidence',text:'Authorized factual source',confidential:false,publicable:true,provenance:{author:'Owner',date:'2026-09-06',rights:'owned',evidence:'Owner statement'}};
  const saved=await sources.save(f.owner,{brandId:f.brand.id,expectedRevision:0,requestId:'source-create',source}),revision=await f.editor.save(f.owner,{kind:'revision',brandId:f.brand.id,contentId:f.revision.contentId,expectedRevision:1,requestId:'source-revision',payload:{...f.payload,sourceIds:[saved.id]}}),query={...f.query,revisionId:revision.id};
  const unresolved=await f.review.validate(f.owner,query);assert.equal(unresolved.valid,false);assert.equal(unresolved.issues[0].code,'REVIEW_SOURCE_UNAVAILABLE');
  const review=f.open({resolveSources:(owner,{brandId,sourceIds})=>Promise.all(sourceIds.map(id=>sources.read(owner,{brandId,id})))}),approval=await review.approve(f.owner,{...query,expectedManifestHash:revision.manifestHash,requestId:'approve-source',confirmation:'APROVAR ESTA VERSAO'});
  assert.equal(approval.sources[0].revision,1);assert.equal(approval.sources[0].id,saved.id);assert.equal(approval.sources[0].text,undefined);
  await sources.revise(f.owner,{brandId:f.brand.id,id:saved.id,expectedRevision:1,requestId:'source-revise',source:{...source,text:'Updated assertion'}});
  await assert.rejects(review.resolveApproval(f.owner,{...query,approvalId:approval.id,manifestHash:revision.manifestHash}),e=>e.code==='REVIEW_SOURCE_CHANGED');
  await sources.revise(f.owner,{brandId:f.brand.id,id:saved.id,expectedRevision:2,requestId:'source-private',source:{...source,confidential:true,publicable:false}});
  const privateCheck=await review.validate(f.owner,query);assert.equal(privateCheck.valid,false);assert.equal(privateCheck.issues[0].code,'REVIEW_SOURCE_RIGHTS_REQUIRED');
});

test('revocation invalidates exactly after a validated new command, never on invalid payload or replay',async t=>{
  const f=await fixture(t),events=[],review=f.open({onInvalidate:(owner,scope)=>events.push({owner,...scope})}),approval=await review.approve(f.owner,f.approveInput);
  await assert.rejects(review.revoke(f.owner,{brandId:f.brand.id,approvalId:approval.id}),e=>e.status===400);assert.equal(events.length,0);
  const input={brandId:f.brand.id,approvalId:approval.id,requestId:'revoke-command'};await review.revoke(f.owner,input);await review.revoke(f.owner,input);
  assert.deepEqual(events,[{owner:f.owner,brandId:f.brand.id,approvalId:approval.id,contentId:f.revision.contentId}]);
});

test('explicit approval persists the exact manifest, is idempotent and remains historical after editing',async t=>{
  const f=await fixture(t);
  await assert.rejects(f.review.approve(f.owner,{...f.approveInput,confirmation:'yes'}),e=>e.status===400);
  await assert.rejects(f.review.approve(f.owner,{...f.approveInput,expectedManifestHash:'0'.repeat(64)}),e=>e.status===409);
  const approval=await f.review.approve(f.owner,f.approveInput);
  assert.equal(approval.contentRevisionId,f.revision.id);assert.equal(approval.manifestHash,f.revision.manifestHash);assert.equal(approval.approvedBy,f.owner);
  assert.deepEqual(await f.review.approve(f.owner,f.approveInput),approval);
  await assert.rejects(f.review.approve(f.owner,{...f.approveInput,profileId:'profile-b'}),e=>e.code==='REVIEW_REQUEST_CONFLICT');
  const reopened=f.open();
  assert.deepEqual(await reopened.read(f.owner,{brandId:f.brand.id,approvalId:approval.id}),{approval,revocation:null});
  const scope={brandId:f.brand.id,approvalId:approval.id,revisionId:f.revision.id,profileId:f.profile.profileId,manifestHash:f.revision.manifestHash};
  assert.equal((await reopened.resolveApproval(f.owner,scope)).id,approval.id);
  await f.editor.save(f.owner,{kind:'revision',brandId:f.brand.id,contentId:f.revision.contentId,expectedRevision:1,requestId:'revision-002',payload:{...f.payload,caption:'Outra legenda'}});
  await assert.rejects(reopened.resolveApproval(f.owner,scope),e=>e.code==='REVIEW_REVISION_STALE');
  assert.deepEqual(await reopened.read(f.owner,{brandId:f.brand.id,approvalId:approval.id}),{approval,revocation:null});
  await assert.rejects(reopened.read('other',{brandId:f.brand.id,approvalId:approval.id}),e=>e.status===404);
});

test('change requests stay attached to the exact revision and anchor without approving it',async t=>{
  const f=await fixture(t),input={brandId:f.brand.id,revisionId:f.revision.id,anchor:{kind:'part',partIndex:0},note:'Trocar a abertura por uma promessa mais específica.',requestId:'change-001',confirmation:'PEDIR ALTERACAO'};
  const change=await f.review.requestChanges(f.owner,input);
  assert.equal(change.contentId,f.revision.contentId);assert.equal(change.revisionId,f.revision.id);assert.deepEqual(change.anchor,{kind:'part',partIndex:0});assert.equal(change.approvalId,undefined);
  assert.deepEqual(await f.review.requestChanges(f.owner,input),change);
  assert.deepEqual(await f.review.listChanges(f.owner,{brandId:f.brand.id,contentId:f.revision.contentId}),[change]);
  assert.deepEqual(await f.review.listChanges(f.owner,{brandId:f.brand.id,contentId:f.revision.contentId,revisionId:f.revision.id}),[change]);
  await assert.rejects(f.review.requestChanges(f.owner,{...input,requestId:'change-bad-anchor',anchor:{kind:'part',partIndex:1}}),error=>error.code==='REVIEW_INVALID_INPUT');
  await assert.rejects(f.review.requestChanges(f.owner,{...input,requestId:'change-empty',note:' '}),error=>error.code==='REVIEW_INVALID_INPUT');
  await assert.rejects(f.review.listChanges('other',{brandId:f.brand.id,contentId:f.revision.contentId}),error=>error.status===404);
  await f.editor.save(f.owner,{kind:'revision',brandId:f.brand.id,contentId:f.revision.contentId,expectedRevision:1,requestId:'revision-after-change',payload:{...f.payload,caption:'Legenda ajustada'}});
  assert.deepEqual(await f.review.requestChanges(f.owner,input),change);
  await assert.rejects(f.review.requestChanges(f.owner,{...input,requestId:'change-stale'}),error=>error.code==='REVIEW_REVISION_STALE');
});

test('review manifest includes workflow, channel and variant linkage from the immutable revision',async t=>{
  const f=await fixture(t),revision=await f.editor.save(f.owner,{kind:'revision',brandId:f.brand.id,contentId:f.revision.contentId,expectedRevision:1,requestId:'revision-workflow-review',payload:{...f.payload,workflow:{assignee:'Marina',dueAt:'2026-09-10T14:00',blocker:''},channel:'instagram',variantOf:{contentId:f.revision.contentId,revisionId:f.revision.id}}});
  const result=await f.review.validate(f.owner,{...f.query,revisionId:revision.id});
  assert.equal(result.valid,true);assert.equal(result.manifestHash,revision.manifestHash);
});

test('only fresh server evidence and explicit format constraints permit approval; binding rotation invalidates use',async t=>{
  const f=await fixture(t),baseline=structuredClone(f.profile);
  const mutations=[p=>p.status='disconnected',p=>p.expiresAt=0,p=>p.accountType='PERSONAL',p=>p.capabilities.id=null,p=>p.capabilities.ownerId='other',p=>p.capabilities.operations.publish.status='unsupported',p=>p.capabilities.operations.publish.status='unknown',p=>p.capabilities.validUntil=0,p=>p.capabilities.formats.image.constraints.maxParts=undefined,p=>p.capabilities.formats.image.constraints.maxWidth=1000,p=>p.capabilities.formats.image.constraints.mimeTypes=['image/jpeg'],p=>p.capabilities.formats.image.constraints.maxBytes=1,p=>p.capabilities.formats.image.constraints.maxCaptionLength=1,p=>p.grants.instagram_business_basic.status='revoked',p=>p.grants.instagram_business_content_publish.expiresAt=0];
  for(const change of mutations){Object.assign(f.profile,structuredClone(baseline));change(f.profile);const result=await f.review.validate(f.owner,f.query);assert.equal(result.valid,false);await assert.rejects(f.review.approve(f.owner,f.approveInput),e=>e.status===422);}
  Object.assign(f.profile,structuredClone(baseline));
  const approved=await f.review.approve(f.owner,f.approveInput);
  assert.equal(approved.connectionId,'connection-a');assert.equal(approved.externalProfileId,'123456');assert.equal(approved.capabilitiesId,'capability-001');
  assert.equal(JSON.stringify(approved).includes('NEVER_RETURN_THIS_TOKEN'),false);
  const scope={brandId:f.brand.id,approvalId:approved.id,revisionId:f.revision.id,profileId:'profile-a',manifestHash:f.revision.manifestHash};
  for(const key of ['connectionId','credentialRevision','externalProfileId']){
    Object.assign(f.profile,structuredClone(baseline));f.profile[key]=key==='externalProfileId'?'7777':'changed';f.profile.capabilities[key]=f.profile[key];
    await assert.rejects(f.review.resolveApproval(f.owner,scope),e=>e.code==='REVIEW_DESTINATION_CHANGED');
  }
  Object.assign(f.profile,structuredClone(baseline));f.profile.capabilities.id='capability-002';
  await assert.rejects(f.review.resolveApproval(f.owner,scope),e=>e.code==='REVIEW_DESTINATION_CHANGED');
  await assert.rejects(f.review.validate(f.owner,{...f.query,capabilities:baseline.capabilities}),e=>e.status===400);
});

test('review verifies original/export bytes, decoder metadata, composition and declared rights instead of client flags',async t=>{
  const f=await fixture(t),unknown=await f.upload('unknown-001','unlicensed','unknown');
  const malformed=[p=>p.sha256='0'.repeat(64),p=>p.sourceSha256='0'.repeat(64),p=>p.width=900,p=>p.sourceAssetId=p.assetId,p=>p.composition.sourceId='another-source',p=>p.sourceAssetId=undefined,p=>{p.sourceAssetId=unknown.id;p.sourceSha256=unknown.sha256;p.composition.sourceId=unknown.id;p.publicable=true;}];
  for(const [i,change] of malformed.entries()){
    const part=structuredClone(f.revision.orderedParts[0]);change(part);
    const revision=f.content.save(f.owner,{kind:'revision',brandId:f.brand.id,expectedRevision:0,requestId:`malformed-${i}`,payload:{format:'image',caption:'Teste',sourceIds:[],orderedParts:[part]}});
    const query={...f.query,revisionId:revision.id},result=await f.review.validate(f.owner,query);
    assert.equal(result.valid,false);assert.ok(result.issues[0].code.startsWith('REVIEW_ASSET')||result.issues[0].code==='REVIEW_RIGHTS_REQUIRED');
    await assert.rejects(f.review.approve(f.owner,{...f.approveInput,...query,expectedManifestHash:revision.manifestHash,requestId:`invalid-${i}`}),e=>e.status===422);
  }
  const approval=await f.review.approve(f.owner,f.approveInput);
  assert.equal(approval.assets[0].sourceAssetId,f.original.id);assert.equal(approval.assets[0].sha256,f.exported.sha256);
  assert.equal(typeof approval.assets[0].rightsHash,'string');
  // External private-asset seam simulates a future rights registry revoking a
  // grant. The fixture still reads and decrypts actual asset bytes from SQLite.
  const revoked=f.open({assets:{file:async(owner,input)=>{const result=await f.assets.file(owner,input);if(result.asset.id===f.original.id)result.asset.publicable=false;return result;}}});
  const scope={brandId:f.brand.id,approvalId:approval.id,revisionId:f.revision.id,profileId:f.profile.profileId,manifestHash:f.revision.manifestHash};
  await assert.rejects(revoked.resolveApproval(f.owner,scope),e=>e.code==='REVIEW_RIGHTS_REQUIRED');
  const corrupt=f.open({assets:{file:async(owner,input)=>{const result=await f.assets.file(owner,input);result.bytes=Buffer.from('corrupt');return result;}}});
  assert.equal((await corrupt.validate(f.owner,f.query)).valid,false);
  assert.deepEqual((await f.review.read(f.owner,{brandId:f.brand.id,approvalId:approval.id})).approval,approval);
});

test('revocation is a separate durable event and wins over an in-flight operational resolution',async t=>{
  const f=await fixture(t),approval=await f.review.approve(f.owner,f.approveInput);
  const scope={brandId:f.brand.id,approvalId:approval.id,revisionId:f.revision.id,profileId:'profile-a',manifestHash:f.revision.manifestHash};
  let release,entered;const gate=new Promise(r=>release=r),started=new Promise(r=>entered=r);
  const delayed=f.open({resolveProfile:async()=>{entered();await gate;return structuredClone(f.profile);}});
  const pending=delayed.resolveApproval(f.owner,scope);await started;
  const command={brandId:f.brand.id,approvalId:approval.id,requestId:'revoke-001'};
  const revocation=await f.review.revoke(f.owner,command);release();
  await assert.rejects(pending,e=>e.code==='REVIEW_APPROVAL_REVOKED');
  assert.equal(revocation.approvalId,approval.id);assert.equal(revocation.revokedBy,f.owner);
  assert.deepEqual(await f.review.revoke(f.owner,command),revocation);
  assert.deepEqual(await f.review.revoke(f.owner,{...command,requestId:'revoke-002'}),revocation);
  const reopened=f.open();assert.deepEqual(await reopened.read(f.owner,{brandId:f.brand.id,approvalId:approval.id}),{approval,revocation});
  await assert.rejects(reopened.resolveApproval(f.owner,scope),e=>e.code==='REVIEW_APPROVAL_REVOKED');
  await assert.rejects(f.review.revoke(f.owner,{...command,approvalId:'another'}),e=>e.code==='REVIEW_REQUEST_CONFLICT');
  assert.deepEqual(await f.review.approve(f.owner,f.approveInput),approval);
  assert.equal(f.content.read(f.owner,{kind:'item',brandId:f.brand.id,id:f.revision.contentId}).item.stage,'producing');
});

test('profile rotation and content edits during asynchronous checks discard the stale observation',async t=>{
  const f=await fixture(t);
  let first=true;
  const rotating=f.open({resolveProfile:async()=>{
    const observation=structuredClone(f.profile);
    if(first){first=false;f.profile.connectionId='connection-b';f.profile.capabilities.connectionId='connection-b';}
    return observation;
  }});
  await assert.rejects(rotating.approve(f.owner,f.approveInput),e=>e.code==='REVIEW_CONTEXT_CHANGED');
  let release,entered;const gate=new Promise(r=>release=r),started=new Promise(r=>entered=r);
  const delayed=f.open({resolveProfile:async()=>{entered();await gate;return structuredClone(f.profile);}});
  const pending=delayed.validate(f.owner,f.query);await started;
  await f.editor.save(f.owner,{kind:'revision',brandId:f.brand.id,contentId:f.revision.contentId,expectedRevision:1,requestId:'revision-002',payload:{...f.payload,caption:'Mudou durante leitura'}});release();
  const result=await pending;assert.equal(result.valid,false);assert.equal(result.issues[0].code,'REVIEW_REVISION_STALE');
});

test('carousel count uses the verified destination bound, preserves order and rejects non-V1 formats',async t=>{
  const f=await fixture(t),second=await f.upload('exported-002','second'),third=await f.upload('exported-003','third');
  const parts=[f.exported,second,third].map(a=>({assetId:a.id,sourceAssetId:f.original.id,composition:f.payload.orderedParts[0].composition}));
  const save=(orderedParts,requestId)=>f.editor.save(f.owner,{kind:'revision',brandId:f.brand.id,expectedRevision:0,requestId,payload:{...f.payload,format:'carousel',orderedParts}});
  const revision=await save(parts,'carousel-001');
  const query={...f.query,revisionId:revision.id};
  const approval=await f.review.approve(f.owner,{...f.approveInput,...query,expectedManifestHash:revision.manifestHash,requestId:'carousel-approve'});
  assert.deepEqual(approval.assets.map(a=>a.assetId),[f.exported.id,second.id,third.id]);
  const tooMany=await save([...parts,parts[0]],'carousel-002');
  const blocked=await f.review.validate(f.owner,{...query,revisionId:tooMany.id});assert.equal(blocked.valid,false);assert.equal(blocked.issues[0].code,'REVIEW_FORMAT_LIMIT');
  const localTwenty=await save(Array.from({length:20},(_,i)=>parts[i%3]),'carousel-020');
  assert.equal((await f.review.validate(f.owner,{...query,revisionId:localTwenty.id})).valid,false);
  for(const format of ['reel','story']){
    const outside=f.content.save(f.owner,{kind:'revision',brandId:f.brand.id,expectedRevision:0,requestId:`outside-${format}`,payload:{...f.payload,format,orderedParts:f.revision.orderedParts}});
    assert.equal((await f.review.validate(f.owner,{...query,revisionId:outside.id})).valid,false);
  }
});

test('operational resolution rejects malformed client selectors with stable input errors',async t=>{
  const f=await fixture(t);
  for(const approvalId of [undefined,{},[],15])await assert.rejects(f.review.resolveApproval(f.owner,{brandId:f.brand.id,approvalId,revisionId:f.revision.id,profileId:'profile-a',manifestHash:f.revision.manifestHash}),e=>e.code==='REVIEW_INVALID_INPUT');
});

test('two SQLite instances preserve one approval per request and wrong keys cannot read the history',async t=>{
  const f=await fixture(t),second=f.open();
  const [a,b]=await Promise.all([f.review.approve(f.owner,f.approveInput),second.approve(f.owner,f.approveInput)]);
  assert.deepEqual(a,b);
  const wrongKey=f.open({key:randomBytes(32).toString('hex')});
  await assert.rejects(wrongKey.read(f.owner,{brandId:f.brand.id,approvalId:a.id}),e=>e.code==='REVIEW_STORAGE_UNAVAILABLE');
  assert.equal((await second.read(f.owner,{brandId:f.brand.id,approvalId:a.id})).approval.id,a.id);
});

test('expiry and changed rights invalidate operational use without rewriting historical approval',async t=>{
  const f=await fixture(t),a=await f.review.approve(f.owner,f.approveInput);
  const scope={brandId:f.brand.id,approvalId:a.id,revisionId:f.revision.id,profileId:'profile-a',manifestHash:f.revision.manifestHash};
  const changed=f.open({assets:{file:async(owner,input)=>{const file=await f.assets.file(owner,input);file.asset.source.evidence='Novo contrato de uso';return file;}}});
  await assert.rejects(changed.resolveApproval(f.owner,scope),e=>e.code==='REVIEW_ASSET_CHANGED');
  const expiredRights=f.open({assets:{file:async(owner,input)=>{const file=await f.assets.file(owner,input);file.asset.source.validUntil=0;return file;}}});
  await assert.rejects(expiredRights.resolveApproval(f.owner,scope),e=>e.code==='REVIEW_RIGHTS_REQUIRED');
  f.advance(50_001);
  await assert.rejects(f.review.resolveApproval(f.owner,scope),e=>e.code==='REVIEW_CAPABILITY_UNVERIFIED');
  assert.deepEqual((await f.review.read(f.owner,{brandId:f.brand.id,approvalId:a.id})).approval,a);
});

test('the real social resolver remains gated and provider exceptions cannot expose a credential',async t=>{
  const f=await fixture(t);let requests=0;
  const social=createContentSocial({key:randomBytes(32).toString('hex'),resolveBrand:(owner,brandId)=>{const b=f.content.read(owner,{kind:'brand',id:brandId});return {ownerId:b.ownerId,brandId:b.id};},transport:async()=>{requests++;throw new Error('not authorized');}});
  t.after(()=>social.close());
  const gated=f.open({resolveProfile:(owner,input)=>social.resolvePublishingContext({ownerId:owner,...input})});
  await assert.rejects(gated.approve(f.owner,f.approveInput),e=>e.code==='REVIEW_PROFILE_UNAVAILABLE');
  assert.equal(requests,0);
  const failing=f.open({resolveProfile:async()=>{throw new Error('Bearer NEVER_RETURN_THIS_TOKEN');}});
  await assert.rejects(failing.validate(f.owner,f.query),e=>e.code==='REVIEW_PROFILE_UNAVAILABLE'&&!e.message.includes('NEVER_RETURN_THIS_TOKEN')&&e.cause===undefined);
});

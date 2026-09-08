import {randomBytes} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createContent} from '../../content.mjs';
import {createContentAssets} from '../../content-assets.mjs';
import {createContentEditor} from '../../content-editor.mjs';
import {createContentReview} from '../../content-review.mjs';
import {createContentPublishing} from '../../content-publishing.mjs';
import {createContentInstagramProvider} from '../../content-instagram-provider.mjs';
import {createContentSocial} from '../../content-social.mjs';
import {createContentDelivery} from '../../content-delivery.mjs';
import {decodeContentImage} from '../../content-image.mjs';
import sharp from 'sharp';

// Real stores/editor/review/worker/provider; only image decoding, time and HTTP
// are deterministic substitutes at external boundaries. No public posts.
export async function publishedFixture(t){
  const root=mkdtempSync(join(tmpdir(),'content-results-')),key=randomBytes(32).toString('hex'),owner='owner';let at=Date.parse('2026-10-01T12:00:00Z');
  const content=createContent({filename:join(root,'core.sqlite'),key,now:()=>at}),brand=content.save(owner,{kind:'brand',expectedRevision:0,requestId:'brand-create',payload:{name:'Fixture',context:{}}});
  const assets=createContentAssets({key,resolveBrand:(o,id)=>content.read(o,{kind:'brand',id}),decodeImage:decodeContentImage}),source={origin:'Fixture',author:'Fixture',date:'2026-09-06',rights:'owned',evidence:'Fixture only'},jpeg=async color=>sharp({create:{width:1080,height:1080,channels:3,background:color}}).jpeg().toBuffer();
  const original=await assets.upload(owner,{brandId:brand.id,requestId:'original-001',filename:'o.jpg',bytes:await jpeg('#ffffff'),source}),output=await assets.upload(owner,{brandId:brand.id,requestId:'output-001',filename:'o.jpg',bytes:await jpeg('#eeeeee'),source}),editor=createContentEditor({content,assets});
  const binding={ownerId:owner,brandId:brand.id,profileId:'profile',externalProfileId:'123',connectionId:'connection',credentialRevision:'1',provider:'instagram_login'},limits={minParts:1,maxParts:1,mimeTypes:['image/jpeg'],minWidth:1,maxWidth:1080,minHeight:1,maxHeight:1350,minAspectRatio:.5,maxAspectRatio:2,maxBytes:5e6,maxCaptionLength:2200};
  const context={...binding,token:'TEST_ONLY',accountType:'BUSINESS',status:'connected',expiresAt:at+30*864e5,grants:Object.fromEntries(['instagram_business_basic','instagram_business_content_publish'].map(g=>[g,{status:'granted',expiresAt:at+30*864e5}])),capabilities:{...binding,id:'cap',apiVersion:'v99.0',observedAt:at-1,validUntil:at+30*864e5,operations:Object.fromEntries(['prepare','publish','inspect','reconcile'].map(op=>[op,{status:'supported',evidenceId:'test-only'}])),formats:{image:{status:'supported',evidenceId:'test-only',constraints:limits}}}};
  context.capabilities.formats.carousel={status:'supported',evidenceId:'test-only',constraints:{...limits,minParts:2,maxParts:3}};
  let publishing,remote=1000;const timestamps=new Map(),calls=[];
  const social=createContentSocial({key,allowPublishing:true,now:()=>at,resolveBrand:async(o,id)=>{const b=content.read(o,{kind:'brand',id});return {ownerId:b.ownerId,brandId:b.id};},resolveAttempt:(scope,id)=>publishing.resolveAttempt(scope,id),transport:async()=>{throw Error('No live OAuth');},providers:{instagram_login:{evidence:{id:'test-only',apiVersion:'v99.0',observedAt:at-1,validUntil:at+30*864e5,publicationVerified:true},authorizationUrl:({state})=>`https://www.instagram.com/oauth/authorize?state=${state}`,exchange:async()=>({token:context.token,expiresAt:context.expiresAt}),inspect:async()=>({...structuredClone(context),handle:'fixture'})}}});
  const browserNonce='nonce-fixture-00000000000000000000001',flow=await social.start(owner,{brandId:brand.id,provider:'instagram_login',requestId:'connect-fixture',browserNonce}),connection=await social.complete({state:new URL(flow.url).searchParams.get('state'),browserNonce,code:'fixture-code'}),profileId=connection.profileId;
  const review=createContentReview({key,content,assets,resolveProfile:(owner,scope)=>social.resolvePublishingContext({ownerId:owner,...scope}),now:()=>at});
  const delivery=createContentDelivery({filename:join(root,'delivery.sqlite'),key,origin:'https://delivery.example.test',assets,resolveContext:(scope,id)=>social.resolvePublishingContext(scope,id),now:()=>at});
  const provider=createContentInstagramProvider({resolveContext:(scope,attemptId)=>social.resolvePublishingContext(scope,attemptId),resolveDelivery:delivery.resolveDelivery,transport:async(url,init)=>{calls.push({url:String(url),method:init.method});let data;
    if(init.method==='POST'){if(init.body.get('image_url')){const delivered=await delivery.readDelivery(init.body.get('image_url'));if(!delivered.bytes.length)throw Error('No image delivered');}const id=String(++remote);timestamps.set(id,new Date(at).toISOString());data={id};}
    else if(url.searchParams.get('fields')==='id,status_code')data={id:url.pathname.split('/').at(-1),status_code:'FINISHED'};
    else if(url.searchParams.get('fields')==='id')data={id:'123'};
    else{const id=url.pathname.split('/').at(-1);data={id,owner:{id:'123'},permalink:`https://www.instagram.com/p/TEST${id}/`,timestamp:timestamps.get(id)};}
    return {ok:true,status:200,json:async()=>data};},apiVersion:'v99.0',now:()=>at,enabled:true,evidence:{id:'test-only',apiVersion:'v99.0',verifiedAt:at-1,validUntil:at+30*864e5,publicationVerified:true,deliveryVerified:true,policyVerified:true,deliveryOrigins:['https://delivery.example.test'],minDeliveryValidityMs:300_000}});
  publishing=createContentPublishing({filename:join(root,'publishing.sqlite'),key,content,review,adapter:provider,assertMember:async()=>{},now:()=>at});
  const publish=async(requestId,{carousel=false}={})=>{
    const part={assetId:output.id,sourceAssetId:original.id,composition:{sourceId:original.id,format:'square',fit:'cover',background:'#ffffff',imageX:.5,imageY:.5,zoom:1,layers:[]}};
    const revision=await editor.save(owner,{kind:'revision',brandId:brand.id,expectedRevision:0,requestId:`revision-${requestId}`,payload:{format:carousel?'carousel':'image',caption:`Fixture ${requestId}`,orderedParts:carousel?[part,part]:[part],sourceIds:[]}});
    const approval=await review.approve(owner,{brandId:brand.id,revisionId:revision.id,profileId,expectedManifestHash:revision.manifestHash,requestId:`approve-${requestId}`,confirmation:'APROVAR ESTA VERSAO'});
    const s=await publishing.authorize(owner,{brandId:brand.id,revisionId:revision.id,approvalId:approval.id,profileId,manifestHash:revision.manifestHash,dueAtUtc:new Date(at).toISOString(),localDateTime:new Date(at).toISOString().slice(0,19),timeZone:'UTC',offset:'+00:00',mode:'now',maxLatenessSeconds:60,requestId:`authorize-${requestId}`,confirmation:'AUTORIZAR PUBLICACAO'});await publishing.tick();return publishing.read(owner,{brandId:brand.id,scheduleId:s.id});
  };
  t.after(()=>{publishing.close();review.close();delivery.close();social.close();assets.close();content.close();rmSync(root,{recursive:true,force:true});});
  return {root,key,owner,brand,content,assets,publishing,publish,calls,now:()=>at,advance:ms=>at+=ms};
}

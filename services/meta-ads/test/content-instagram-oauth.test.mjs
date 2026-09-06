import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createInstagramLoginOAuth} from '../content-instagram-oauth.mjs';
import {createContentSocial} from '../content-social.mjs';

const now=1_780_000_000_000;
const config={enabled:true,appId:'123456789012345',appSecret:'secret_fixture_123456789',callbackUrl:'https://content.example.test/oauth/instagram/callback',scopes:['instagram_business_basic','instagram_business_content_publish'],evidence:{id:'instagram_login_oauth_v24',apiVersion:'v24.0',source:'https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/business-login',observedAt:now-1_000,validUntil:now+86_400_000}};

test('Instagram Login uses fixed HTTPS authorization, exchange and profile endpoints without enabling publishing capabilities',async()=>{
  const protocol=createInstagramLoginOAuth(config),authorization=new URL(protocol.authorizationUrl({state:'state_fixture_123456789012345678901234'}));
  assert.equal(authorization.origin,'https://www.instagram.com');assert.equal(authorization.pathname,'/oauth/authorize');assert.equal(authorization.searchParams.get('client_id'),config.appId);assert.equal(authorization.searchParams.get('redirect_uri'),config.callbackUrl);assert.equal(authorization.searchParams.get('state'),'state_fixture_123456789012345678901234');
  const calls=[];const transport=async(url,options)=>{calls.push({url:String(url),method:options.method,redirect:options.redirect,authorization:options.headers?.Authorization||null,body:options.body});if(String(url).startsWith('https://api.instagram.com/oauth/access_token'))return Response.json({access_token:'short_token_fixture',user_id:'123456789012345'});if(String(url).startsWith('https://graph.instagram.com/access_token'))return Response.json({access_token:'long_token_fixture=',expires_in:5_184_000});if(String(url).includes('/me/permissions'))return Response.json({data:[{permission:'instagram_business_basic',status:'granted'}]});return Response.json({id:'123456789012345',username:'marca_fixture',account_type:'BUSINESS'});};
  const auth=await protocol.exchange({code:'code_fixture_123456789',transport,now});assert.equal(auth.token,'long_token_fixture=');assert.equal(auth.expiresAt,now+5_184_000_000);
  const observation=await protocol.inspect({token:auth.token,expiresAt:auth.expiresAt,transport,now});assert.deepEqual(observation,{externalProfileId:'123456789012345',handle:'marca_fixture',accountType:'BUSINESS',grants:{instagram_business_basic:{status:'granted',expiresAt:config.evidence.validUntil}},capabilities:undefined});
  assert.deepEqual(calls.map(call=>call.method),['POST','GET','GET','GET']);assert.ok(calls.every(call=>call.redirect==='error'));assert.equal(calls[2].authorization,'Bearer long_token_fixture=');assert.equal(calls[3].authorization,'Bearer long_token_fixture=');
  const profileRequest=new URL(calls[2].url),permissionsRequest=new URL(calls[3].url);assert.equal(profileRequest.origin,'https://graph.instagram.com');assert.equal(profileRequest.pathname,'/v24.0/me');assert.equal(profileRequest.searchParams.get('fields'),'id,username,account_type');assert.equal(permissionsRequest.origin,'https://graph.instagram.com');assert.equal(permissionsRequest.pathname,'/v24.0/me/permissions');
});

test('the compatible MEDIA_CREATOR profile variant is normalized to the social Creator contract',async()=>{
  const protocol=createInstagramLoginOAuth(config),transport=async url=>String(url).includes('/permissions')?Response.json({data:[{permission:'instagram_business_basic',status:'granted'}]}):Response.json({id:'123456789012345',username:'marca_fixture',account_type:'MEDIA_CREATOR'});
  const observation=await protocol.inspect({token:'long_token_fixture=',expiresAt:now+60_000,transport,now});assert.equal(observation.accountType,'CREATOR');
});

test('disabled or insufficiently evidenced config never creates a provider and malformed provider responses stay blocked',async()=>{
  assert.equal(createInstagramLoginOAuth({...config,enabled:false}),null);
  assert.throws(()=>createInstagramLoginOAuth({...config,evidence:{...config.evidence,source:'http://unsafe.example'}}),error=>error.code==='INSTAGRAM_OAUTH_CONFIGURATION');
  const protocol=createInstagramLoginOAuth(config);
  await assert.rejects(()=>protocol.exchange({code:'code_fixture_123456789',now,transport:async()=>Response.json({access_token:'token'})}),error=>error.code==='INSTAGRAM_OAUTH_PROVIDER');
  await assert.rejects(()=>protocol.inspect({token:'long_token_fixture',expiresAt:now+10_000,now,transport:async()=>Response.json({id:'123',username:'not valid! ',account_type:'PERSONAL'})}),error=>error.code==='INSTAGRAM_OAUTH_PROVIDER');
});

test('provider fits ContentSocial without claiming unverified capabilities',async t=>{
  const protocol=createInstagramLoginOAuth(config),transport=async(url)=>{const value=String(url);if(value.startsWith('https://api.instagram.com/oauth/access_token'))return Response.json({access_token:'short_token_fixture',user_id:'123456789012345'});if(value.startsWith('https://graph.instagram.com/access_token'))return Response.json({access_token:'long_token_fixture',expires_in:5_184_000});if(value.includes('/permissions'))return Response.json({data:[{permission:'instagram_business_basic',status:'granted',expires_at:Math.floor((now+3_600_000)/1000)}]});return Response.json({id:'123456789012345',username:'marca_fixture',account_type:'CREATOR'});};
  const social=createContentSocial({key:randomBytes(32).toString('hex'),resolveBrand:async(ownerId,brandId)=>({ownerId,brandId}),providers:{instagram_login:protocol},transport,now:()=>now});t.after(()=>social.close());
  const owner='owner_fixture',brandId='brand_fixture',browserNonce='a'.repeat(32),started=await social.start(owner,{brandId,provider:'instagram_login',requestId:'oauth_request_fixture',browserNonce}),state=new URL(started.url).searchParams.get('state');
  const connection=await social.complete({state,browserNonce,code:'code_fixture_123456789'});assert.equal(connection.status,'connected');assert.equal(connection.token,undefined);assert.equal(connection.capabilities.operations.publish.status,'unsupported');assert.equal(connection.capabilities.operations.inspect.status,'unknown');
});

test('server attestation can enable verified operations for the exact observed profile, without receiving tokens',async t=>{
  const attestations=[],limits={minParts:1,maxParts:1,mimeTypes:['image/jpeg'],minWidth:320,maxWidth:1080,minHeight:320,maxHeight:1350,minAspectRatio:.5,maxAspectRatio:2,maxBytes:5000000,maxCaptionLength:2200},scopes=['instagram_business_basic','instagram_business_content_publish','instagram_business_manage_insights'];
  const protocol=createInstagramLoginOAuth({...config,scopes,evidence:{...config.evidence,publicationVerified:true,insightsVerified:true},resolveCapabilities:async observation=>{attestations.push(observation);return {apiVersion:config.evidence.apiVersion,observedAt:now,validUntil:now+3600_000,operations:Object.fromEntries(['inspect','reconcile','prepare','publish','insights'].map(op=>[op,{status:'supported',evidenceId:'test-only'}])),formats:{image:{status:'supported',evidenceId:'test-only',constraints:limits}}};}});
  const transport=async url=>String(url).startsWith('https://api.instagram.com/oauth/access_token')?Response.json({access_token:'short_token_fixture',user_id:'123456789012345'}):String(url).includes('/access_token')?Response.json({access_token:'long_token_fixture',expires_in:86400}):String(url).includes('/permissions')?Response.json({data:scopes.map(permission=>({permission,status:'granted'}))}):Response.json({id:'123456789012345',username:'marca_fixture',account_type:'BUSINESS'});
  const social=createContentSocial({key:randomBytes(32).toString('hex'),resolveBrand:async(ownerId,brandId)=>({ownerId,brandId}),providers:{instagram_login:protocol},allowPublishing:true,transport,now:()=>now});t.after(()=>social.close());
  const browserNonce='a'.repeat(32),started=await social.start('owner_fixture',{brandId:'brand_fixture',provider:'instagram_login',requestId:'attested-request',browserNonce}),connection=await social.complete({state:new URL(started.url).searchParams.get('state'),browserNonce,code:'code_fixture_123456789'});
  assert.equal(connection.capabilities.operations.publish.status,'supported');assert.equal(connection.capabilities.operations.insights.status,'supported');assert.deepEqual(connection.capabilities.formats.image.constraints,limits);assert.equal(attestations[0].externalProfileId,'123456789012345');assert.equal(attestations[0].token,undefined);assert.doesNotMatch(JSON.stringify(attestations),/long_token|short_token|appSecret/);
});

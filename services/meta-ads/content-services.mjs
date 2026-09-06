import {createContentGeneration} from './content-generation.mjs';
import {createContentSocial} from './content-social.mjs';
import {createContentReview} from './content-review.mjs';
import {createContentSources} from './content-sources.mjs';
import {createContentPublishing} from './content-publishing.mjs';
import {createContentAssist} from './content-assist.mjs';
import {createContentAdsCopy} from './content-ads-copy.mjs';
import {createContentResults} from './content-results.mjs';
import {createContentInstagramProvider} from './content-instagram-provider.mjs';
import {fetchContentSource} from './content-source-fetch.mjs';
import {lookup} from 'node:dns/promises';
import {createHash} from 'node:crypto';
import {createInstagramLoginOAuth} from './content-instagram-oauth.mjs';
import {createContentDelivery} from './content-delivery.mjs';
import {createContentInstagramInsights} from './content-instagram-insights.mjs';

// One composition root for the existing member server. No duplicate application,
// global AI credential, active OAuth protocol or publishing worker is created here.
export function createContentServices({config,content,assets,byok,membership,fetcher,store,providers={},resolveDelivery,metricsProvider,createLegacyProposal}={}){
  if(!content||!config.contentDataKey)return {};
  const path=suffix=>config.contentDbPath?`${config.contentDbPath}.${suffix}`:':memory:';
  const key=config.contentDataKey;
  const assertMember=owner=>membership.assertActive(owner);
  const services={};
  services.sources=createContentSources({filename:path('sources'),key,content,assets,assertMember,
    onInvalidate:(owner,{brandId})=>services.publishing?.invalidateBrand(owner,brandId,'PUBLISH_SOURCE_CHANGED'),
    fetchLink:input=>fetchContentSource({...input,resolveHost:hostname=>lookup(hostname,{all:true})})});
  services.generation=createContentGeneration({filename:path('generation'),key,content,byok,sources:services.sources,assertMember});
  services.assist=createContentAssist({filename:path('assist'),key,content,assets,byok,sources:services.sources,assertMember});
  const legacyCopy=createLegacyProposal||(store?.prepareContentCopy?async(owner,{account,requestId,prepared})=>{
    await assertMember(owner);
    const scopedId='cc_'+createHash('sha256').update(JSON.stringify([owner,account,prepared.source.brandId,requestId])).digest('hex');
    const record=store.prepareContentCopy(owner,account,scopedId,prepared);
    return {id:record.id,status:record.status==='ready'?'prepared':record.status};
  }:undefined);
  services.adsCopy=createContentAdsCopy({filename:path('ads-copy'),key,content,store,createLegacyProposal:legacyCopy,assertMember});
  if(!assets)return services;
  const oauth=createInstagramLoginOAuth({...config.contentOAuth,resolveCapabilities:async({externalProfileId,apiVersion})=>{
    // Only server-configured attestations can enable an observed capability.
    // Neither a browser payload nor an OAuth grant alone can supply this proof.
    const record=config.contentCapabilities?.[externalProfileId];
    return record?.apiVersion===apiVersion?structuredClone(record):undefined;
  }});
  const socialProviders={...(oauth?{instagram_login:oauth}:{}),...providers};
  if(Object.keys(socialProviders).length&&!membership?.configured)throw Error('Social protocols require a configured member authorization verifier');
  services.social=createContentSocial({filename:path('social'),key,providers:socialProviders,transport:fetcher,allowPublishing:config.contentPublishingEnabled===true,
    onInvalidate:(owner,{brandId})=>services.publishing.invalidateBrand(owner,brandId,'PUBLISH_CONNECTION_CHANGED'),
    resolveAttempt:(scope,attemptId)=>services.publishing.resolveAttempt(scope,attemptId),
    resolveBrand:async(owner,brandId)=>{
      if(membership?.configured)await membership.assertActive(owner);
      const brand=content.read(owner,{kind:'brand',id:brandId});
      return {ownerId:brand.ownerId,brandId:brand.id};
    }});
  services.review=createContentReview({filename:path('review'),key,content,assets,
    onInvalidate:(owner,{brandId,contentId})=>services.publishing.invalidateContent(owner,brandId,contentId,'PUBLISH_APPROVAL_REVOKED'),
    resolveSources:(owner,{brandId,sourceIds})=>Promise.all(sourceIds.map(id=>services.sources.read(owner,{brandId,id}))),
    resolveProfile:(owner,scope)=>services.social.resolvePublishingContext({ownerId:owner,...scope})});
  if(config.contentPublishingEnabled===true&&!resolveDelivery)services.delivery=createContentDelivery({filename:path('delivery'),key,
    origin:config.origin,assets,resolveContext:(scope,attemptId)=>services.social.resolvePublishingContext(scope,attemptId)});
  services.instagram=createContentInstagramProvider({apiVersion:config.version||'v26.0',transport:fetcher,
    enabled:config.contentPublishingEnabled===true,evidence:config.contentPublishingEvidence,resolveDelivery:resolveDelivery||services.delivery?.resolveDelivery,
    resolveContext:(scope,attemptId)=>services.social.resolvePublishingContext(scope,attemptId)});
  services.publishing=createContentPublishing({filename:path('publishing'),key,content,review:services.review,
    adapter:services.instagram,assertMember});
  const insights=metricsProvider||createContentInstagramInsights({apiVersion:config.version||'v26.0',transport:fetcher,
    enabled:config.contentInsightsEnabled===true,evidence:config.contentInsightsEvidence,
    resolveContext:scope=>services.social.resolvePublishingContext(scope),
    resolveReceipt:async(scope,receipt)=>{
      await assertMember(scope.ownerId);
      const attempt=await services.publishing.resolveAttempt(scope,receipt.attemptId);
      const schedule=await services.publishing.read(scope.ownerId,{brandId:scope.brandId,scheduleId:attempt.scheduleId});
      if(schedule.state!=='published'||schedule.receipt?.id!==receipt.id)throw Error('Publication receipt unavailable');
      return {receipt:schedule.receipt,format:attempt.format};
    }});
  services.results=createContentResults({filename:path('results'),key,content,publishing:services.publishing,provider:insights});
  return services;
}

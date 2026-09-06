import {createInstagramPublishing,InstagramPublishingError} from './instagram-publishing.mjs';

// Protocol evidence: Meta's official Instagram collection, queried 2026-09-06:
// https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api?entity=request-23987686-ab559ffb-8e2c-4b0a-b43a-5737b6d2f672
// This is an executable adapter, not an OAuth onboarding implementation. Enabling
// it requires server evidence for the concrete app/profile and private delivery.
const ID=v=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(v);
const REMOTE=v=>typeof v==='string'&&/^\d{1,30}$/.test(v);
const BINDING=['ownerId','brandId','profileId','externalProfileId','connectionId','credentialRevision','provider'];
const fail=(code,message,status=422)=>{throw new InstagramPublishingError(code,status,message);};
const fresh=(v,at)=>Number.isSafeInteger(v)&&v>at;

export function createContentInstagramProvider({resolveContext,resolveDelivery,transport,apiVersion,enabled=false,evidence,now=Date.now}={}){
  const reader=createInstagramPublishing({resolveContext,transport,apiVersion,now});
  function gate(){const at=now();if(!enabled)fail('INSTAGRAM_WRITES_DISABLED','A publicação externa não está habilitada.',503);
    if(!evidence||!ID(evidence.id)||evidence.apiVersion!==apiVersion||!Number.isSafeInteger(evidence.verifiedAt)||evidence.verifiedAt>at||!fresh(evidence.validUntil,at)||evidence.publicationVerified!==true||evidence.deliveryVerified!==true||evidence.policyVerified!==true||!Array.isArray(evidence.deliveryOrigins)||!evidence.deliveryOrigins.length||!Number.isSafeInteger(evidence.minDeliveryValidityMs)||evidence.minDeliveryValidityMs<1)fail('INSTAGRAM_EVIDENCE_REQUIRED','A integração e a entrega de arquivos precisam de homologação.',503);
  }
  async function context(scope,attemptId,operation,step){
    gate();if(!scope||!['ownerId','brandId','profileId'].every(k=>ID(scope[k]))||!ID(attemptId))fail('INSTAGRAM_SCOPE','Tentativa não disponível.',404);
    const c=structuredClone(await resolveContext({ownerId:scope.ownerId,brandId:scope.brandId,profileId:scope.profileId},attemptId)),a=c?.attempt,at=now(),cap=c?.capabilities;
    if(!c||!['ownerId','brandId','profileId'].every(k=>c[k]===scope[k])||!BINDING.every(k=>ID(c[k])&&a?.[k]===c[k])||!REMOTE(c.externalProfileId)||a.id!==attemptId||!ID(a.contentRevisionId))fail('INSTAGRAM_DESTINATION_MISMATCH','A tentativa não pertence ao destino atual.',409);
    if(!['instagram_login','facebook_login'].includes(c.provider)||!['BUSINESS','CREATOR'].includes(c.accountType)||c.status!=='connected'||!fresh(c.expiresAt,at)||typeof c.token!=='string'||!c.token||!/^[A-Za-z0-9._~+\/=-]{1,8192}$/.test(c.token))fail('INSTAGRAM_CONNECTION_EXPIRED','Verifique a conexão do perfil.',409);
    const prefix=c.provider==='instagram_login'?'instagram_business_':'instagram_',grants=[prefix+'basic',prefix+'content_publish',...(c.provider==='facebook_login'?['pages_read_engagement']:[])];
    if(!grants.every(g=>c.grants?.[g]?.status==='granted'&&fresh(c.grants[g].expiresAt,at)))fail('INSTAGRAM_GRANTS_REQUIRED','Permissões efetivas insuficientes.',403);
    if(!cap||!ID(cap.id)||!BINDING.every(k=>cap[k]===c[k])||cap.apiVersion!==apiVersion||!Number.isSafeInteger(cap.observedAt)||cap.observedAt>at||!fresh(cap.validUntil,at)||cap.operations?.[operation]?.status!=='supported'||!ID(cap.operations[operation].evidenceId))fail('INSTAGRAM_CAPABILITY_UNVERIFIED','Capacidade de publicação não comprovada.');
    if(a.executionActive!==true||a.effectPending?.operation!==operation||a.mediaId||(operation==='prepare'&&JSON.stringify(a.effectPending.step)!==JSON.stringify(step)))fail('INSTAGRAM_INTENT_MISMATCH','A intenção durável não autoriza esta etapa.',409);
    const format=cap.formats?.[a.format],lim=format?.constraints;
    if(!['image','carousel'].includes(a.format)||format?.status!=='supported'||!ID(format.evidenceId)||!lim||!Array.isArray(a.assets)||!a.assets.length||a.assets.length<lim.minParts||a.assets.length>lim.maxParts||(a.format==='image'&&a.assets.length!==1)||(a.format==='carousel'&&a.assets.length<2)||typeof a.caption!=='string'||!Number.isSafeInteger(lim.maxCaptionLength)||[...a.caption].length>lim.maxCaptionLength)fail('INSTAGRAM_FORMAT_UNVERIFIED','Formato ou limites não comprovados.');
    if(!['minParts','maxParts','minWidth','maxWidth','minHeight','maxHeight','maxBytes','maxCaptionLength'].every(k=>Number.isSafeInteger(lim[k])&&lim[k]>=1)||!['minAspectRatio','maxAspectRatio'].every(k=>Number.isFinite(lim[k])&&lim[k]>0)||lim.minParts>lim.maxParts||lim.minWidth>lim.maxWidth||lim.minHeight>lim.maxHeight||lim.minAspectRatio>lim.maxAspectRatio)fail('INSTAGRAM_FORMAT_UNVERIFIED','Os limites precisam de evidência completa.');
    for(const asset of a.assets)if(asset.mime!=='image/jpeg'||!lim.mimeTypes?.includes(asset.mime)||!ID(asset.assetId)||!/^[a-f0-9]{64}$/.test(asset.sha256||'')||!['width','height','size'].every(k=>Number.isSafeInteger(asset[k])&&asset[k]>0)||asset.width<lim.minWidth||asset.width>lim.maxWidth||asset.height<lim.minHeight||asset.height>lim.maxHeight||asset.width/asset.height<lim.minAspectRatio||asset.width/asset.height>lim.maxAspectRatio||asset.size>lim.maxBytes)fail('INSTAGRAM_ASSET_INVALID','A exportação não atende aos limites verificados.');
    return c;
  }
  async function delivery(scope,attemptId,asset){
    if(typeof resolveDelivery!=='function')fail('INSTAGRAM_DELIVERY_REQUIRED','Entrega privada não configurada.',503);
    const d=await resolveDelivery(scope,attemptId,asset);let url;try{url=new URL(d?.url);}catch{fail('INSTAGRAM_DELIVERY_INVALID','Entrega de arquivo inválida.');}
    if(url.protocol!=='https:'||url.username||url.password||url.hash||!evidence.deliveryOrigins.includes(url.origin)||!['ownerId','brandId'].every(k=>d[k]===scope[k])||d.attemptId!==attemptId||d.assetId!==asset.assetId||d.sha256!==asset.sha256||d.immutable!==true||!ID(d.evidenceId)||!fresh(d.expiresAt,now()+evidence.minDeliveryValidityMs))fail('INSTAGRAM_DELIVERY_INVALID','A entrega não corresponde ao arquivo, escopo e prazo.');
    if([...url.searchParams.keys()].some(k=>/access_token|api_key|session|authorization/i.test(k)))fail('INSTAGRAM_DELIVERY_INVALID','A URL contém credenciais não permitidas.');return url.href;
  }
  async function write(scope,attemptId,operation,step){
    let c,body;try{
      c=await context(scope,attemptId,operation,step);const a=c.attempt;body=new URLSearchParams();
      if(operation==='publish'){if(!REMOTE(a.containerId)||!Number.isSafeInteger(a.publishStartedAt))fail('INSTAGRAM_INTENT_MISMATCH','Envio sem container e intenção persistidos.',409);body.set('creation_id',a.containerId);}
      else if(step?.kind==='carousel'){
        if(a.format!=='carousel'||a.containerId||!Array.isArray(a.children)||a.children.length!==a.assets.length||!a.children.every(REMOTE)||JSON.stringify(step.children)!==JSON.stringify(a.children))fail('INSTAGRAM_INTENT_MISMATCH','A ordem dos containers não corresponde à intenção.',409);
        body.set('media_type','CAROUSEL');body.set('children',a.children.join(','));body.set('caption',a.caption);
      }else{
        const index=step?.index;if(!Number.isSafeInteger(index)||index<0||index>=a.assets.length||!['image','child'].includes(step.kind)||(step.kind==='image'&&(a.format!=='image'||index!==0||a.containerId))||(step.kind==='child'&&(a.format!=='carousel'||index!==a.children?.length)))fail('INSTAGRAM_INTENT_MISMATCH','A mídia não corresponde à etapa autorizada.',409);
        body.set('image_url',await delivery(scope,attemptId,a.assets[index]));if(step.kind==='child')body.set('is_carousel_item','true');else body.set('caption',a.caption);
      }
      if([...body.values()].some(v=>v.includes(c.token)))fail('INSTAGRAM_DELIVERY_INVALID','A carga de publicação contém credencial não permitida.');
      const current=await context(scope,attemptId,operation,step);
      if(JSON.stringify(current)!==JSON.stringify(c))fail('INSTAGRAM_CONTEXT_CHANGED','O contexto mudou antes do envio.',409);
    }catch(error){const e=error instanceof InstagramPublishingError?error:new InstagramPublishingError('INSTAGRAM_CONTEXT_UNAVAILABLE',503,'Não foi possível validar o envio.');e.noEffect=true;throw e;}
    const host=c.provider==='instagram_login'?'https://graph.instagram.com':'https://graph.facebook.com',url=new URL(`${host}/${apiVersion}/${c.externalProfileId}/${operation==='publish'?'media_publish':'media'}`);
    let response,data;try{response=await transport(url,{method:'POST',headers:{Authorization:`Bearer ${c.token}`,'Content-Type':'application/x-www-form-urlencoded'},body,redirect:'error',signal:AbortSignal.timeout(20_000)});data=await response.json();}catch{fail('INSTAGRAM_EFFECT_UNCERTAIN','O provedor pode ter recebido o envio; reconcilie a tentativa.',502);}
    // Even a provider error can follow an accepted effect. Do not infer safe
    // retries from HTTP status or is_transient without verified no-effect proof.
    if(!response.ok||data?.error||!REMOTE(data?.id))fail('INSTAGRAM_EFFECT_UNCERTAIN','A resposta não confirma o resultado; reconcilie a tentativa.',502);
    return operation==='publish'?{mediaId:data.id}:{containerId:data.id};
  }
  async function inspect(scope,attemptId,step){
    if(step===undefined)return reader.inspect(scope,attemptId);
    if(step?.kind!=='child'||!Number.isSafeInteger(step.index)||step.index<0)fail('INSTAGRAM_INTENT_MISMATCH','Etapa de observação inválida.',409);
    const childReader=createInstagramPublishing({transport,apiVersion,now,resolveContext:async(s,a)=>{const c=structuredClone(await resolveContext(s,a)),containerId=c?.attempt?.children?.[step.index];if(!REMOTE(containerId))fail('INSTAGRAM_INTENT_MISMATCH','Container filho não persistido.',409);c.attempt.containerId=containerId;return c;}});
    return childReader.inspect(scope,attemptId);
  }
  return {...reader,inspect,async capabilities(scope){const c=await reader.capabilities(scope);let allowed=false;try{gate();allowed=true;}catch{}return {...c,operations:{...c.operations,prepare:{status:allowed?'unknown':'unsupported',code:allowed?'INSTAGRAM_CONTEXT_REQUIRED':'INSTAGRAM_WRITES_DISABLED'},publish:{status:allowed?'unknown':'unsupported',code:allowed?'INSTAGRAM_CONTEXT_REQUIRED':'INSTAGRAM_WRITES_DISABLED'}}};},prepare:(s,a,step)=>write(s,a,'prepare',step),publish:(s,a)=>write(s,a,'publish')};
}

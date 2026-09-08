import {ContentResultsError} from './content-results.mjs';

// Meta primary source, checked 2026-09-06:
// https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api?entity=request-23987686-1ff01566-3509-48bd-a0f4-8571a91ccfdf
// Media /insights returns lifetime values, unlike the user/account time-series.
// Never add unsupported since/until parameters to manufacture historical data.
const ID=v=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(v);
const REMOTE=v=>typeof v==='string'&&/^\d{1,30}$/.test(v);
const BINDING=['ownerId','brandId','profileId','externalProfileId','connectionId','credentialRevision','provider'];
const METRICS=new Set(['reach','likes','comments','saved','shares','total_interactions','views']);
const fail=(code,message,status=422)=>{throw new ContentResultsError(status,code,message);};
const fresh=(v,at)=>Number.isSafeInteger(v)&&v>at;
const sameReceipt=(a,b)=>['id','ownerId','brandId','profileId','externalProfileId','mediaId','attemptId','contentRevisionId','publishedAt','permalink'].every(k=>a?.[k]===b?.[k]);

export function createContentInstagramInsights({resolveContext,resolveReceipt,transport,apiVersion,enabled=false,evidence,now=Date.now}={}){
  if(typeof resolveContext!=='function'||typeof resolveReceipt!=='function'||typeof transport!=='function'||typeof now!=='function'||!/^v\d{1,3}\.0$/.test(apiVersion||''))fail('INSIGHTS_CONFIGURATION','Configure resolução e transporte de resultados.',503);
  function clock(){const at=now();if(!Number.isSafeInteger(at)||at<0)fail('INSIGHTS_CLOCK','Horário indisponível.',503);return at;}
  function definitions(format){const at=clock();if(enabled!==true)fail('INSIGHTS_DISABLED','A leitura de métricas não está habilitada.',503);
    if(!evidence||!ID(evidence.id)||evidence.apiVersion!==apiVersion||!Number.isSafeInteger(evidence.verifiedAt)||evidence.verifiedAt>at||!fresh(evidence.validUntil,at)||!evidence.metrics||typeof evidence.metrics!=='object'||Array.isArray(evidence.metrics))fail('INSIGHTS_EVIDENCE_REQUIRED','Definições de métricas não verificadas.',503);
    const selected=Object.entries(evidence.metrics).filter(([,v])=>v?.formats?.includes(format));if(!selected.length||selected.length>METRICS.size)fail('INSIGHTS_FORMAT_UNVERIFIED','Não há métricas verificadas para este formato.');
    for(const [name,v] of selected)if(!METRICS.has(name)||!ID(v.unit)||!ID(v.evidenceId)||v.organicOnly!==true)fail('INSIGHTS_ORGANIC_SEPARATION_UNVERIFIED','A separação de dados orgânicos não foi comprovada.');return selected;
  }
  async function context(scope,receipt){
    if(!scope||!['ownerId','brandId','profileId'].every(k=>ID(scope[k])&&receipt?.[k]===scope[k])||!ID(receipt.id)||!ID(receipt.attemptId)||!REMOTE(receipt.mediaId)||!REMOTE(receipt.externalProfileId))fail('INSIGHTS_RECEIPT_MISMATCH','Recibo não disponível neste escopo.',404);
    let record,c;try{record=await resolveReceipt({...scope},structuredClone(receipt));c=structuredClone(await resolveContext({...scope}));}catch{fail('INSIGHTS_CONTEXT_UNAVAILABLE','Não foi possível confirmar a publicação.',503);}
    if(!record?.receipt||!sameReceipt(record.receipt,receipt)||record.receipt.evidence?.ownerVerified!==true||record.receipt.evidence.method!=='GET'||!['image','carousel'].includes(record.format))fail('INSIGHTS_RECEIPT_MISMATCH','A publicação persistida não corresponde ao recibo.',409);
    if(!c||!BINDING.every(k=>ID(c[k]))||!['ownerId','brandId','profileId','externalProfileId'].every(k=>c[k]===receipt[k])||!['instagram_login','facebook_login'].includes(c.provider)||receipt.evidence?.provider!==c.provider||!['BUSINESS','CREATOR'].includes(c.accountType)||c.status!=='connected'||!fresh(c.expiresAt,clock())||typeof c.token!=='string'||!/^[A-Za-z0-9._~+\/=-]{1,8192}$/.test(c.token))fail('INSIGHTS_CONNECTION_UNAVAILABLE','O perfil precisa de uma conexão válida.',409);
    const cap=c.capabilities,at=clock();if(!cap||!BINDING.every(k=>cap[k]===c[k])||!ID(cap.id)||cap.apiVersion!==apiVersion||!Number.isSafeInteger(cap.observedAt)||cap.observedAt>at||!fresh(cap.validUntil,at)||cap.operations?.insights?.status!=='supported'||!ID(cap.operations.insights.evidenceId))fail('INSIGHTS_CAPABILITY_UNVERIFIED','A capacidade de insights deste perfil não foi comprovada.');
    const prefix=c.provider==='instagram_login'?'instagram_business_':'instagram_',required=[prefix+'basic',prefix+'manage_insights',...(c.provider==='facebook_login'?['pages_read_engagement']:[])];
    if(!required.every(g=>c.grants?.[g]?.status==='granted'&&fresh(c.grants[g].expiresAt,at)))fail('INSIGHTS_GRANTS_REQUIRED','As permissões efetivas de insights estão ausentes.',403);
    return {context:c,record};
  }
  async function get(url,c){let response;try{response=await transport(url,{method:'GET',headers:{Authorization:`Bearer ${c.token}`},redirect:'error',signal:AbortSignal.timeout(20_000)});}catch{fail('INSIGHTS_PROVIDER_UNAVAILABLE','O Instagram não concluiu a leitura.',502);}
    if(!response?.ok)fail('INSIGHTS_PROVIDER_UNAVAILABLE','O Instagram não confirmou a leitura.',response?.status===429?429:502);
    const reader=response.body?.getReader();if(!reader)fail('INSIGHTS_RESPONSE_INVALID','Resposta de métricas incompleta.',502);let data;const chunks=[];let size=0;
    try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>64*1024)throw Error();chunks.push(value);}data=JSON.parse(Buffer.concat(chunks).toString());}catch{fail('INSIGHTS_RESPONSE_INVALID','Resposta de métricas inválida.',502);}finally{await reader.cancel().catch(()=>{});}
    if(!data||typeof data!=='object'||Array.isArray(data)||data.error)fail('INSIGHTS_RESPONSE_INVALID','Resposta de métricas inválida.',502);return data;
  }
  return {async collect(scope,input){
    if(!input||Object.keys(input).some(k=>!['receipt','period','windowSeconds'].includes(k)))fail('INSIGHTS_INPUT_INVALID','Pedido de métricas inválido.',400);
    const r=input.receipt,start=Date.parse(r?.publishedAt),end=Date.parse(input.period?.end);
    if(!Number.isFinite(start)||input.period?.start!==r.publishedAt||!Number.isSafeInteger(input.windowSeconds)||input.windowSeconds<1||end!==start+input.windowSeconds*1000||end>clock())fail('INSIGHTS_WINDOW_INVALID','A janela solicitada não corresponde à publicação.');
    const first=await context(scope,r),c=first.context,selected=definitions(first.record.format),host=c.provider==='instagram_login'?'https://graph.instagram.com':'https://graph.facebook.com';
    const mediaUrl=new URL(`${host}/${apiVersion}/${r.mediaId}`);mediaUrl.searchParams.set('fields','id,owner,timestamp');const media=await get(mediaUrl,c);
    if(media.id!==r.mediaId||media.owner?.id!==r.externalProfileId||Date.parse(media.timestamp)!==start)fail('INSIGHTS_RECEIPT_MISMATCH','A identidade da mídia remota não corresponde ao recibo.',409);
    const before=await context(scope,r);if(JSON.stringify(before)!==JSON.stringify(first))fail('INSIGHTS_CONTEXT_CHANGED','O vínculo mudou durante a consulta.',409);
    const url=new URL(`${host}/${apiVersion}/${r.mediaId}/insights`);url.searchParams.set('metric',selected.map(([name])=>name).join(','));const result=await get(url,c),last=await context(scope,r);
    if(JSON.stringify(last)!==JSON.stringify(first))fail('INSIGHTS_CONTEXT_CHANGED','O vínculo mudou durante a consulta.',409);definitions(first.record.format);
    if(!Array.isArray(result.data)||result.data.length>selected.length||result.paging?.next)fail('INSIGHTS_RESPONSE_INVALID','Conjunto de métricas incompleto ou inesperado.',502);
    const metrics=Object.fromEntries(selected.map(([name,d])=>[name,{value:null,unit:d.unit,denominator:null,reason:'INSIGHTS_NOT_RETURNED'}])),seen=new Set();
    for(const entry of result.data){if(!entry||!Object.hasOwn(metrics,entry.name)||seen.has(entry.name)||entry.id!==`${r.mediaId}/insights/${entry.name}/lifetime`||entry.period!=='lifetime'||!Array.isArray(entry.values)||entry.values.length!==1||!Number.isSafeInteger(entry.values[0]?.value)||entry.values[0].value<0)fail('INSIGHTS_RESPONSE_INVALID','A métrica retornada não corresponde ao contrato verificado.',502);seen.add(entry.name);metrics[entry.name]={value:entry.values[0].value,unit:metrics[entry.name].unit,denominator:null};}
    const observedAt=clock();return {period:structuredClone(input.period),source:{provider:c.provider,apiVersion,evidenceId:evidence.id},paidSeparation:'organic',metrics,observedAt,windowKind:'observed_cumulative',observationPeriod:{start:r.publishedAt,end:new Date(observedAt).toISOString()},comparisonEligible:false,windowUnavailableReason:'INSIGHTS_LIFETIME_NOT_HISTORICAL'};
  }};
}

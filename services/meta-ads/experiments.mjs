import {AppError} from './meta.mjs';
import {randomUUID} from 'node:crypto';
export function experimentInput(input){
  const text=(key,max)=>{const s=input?.[key];if(typeof s!=='string'||!s.trim()||s.length>max)throw new AppError(400,'Informe hipótese e critério de avaliação.');return s.trim();};
  if(!/^\d+$/.test(input?.adId||'')||!/^\d+$/.test(input?.variantId||'')||!Number.isSafeInteger(input.minResults)||input.minResults<1||input.minResults>1000000)throw new AppError(400,'Escolha os anúncios e uma amostra mínima válida.');
  return {adId:input.adId,variantId:input.variantId,hypothesis:text('hypothesis',2000),criterion:text('criterion',2000),minResults:input.minResults};
}
export function captureExperiment(rows,input,period){
  const original=rows.find(a=>a.id===input.adId),variant=rows.find(a=>a.id===input.variantId);
  if(!original||!variant)throw new AppError(403,'Os anúncios não estão disponíveis nesta conta e período.');
  if(!original.measurement?.goal||original.measurement.goal!==variant.measurement?.goal)throw new AppError(422,'Escolha anúncios com o mesmo objetivo definido.');
  const slim=a=>({id:a.id,name:a.name,creativeId:a.creative?.id||null,campaignId:a.campaignId,adsetId:a.adsetId,spend:a.spend,measurement:a.measurement,start:a.start,end:a.end});
  return {at:new Date().toISOString(),period,original:slim(original),variant:slim(variant)};
}
export function newExperiment(input,snapshot){return {id:randomUUID(),revision:1,status:'observing',...input,created:snapshot.at,baseline:snapshot,observations:[],conclusion:null};}
export function observationSummary(experiment,snapshot){
  const enough=[snapshot.original,snapshot.variant].every(a=>Number.isFinite(a.measurement.result)&&a.measurement.result>=experiment.minResults);
  return {enough,overlapping:!snapshot.original.start||!experiment.baseline.original.end||snapshot.original.start<=experiment.baseline.original.end,
    message:enough?'Amostra mínima atingida. Confira o critério registrado; estes dados não comprovam causalidade.':'Amostra mínima ainda não atingida ou resultado indisponível.',
    sameAd:snapshot.original.id===snapshot.variant.id};
}

import {AppError} from './meta.mjs';
import {analyzeCampaigns} from './workspace.mjs';
import {recommendationIdentity} from './recommendation-store.mjs';
export function resolveRecommendationOrigin(key,{record,row,account,workspace,period,level}){
  if(key==null)return null;
  if(!/^[a-f0-9]{64}$/.test(key)||!record||level!=='campaign'||record.snapshot.assetId!==row.id||record.snapshot.source!=='Meta Ads')throw new AppError(403,'Recomendação não disponível para esta campanha.');
  const live=analyzeCampaigns([row],workspace.value,period).recommendations[0];
  if(!live||recommendationIdentity({...live,currency:account.currency||null,timezone:account.timezone||null},workspace.revision)!==key)throw new AppError(409,'A evidência ou a referência mudou. Atualize a recomendação antes de preparar o ajuste.');
  return {key,snapshot:record.snapshot,contextRevision:record.contextRevision,registeredAt:record.created};
}

import {AppError} from './meta.mjs';
export async function bindExperimentPublication({store,meta,owner,account,token,input}){
  if(typeof input?.id!=='string'||!input.id||typeof input.publicationId!=='string'||!input.publicationId||!Number.isSafeInteger(input.revision)||input.revision<1)throw new AppError(400,'Informe o teste, a publicação e a versão atual.');
  const e=store.experiments(owner,account).find(e=>e.id===input.id),p=store.publication(owner,account,input.publicationId);
  if(!e||!p)throw new AppError(404,'Teste ou publicação não encontrados nesta conta.');
  if(e.binding?.publicationId===p.id)return e;
  if(e.status!=='observing'||e.revision!==input.revision)throw new AppError(409,'O teste mudou ou foi encerrado. Reabra a versão atual.');
  const lineage=p.proposal.lineage;
  if(p.status!=='paused'||p.proposal.mode!=='paused'||!p.proposal.remote?.adId||lineage?.experimentId!==e.id||lineage.adId!==e.adId||lineage.hypothesis!==e.hypothesis||lineage.criterion!==e.criterion)throw new AppError(409,'A publicação não é uma variação confirmada deste teste.');
  const remote=await meta.readPublishedAd(token,account,p.proposal.remote.adId);
  if(remote.id!==p.proposal.remote.adId||remote.creativeId!==p.proposal.remote.creativeId||remote.adsetId!==p.proposal.target.adsetId||!['ACTIVE','PAUSED'].includes(remote.status))throw new AppError(409,'O anúncio não corresponde à publicação ou não está disponível.');
  const connection=store.get(owner);if(!connection||connection.token!==token||connection.account!==account||connection.expires<=Date.now())throw new AppError(409,'A conexão mudou durante a verificação.');
  if((e.segments||[]).length>=20)throw new AppError(422,'Limite de variações deste teste atingido.');
  const value={...e,variantId:remote.id,revision:e.revision+1,segments:[...(e.segments||[]),{baseline:e.baseline,observations:e.observations,variantId:e.variantId}],observations:[],
    binding:{publicationId:p.id,adId:remote.id,creativeId:remote.creativeId,linkedAt:new Date().toISOString(),baselinePending:true}};
  return store.saveExperiment(owner,account,null,value,e.revision);
}

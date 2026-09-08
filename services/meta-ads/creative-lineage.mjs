import {AppError} from './meta.mjs';
export function resolveLineage(input,rows,experiments,goal,period){
  if(input==null)return null;
  if(typeof input!=='object'||Array.isArray(input)||!/^\d+$/.test(input.adId||''))throw new AppError(400,'Peça original inválida.');
  const row=rows.find(r=>r.id===input.adId);
  if(!row)throw new AppError(403,'A peça original não está disponível nesta conta e período.');
  if(row.measurement?.goal!==goal)throw new AppError(409,'O objetivo da variação deve corresponder ao original.');
  const experiment=input.experimentId?experiments.find(e=>e.id===input.experimentId):null;
  if(input.experimentId&&(!experiment||experiment.adId!==row.id||experiment.status!=='observing'||experiment.revision!==input.experimentRevision))throw new AppError(409,'O teste mudou, não corresponde à peça ou foi encerrado. Reabra a versão atual.');
  const text=(value,max)=>{if(typeof value!=='string'||!value.trim()||value.length>max)throw new AppError(400,'Informe hipótese e critério da variação.');return value.trim();};
  return {adId:row.id,creativeId:row.creative?.id||null,goal,period,experimentId:experiment?.id||null,experimentRevision:experiment?.revision||null,
    hypothesis:text(experiment?.hypothesis||input.hypothesis,2000),criterion:text(experiment?.criterion||input.criterion,2000),
    original:{name:row.name,title:row.creative?.title||'',body:row.creative?.body||''}};
}

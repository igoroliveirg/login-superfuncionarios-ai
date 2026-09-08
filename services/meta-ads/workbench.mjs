import {AppError} from './meta.mjs';
export const emptyWorkbench=()=>({views:[],decisions:[]});
export function validateWorkbench(value){
  const bad=()=>{throw new AppError(400,'Visões ou decisões inválidas. Atualize a página e tente novamente.');};
  if(!value||!Array.isArray(value.views)||value.views.length>30||!Array.isArray(value.decisions)||value.decisions.length>500)bad();
  const text=(s,max)=>{if(typeof s!=='string'||s.length>max)bad();return s.trim();};
  const views=value.views.map(v=>{
    if(!v||!['campaign','adset','ad'].includes(v.level)||!['all','ACTIVE','PAUSED','other'].includes(v.status)||!['spend','leads','cpl','ctr','name'].includes(v.sort))bad();
    const name=text(v.name,80);if(!name)bad();return {name,query:text(v.query,200),level:v.level,status:v.status,sort:v.sort};
  });
  if(new Set(views.map(v=>v.name)).size!==views.length)bad();
  const decisions=value.decisions.map(d=>{if(!d||d.status!=='dismissed')bad();return {key:text(d.key,500),status:'dismissed',reason:text(d.reason,1000)};});
  if(new Set(decisions.map(d=>d.key)).size!==decisions.length)bad();
  if(value.resultViews!==undefined){
    if(!Array.isArray(value.resultViews)||value.resultViews.length>30)bad();
    const resultViews=value.resultViews.map(v=>{
      if(!v||!['yesterday','last_7d','last_30d'].includes(v.period)||!Array.isArray(v.metrics)||!v.metrics.length||v.metrics.length>7||v.metrics.some(i=>!Number.isInteger(i)||i<1||i>7)||new Set(v.metrics).size!==v.metrics.length)bad();
      const name=text(v.name,80);if(!name)bad();return {name,query:text(v.query,200),period:v.period,metrics:v.metrics};
    });
    if(new Set(resultViews.map(v=>v.name)).size!==resultViews.length)bad();
    return {views,decisions,resultViews};
  }
  return {views,decisions};
}

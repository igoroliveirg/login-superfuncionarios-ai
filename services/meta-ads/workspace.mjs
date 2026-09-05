import { AppError } from './meta.mjs';

export const goals = Object.freeze({
  leads: { label:'Leads Meta', field:'leads', unit:1 },
  purchases: { label:'Compras Meta', field:'purchases', unit:1 },
  clicks: { label:'Cliques', field:'clicks', unit:1 },
  impressions: { label:'Impressões', field:'impressions', unit:1000 }
});
export const defaultWorkspace = () => ({
  goal:null, targetCost:null, minResults:5, campaigns:{},
  business:{name:'',offer:'',audience:'',tone:'',destination:'',brandNotes:''},
  calendar:{weekdays:[1,2,3,4,5],maturationDays:3},
  commercial:{enabled:false,targetQualifiedCost:null,minMeetingRate:null,minSaleRate:null}
});
const plain = value => value && typeof value==='object' && !Array.isArray(value);
const fail = text => { throw new AppError(400,text); };
function bounded(value,name,min,max,integer=false) {
  if(typeof value!=='number'||!Number.isFinite(value)||value<min||value>max||(integer&&!Number.isInteger(value)))fail(`${name} inválido.`);
  return value;
}
function goal(value) { if(value!==null&&!Object.hasOwn(goals,value))fail('Objetivo inválido.'); return value; }
function cost(value) { return value===null?null:bounded(value,'Custo de referência',0.01,10000000); }
function text(value,name,max) { if(typeof value!=='string'||value.length>max)fail(`${name} inválido.`);return value.trim(); }
export function validateWorkspace(value) {
  if(!plain(value)||!plain(value.business)||!plain(value.calendar)||!plain(value.campaigns))fail('Configuração incompleta.');
  const business={};
  for(const key of ['name','offer','audience','tone','destination','brandNotes'])business[key]=text(value.business[key],key,key==='name'?200:2000);
  if(business.destination){try{const url=new URL(business.destination);if(url.protocol!=='https:'||url.username||url.password)throw Error();}catch{fail('Use um destino HTTPS sem credenciais.');}}
  const days=value.calendar.weekdays;
  if(!Array.isArray(days)||days.length<1||days.length>7||new Set(days).size!==days.length||days.some(d=>!Number.isInteger(d)||d<0||d>6))fail('Dias de atendimento inválidos.');
  const campaigns={};
  if(Object.keys(value.campaigns).length>1000)fail('Há configurações demais para esta conta.');
  for(const [id,setting] of Object.entries(value.campaigns)){
    if(!/^\d+$/.test(id)||!plain(setting))fail('Campanha inválida.');
    campaigns[id]={goal:goal(setting.goal),targetCost:cost(setting.targetCost)};
  }
  const input=value.commercial===undefined?defaultWorkspace().commercial:value.commercial;
  if(!plain(input)||typeof input.enabled!=='boolean')fail('Referências comerciais inválidas.');
  const rate=value=>value===null?null:bounded(value,'Conversão de referência',0,100);
  const commercial={enabled:input.enabled,targetQualifiedCost:cost(input.targetQualifiedCost),minMeetingRate:rate(input.minMeetingRate),minSaleRate:rate(input.minSaleRate)};
  return {goal:goal(value.goal),targetCost:cost(value.targetCost),minResults:bounded(value.minResults,'Amostra mínima',1,10000,true),campaigns,business,
    calendar:{weekdays:[...days].sort(),maturationDays:bounded(value.calendar.maturationDays,'Prazo de maturação',0,60,true)},commercial};
}
export function inferredGoal(objective) {
  return ({OUTCOME_LEADS:'leads',LEAD_GENERATION:'leads',OUTCOME_SALES:'purchases',PRODUCT_CATALOG_SALES:'purchases',OUTCOME_TRAFFIC:'clicks',LINK_CLICKS:'clicks',OUTCOME_AWARENESS:'impressions',REACH:'impressions',BRAND_AWARENESS:'impressions'})[objective]||null;
}
export function measurement(row,key) {
  const spec=goals[key];
  const result=spec&&Number.isFinite(row[spec.field])?row[spec.field]:null;
  return {goal:key,label:spec?.label||'Escolha um objetivo',result,cost:result>0&&Number.isFinite(row.spend)?row.spend/result*spec.unit:null,costUnit:spec?.unit||1};
}
export function campaignMeasurement(row,workspace) {
  const setting=workspace.campaigns[row.campaignId||row.id];
  // The account summary's goal never silently overrides a different campaign objective.
  const key=setting?.goal||inferredGoal(row.objective);
  return {...measurement(row,key),targetCost:setting?.targetCost??(key===workspace.goal?workspace.targetCost:null)};
}
export function analyzeCampaigns(rows,workspace,period) {
  const recommendations=[],unconfigured=[],blocked=[];
  for(const row of rows){
    const metric=campaignMeasurement(row,workspace);
    if(!metric.goal){unconfigured.push(row.id);if(row.status==='ACTIVE')blocked.push({assetId:row.id,name:row.name,reason:'Defina o objetivo desta campanha.',dependency:'goal'});continue;}
    if(row.status!=='ACTIVE')continue;
    if(!Number.isFinite(row.spend)||metric.result===null){blocked.push({assetId:row.id,name:row.name,reason:'A Meta não informou todas as métricas necessárias.',dependency:'data'});continue;}
    if(metric.targetCost===null){blocked.push({assetId:row.id,name:row.name,reason:'Defina uma referência de custo para este objetivo.',dependency:'reference'});continue;}
    if(metric.result<workspace.minResults){blocked.push({assetId:row.id,name:row.name,reason:`Aguardando amostra: ${metric.result} de ${workspace.minResults} resultados necessários.`,dependency:'sample'});continue;}
    // Low volume and absence of an action metric are not evidence of failure.
    if(metric.result<workspace.minResults||metric.cost===null||metric.cost<=metric.targetCost)continue;
    const excess=metric.cost/metric.targetCost;
    recommendations.push({id:`cost:${row.id}:${period}`,kind:'cost_above_reference',assetId:row.id,name:row.name,
      title:'Custo acima da referência',goal:metric.goal,resultLabel:metric.label,result:metric.result,cost:metric.cost,costUnit:metric.costUnit,
      targetCost:metric.targetCost,spend:row.spend,period,start:row.start||null,end:row.end||null,source:'Meta Ads',
      evidence:'Custo observado acima da referência informada, com a amostra mínima definida para a conta.',
      proposal:'Compare os anúncios e revise a distribuição de orçamento.',
      limitation:'A comparação usa atribuição da Meta. Não comprova qualidade do lead nem retorno do CRM.',excess});
  }
  recommendations.sort((a,b)=>(b.spend-b.targetCost*b.result/b.costUnit)-(a.spend-a.targetCost*a.result/a.costUnit)||a.assetId.localeCompare(b.assetId));
  return {recommendations,unconfigured,blocked,totalEligible:recommendations.length,
    explanation:recommendations.length?null:'Nenhuma recomendação sustentada pelas referências e pela amostra atuais. Dados ausentes não são considerados zero.'};
}
export function rankCreatives(rows,campaigns,workspace) {
  const byId=new Map(campaigns.map(row=>[row.id,row]));
  return rows.map(row=>{
    const parent=byId.get(row.campaignId);
    const metric=campaignMeasurement({...row,objective:parent?.objective},workspace);
    const enough=metric.result!==null&&metric.result>=workspace.minResults&&metric.cost!==null;
    return {...row,measurement:metric,assessment:!metric.goal?'unconfigured':!enough?'insufficient':metric.targetCost===null?'no_reference':metric.cost>metric.targetCost?'review':'within_reference'};
  }).sort((a,b)=>(a.measurement.goal||'').localeCompare(b.measurement.goal||'')||(a.measurement.cost??Infinity)-(b.measurement.cost??Infinity)||a.id.localeCompare(b.id));
}
export function budgetProposal(input,row,currency,period,workspace=defaultWorkspace()) {
  if(!plain(input)||!['campaign','adset'].includes(input.level)||input.assetId!==row.id)fail('Selecione uma campanha ou conjunto válido.');
  if(!['BRL','USD','EUR'].includes(currency))throw new AppError(422,'Revisão de orçamento disponível apenas para BRL, USD e EUR nesta etapa.');
  if(!Number.isFinite(row.dailyBudget)||row.dailyBudget<=0)throw new AppError(422,'Este item não possui orçamento diário próprio. Revise o nível que controla o orçamento.');
  const amount=bounded(input.amount,'Orçamento diário',0.01,10000000);
  const cents=Math.round(amount*100);
  if(Math.abs(amount*100-cents)>0.000001)fail('Use no máximo duas casas decimais.');
  const before=Math.round(row.dailyBudget*100);
  if(cents===before)fail('Informe um orçamento diferente do atual.');
  return {kind:'daily_budget',level:input.level,assetId:row.id,name:row.name,currency,period,beforeMinor:before,afterMinor:cents,
    reason:text(input.reason||'Revisão manual de orçamento.','Justificativa',2000),source:'Meta Ads',capturedAt:new Date().toISOString(),
    baseline:{start:row.start||null,end:row.end||null,spend:row.spend??null,measurement:campaignMeasurement(row,workspace)}};
}

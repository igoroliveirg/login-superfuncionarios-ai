import {campaignMeasurement,defaultWorkspace} from './workspace.mjs';

// Conservative attribution gate, not a performance target. Unresolved CRM records
// could belong to any connected account; never silently assign them to this one.
const minimumCoverage=90;
export function analyzeCommercial({report,campaigns,currency,workspace,period}){
  const settings=workspace.commercial||defaultWorkspace().commercial;
  const c=report.coverage,known=c.attributedToAccount+c.attributedElsewhere;
  const coveragePercent=known+c.unresolved>0?100*known/(known+c.unresolved):null;
  const coverageEnough=coveragePercent!==null&&coveragePercent>=minimumCoverage;
  const end=new Date(Date.parse(report.window.endExclusive+'T00:00:00Z')-86400000).toISOString().slice(0,10);
  const crm=new Map(report.rows.map(row=>[row.campaignId,row]));
  const meta=new Map((campaigns||[]).map(row=>[row.id,row]));
  const recommendations=[];
  const rows=[...new Set([...crm.keys(),...meta.keys()])].map(id=>{
    const asset=meta.get(id),observed=crm.get(id);
    // A complete CRM snapshot establishes zero; a failed Meta read does not.
    const counts=observed||{qualified:0,matureQualified:0,immatureQualified:0,matureQualifiedMeetings:0,matureQualifiedBuyers:0,cohortMeetings:0,cohortBuyers:0};
    const sameWindow=asset?.start===report.window.start&&asset?.end===end;
    const spend=sameWindow&&currency==='BRL'&&Number.isFinite(asset?.spend)&&asset.spend>=0?asset.spend:null;
    const qualifiedCost=spend!==null&&counts.qualified>0?spend/counts.qualified:null;
    const meetingCost=spend!==null&&counts.meetingsPerformed>0?spend/counts.meetingsPerformed:null;
    const customerCost=spend!==null&&counts.buyers>0?spend/counts.buyers:null;
    const meetingRate=counts.matureQualified>0?100*counts.matureQualifiedMeetings/counts.matureQualified:null;
    const saleRate=counts.matureQualified>0?100*counts.matureQualifiedBuyers/counts.matureQualified:null;
    const goal=asset?campaignMeasurement(asset,workspace).goal:null;
    const row={campaignId:id,name:asset?.name||id,goal,...counts,spend,qualifiedCost,meetingCost,customerCost,meetingRate,saleRate,
      costUnavailable:spend!==null?null:currency!=='BRL'?'currency':!asset?'meta_unavailable':'period_or_spend'};
    if(!settings.enabled||!coverageEnough||asset?.status!=='ACTIVE'||!['leads','purchases'].includes(goal))return row;
    const base={assetId:id,name:row.name,source:'Meta Ads + CRM',period,start:report.window.start,end,
      limitation:'Vínculo registrado no CRM; não comprova causa. A cobertura considera todas as contas do CRM autorizado.',
      spend,action:'inspect_commercial'};
    // Qualification has its own cost target; never reuse the Meta lead target.
    if(goal==='leads'&&counts.qualified>=workspace.minResults&&qualifiedCost!==null&&settings.targetQualifiedCost!==null&&qualifiedCost>settings.targetQualifiedCost){
      recommendations.push({...base,id:`qualified-cost:${id}:${period}`,kind:'qualified_cost',title:'Custo por qualificado acima da referência',
        unit:'money',observed:qualifiedCost,reference:settings.targetQualifiedCost,
        evidence:`Qualificados capturados no período: ${counts.qualified}. Custo calculado com o investimento desse mesmo período.`,
        priority:qualifiedCost/settings.targetQualifiedCost});
    }
    if(counts.matureQualified>=workspace.minResults){
      for(const [kind,rate,reference,numerator,label] of [
        ['meeting',meetingRate,settings.minMeetingRate,counts.matureQualifiedMeetings,'fizeram reunião'],
        ['sale',saleRate,settings.minSaleRate,counts.matureQualifiedBuyers,'compraram']
      ])if(reference!==null&&rate!==null&&rate<reference){
        recommendations.push({...base,id:`qualified-${kind}:${id}:${period}`,kind:`qualified_${kind}`,title:kind==='meeting'?'Conversão em reunião abaixo da referência':'Conversão em venda abaixo da referência',
          unit:'percent',observed:rate,reference,
          evidence:`${numerator} de ${counts.matureQualified} qualificados fora do prazo de atendimento ${label}. ${counts.immatureQualified} ainda no prazo não entram nesta taxa.`,
          priority:1+(reference-rate)/reference});
      }
    }
    return row;
  });
  rows.sort((a,b)=>(b.spend??-1)-(a.spend??-1)||a.campaignId.localeCompare(b.campaignId));
  recommendations.sort((a,b)=>b.priority-a.priority||a.assetId.localeCompare(b.assetId)||a.id.localeCompare(b.id));
  // One actionable item per campaign; the UI also caps the combined Meta/CRM list.
  const unique=recommendations.filter((r,i,list)=>list.findIndex(other=>other.assetId===r.assetId)===i);
  return {rows,recommendations:unique,coveragePercent,minimumCoverage,calendar:workspace.calendar,settings,
    explanation:!settings.enabled?'Alertas comerciais desligados. Confirme os dias de atendimento e suas referências em Configurações.':!coverageEnough?'Alertas comerciais suspensos: a cobertura de atribuição está abaixo de 90% ou não há leads atribuíveis.':!unique.length?'Nenhum alerta comercial sustentado pelas referências, pela amostra e pelo prazo de atendimento configurados.':null,
    definition:'Conversões usam apenas qualificados capturados no período cujo prazo de atendimento terminou. Cada lead conta uma vez; reuniões e pagamentos posteriores à captura entram até a consulta. Custo por qualificado usa o investimento e a aquisição do mesmo período. Custo por reunião divide esse investimento pelas reuniões realizadas no período. Custo por comprador divide pelo número de leads distintos com pagamento no período, incluindo clientes antigos; não é CAC de novos clientes. Esses dois custos usam atividade do período, não a coorte de aquisição.'};
}

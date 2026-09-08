import {AppError} from './meta.mjs';
import {auditSnapshot} from './campaign-audit.mjs';
export const AUTOMATION_CONFIRMATION='ATIVAR MONITORAMENTO';
export const BUDGET_AUTOMATION_CONFIRMATION='AUTORIZAR AJUSTES RECORRENTES';
export const AUDIT_AUTOMATION_CONFIRMATION='AUTORIZAR AUDITORIA RECORRENTE NA MINHA OPENAI';
export function previewBudget(value,actual,totalChangeMinor=0){
  const b=value.budget,beforeMinor=actual.dailyBudgetMinor,afterMinor=Math.round(beforeMinor*(1+b.percent/100)),delta=Math.abs(afterMinor-beforeMinor);
  const allowed=actual.currency===b.currency&&[beforeMinor,afterMinor,delta].every(Number.isSafeInteger)&&beforeMinor>0&&afterMinor>0&&afterMinor<=b.maxDailyMinor&&delta>0&&delta<=b.maxChangeMinor&&totalChangeMinor+delta<=b.maxTotalChangeMinor;
  return {beforeMinor,afterMinor,currency:actual.currency,delta,allowed,reason:allowed?'Dentro dos limites; valores serão consultados novamente ao executar.':'Fora dos limites ou moeda incompatível. Nenhum envio autorizado por esta simulação.'};
}
export function validateAutomation(input){
  const v=input||{};
  if(typeof v.name!=='string'||!v.name.trim()||v.name.length>120)throw new AppError(400,'Nome da rotina inválido.');
  if(!Array.isArray(v.campaignIds)||!v.campaignIds.length||v.campaignIds.length>100||v.campaignIds.some(id=>typeof id!=='string'||!/^\d+$/.test(id))||new Set(v.campaignIds).size!==v.campaignIds.length)throw new AppError(400,'Informe de 1 a 100 campanhas distintas.');
  if(!['spend','cpl','frequency'].includes(v.metric)||!['gt','lt'].includes(v.op)||!Number.isFinite(v.threshold)||v.threshold<0)throw new AppError(400,'Condição inválida.');
  if(!['yesterday','last_7d','last_30d'].includes(v.period)||![60,360,1440].includes(v.intervalMinutes)||!Number.isSafeInteger(v.maxRuns)||v.maxRuns<1||v.maxRuns>1000)throw new AppError(400,'Defina período, frequência e limite de 1 a 1.000 verificações.');
  if(!['monitor','budget','audit'].includes(v.action))throw new AppError(400,'Tipo de rotina inválido.');
  if(v.action==='audit'&&(v.campaignIds.length>20||!Number.isSafeInteger(v.maxAiCalls)||v.maxAiCalls<1||v.maxAiCalls>100))throw new AppError(400,'Informe até 20 campanhas e limite de 1 a 100 chamadas de IA.');
  let budget;
  if(v.action==='budget'){
    const b=v.budget;
    if(!b||!Number.isInteger(b.percent)||!b.percent||Math.abs(b.percent)>20||!['maxDailyMinor','maxChangeMinor','maxTotalChangeMinor'].every(k=>Number.isSafeInteger(b[k])&&b[k]>0&&b[k]<=100000000)||!['BRL','USD','EUR'].includes(b.currency)||v.campaignIds.length>5)throw new AppError(400,'Informe até 5 campanhas, percentual de até 20%, moeda BRL/USD/EUR e os três tetos de orçamento.');
    budget={percent:b.percent,currency:b.currency,maxDailyMinor:b.maxDailyMinor,maxChangeMinor:b.maxChangeMinor,maxTotalChangeMinor:b.maxTotalChangeMinor};
  }
  return {name:v.name.trim(),campaignIds:v.campaignIds,metric:v.metric,op:v.op,threshold:v.threshold,period:v.period,intervalMinutes:v.intervalMinutes,maxRuns:v.maxRuns,action:v.action,...(budget?{budget}:{}),...(v.action==='audit'?{maxAiCalls:v.maxAiCalls}:{})};
}
export function evaluateAutomation(value,rows){
  const selected=rows.filter(r=>value.campaignIds.includes(r.id));
  const missing=value.campaignIds.filter(id=>!selected.some(r=>r.id===id));
  const items=selected.map(r=>{
    const observed=value.metric==='cpl'?(Number.isFinite(r.leads)&&r.leads>0&&Number.isFinite(r.spend)?r.spend/r.leads:null):r[value.metric];
    const valid=Number.isFinite(observed);
    return {id:r.id,name:r.name,observed:valid?observed:null,matched:valid&&(value.op==='gt'?observed>value.threshold:observed<value.threshold),reason:valid?'Condição comparada com a referência salva.':'Métrica indisponível; campanha não selecionada.',start:r.start||null,end:r.end||null};
  });
  return {items,missing,matched:items.filter(i=>i.matched).length,message:'Monitoramento concluído. Nenhum anúncio alterado e nenhuma IA cobrada.'};
}
export function createAutomationWorker({store,meta,budgetEnabled=false,auditor=null,assertMember=async()=>{throw new AppError(503,'Verificação de acesso recorrente não configurada.');},now=Date.now}){
  return {async tick(){
    const run=store.claimAutomation(now());if(!run)return null;
    try{
      const connection=store.get(run.owner);
      if(!connection||connection.expires<=now()||connection.account!==run.account)throw new AppError(409,'Conexão inválida.');
      if(!store.automationStillAuthorized(run))return store.finishAutomation(run,'cancelled',{},now());
      const catalog=await meta.assets(connection.token,run.account,run.rule.value.period,'campaign');
      const current=store.get(run.owner);
      if(!current||current.token!==connection.token||current.account!==run.account||current.expires<=now())throw new AppError(409,'Conexão alterada.');
      const result=evaluateAutomation(run.rule.value,catalog.rows);
      if(run.rule.value.action==='audit'){
        await assertMember(run.owner);
        if(!auditor||result.missing.length)throw new AppError(409,'Auditoria ou fonte indisponível.');
        const ids=result.items.filter(i=>i.matched).map(i=>i.id);
        if(!ids.length){store.finishAutomation(run,'succeeded',{...result,message:'Nenhuma campanha atingiu a condição. Nenhuma chamada de IA.'},now());return run.id;}
        const workspace=store.workspace(run.owner,run.account),accounts=await meta.accounts(connection.token),accountInfo=accounts.find(a=>a.id===run.account);
        if(!accountInfo)throw new AppError(403,'Conta indisponível.');
        const credentialRevision=run.rule.value.authorization?.credentialRevision;
        const assertAuthorized=()=>{
          const c=store.get(run.owner);
          if(!credentialRevision||!store.automationStillAuthorized(run)||!c||c.account!==run.account||c.token!==connection.token||c.expires<=now()||store.aiCredential(run.owner)?.revision!==credentialRevision||store.workspace(run.owner,run.account).revision!==workspace.revision)throw new AppError(409,'Autorização, chave ou contexto alterado.');
        };
        const analyzed=await auditor.analyze(run.owner,run.account,auditSnapshot({rows:catalog.rows,workspace,period:run.rule.value.period,campaignIds:ids,accountInfo}),assertAuthorized,{credentialRevision,beforePaid:async id=>{await assertMember(run.owner);assertAuthorized();store.reserveAutomationAi(run,id,connection.token,credentialRevision,now());}});
        store.finishAutomation(run,'succeeded',{...result,auditId:analyzed.audit.id,reused:analyzed.reused,message:analyzed.reused?'Auditoria compatível reutilizada; nenhuma nova chamada paga.':'Auditoria salva com sua OpenAI. Confira a análise na Central de decisões.'},now());return run.id;
      }
      if(run.rule.value.action==='budget'){
        if(!budgetEnabled)throw new AppError(503,'Ajustes recorrentes desabilitados.');
        if(result.missing.length){store.finishAutomation(run,'blocked',result,now());return run.id;}
        const actions=[];
        for(const item of result.items.filter(i=>i.matched)){
          try{
            if(!store.automationStillAuthorized(run))break;
            const actual=await meta.readBudget(connection.token,run.account,'campaign',item.id);
            const selected=store.get(run.owner);if(!selected||selected.token!==connection.token||selected.account!==run.account||selected.expires<=now())throw new AppError(409,'Conexão alterada.');
            const afterMinor=Math.round(actual.dailyBudgetMinor*(1+run.rule.value.budget.percent/100));
            const action=store.reserveAutomationAction(run,item.id,actual.dailyBudgetMinor,afterMinor,actual.currency,now(),connection.token);
            // Reservation is the durable authorization boundary. Never repeat a sent request.
            try{
              await meta.updateDailyBudget(connection.token,run.account,'campaign',item.id,afterMinor);
              const observed=await meta.readBudget(connection.token,run.account,'campaign',item.id);
              const verified=observed.dailyBudgetMinor===afterMinor&&observed.currency===actual.currency;
              store.finishAutomationAction(run.owner,run.account,action.id,verified?'verified':'uncertain',{message:verified?'Orçamento verificado na Meta.':'Valor ainda não confirmado; nenhum reenvio.',observedMinor:observed.dailyBudgetMinor,verifiedAt:now()});
              actions.push({id:action.id,assetId:item.id,status:verified?'verified':'uncertain'});
              if(!verified)break;
            }catch{
              store.finishAutomationAction(run.owner,run.account,action.id,'uncertain',{message:'Envio sem confirmação. Nenhum reenvio automático.'});actions.push({id:action.id,assetId:item.id,status:'uncertain'});break;
            }
          }catch(error){actions.push({assetId:item.id,status:'blocked',message:error instanceof AppError?error.message:'Não foi possível validar este ajuste.'});break;}
        }
        const blocked=actions.some(a=>a.status!=='verified');
        store.finishAutomation(run,blocked?'blocked':'succeeded',{...result,actions,message:'Verificação de orçamento concluída. Confira cada ajuste no histórico; nenhuma IA foi cobrada.'},now());return run.id;
      }
      store.finishAutomation(run,result.missing.length?'blocked':'succeeded',result,now());
    }catch(error){
      store.finishAutomation(run,'blocked',{message:error instanceof AppError?error.message:'Fonte ou conexão indisponível. A rotina foi bloqueada; revise a conexão antes de reativar.'},now());
    }
    return run.id;
  }};
}

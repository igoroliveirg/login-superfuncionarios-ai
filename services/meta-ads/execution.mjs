import {AppError} from './meta.mjs';

export const BUDGET_CONFIRMATION='APLICAR ORÇAMENTO';

export function createExecution({store,meta,enabled=false,now=Date.now}){
  const find=(owner,account,id)=>{
    const draft=store.draft(owner,account,id);
    if(!draft)throw new AppError(404,'Rascunho não encontrado nesta conta.');
    return draft;
  };
  const selected=(owner,account,token)=>{
    const current=store.get(owner);
    if(!current||current.account!==account||current.token!==token||current.expires<=now())throw new AppError(409,'A conexão ou a conta mudou. Nenhuma nova alteração foi enviada.');
  };
  const result=(owner,account,id)=>({draft:find(owner,account,id),execution:store.execution(owner,account,id)});
  async function verify(owner,account,id,token){
    const draft=find(owner,account,id),operation=store.execution(owner,account,id);
    if(!operation)return result(owner,account,id);
    if(['succeeded','failed'].includes(operation.status))return result(owner,account,id);
    // An active request owns preflight/sending for one minute. Never race its state transitions.
    if(['checking','sending'].includes(operation.status)&&now()-operation.updated<60000)return result(owner,account,id);
    if(operation.status==='checking'){
      store.finishExecution(owner,account,id,'failed',{message:'A validação foi interrompida antes do envio. Prepare uma nova proposta.'},['checking']);
      return result(owner,account,id);
    }
    try{
      selected(owner,account,token);
      const observed=await meta.readBudget(token,account,draft.proposal.level,draft.proposal.assetId);
      if(observed.currency!==draft.proposal.currency)throw new AppError(409,'A moeda atual difere da proposta.');
      if(observed.dailyBudgetMinor===draft.proposal.afterMinor){
        store.finishExecution(owner,account,id,'succeeded',{message:'O valor proposto foi verificado na Meta.',observedMinor:observed.dailyBudgetMinor,verifiedAt:new Date(now()).toISOString()},['sending','uncertain']);
      }else{
        store.finishExecution(owner,account,id,'uncertain',{message:'A Meta ainda não apresenta o valor proposto. Não houve reenvio automático.',observedMinor:observed.dailyBudgetMinor,verifiedAt:new Date(now()).toISOString()},['sending','uncertain']);
      }
    }catch{
      store.finishExecution(owner,account,id,'uncertain',{message:'Não foi possível verificar o valor na Meta. Confira a conexão e consulte novamente.'},['sending','uncertain']);
    }
    return result(owner,account,id);
  }
  return {
    enabled,
    async applyBudget(owner,account,token,input){
      if(!enabled)throw new AppError(503,'Execução de orçamento ainda não habilitada neste ambiente.');
      if(input.confirmation!==BUDGET_CONFIRMATION||!Number.isSafeInteger(input.revision)||input.revision<1)throw new AppError(400,'Confirme explicitamente a versão revisada do orçamento.');
      const draft=find(owner,account,input.id);
      if(draft.proposal.kind!=='daily_budget')throw new AppError(400,'Este rascunho não é um ajuste de orçamento.');
      const previous=store.execution(owner,account,input.id);
      if(previous){
        if(previous.approvedRevision!==input.revision)throw new AppError(409,'A confirmação não corresponde à versão executada.');
        return result(owner,account,input.id);
      }
      selected(owner,account,token);
      const claimed=store.beginExecution(owner,account,input.id,input.revision);
      if(!claimed.started)return result(owner,account,input.id);
      const proposal=draft.proposal;
      try{
        const actual=await meta.readBudget(token,account,proposal.level,proposal.assetId);
        if(actual.currency!==proposal.currency||actual.dailyBudgetMinor!==proposal.beforeMinor)throw new AppError(409,'O orçamento ou a moeda mudou na Meta. Prepare uma proposta com o valor atual.');
        selected(owner,account,token);
      }catch(error){
        store.finishExecution(owner,account,input.id,'failed',{message:error instanceof AppError?error.message:'Não foi possível validar o orçamento antes do envio.'},['checking']);
        return result(owner,account,input.id);
      }
      try{if(!store.markSending(owner,account,input.id))throw new AppError(409,'A proposta não está mais disponível para execução.');}
      catch(error){store.finishExecution(owner,account,input.id,'failed',{message:error instanceof AppError?error.message:'Não foi possível autorizar o envio.'},['checking']);return result(owner,account,input.id);}
      try{
        await meta.updateDailyBudget(token,account,proposal.level,proposal.assetId,proposal.afterMinor);
        const observed=await meta.readBudget(token,account,proposal.level,proposal.assetId);
        if(observed.currency===proposal.currency&&observed.dailyBudgetMinor===proposal.afterMinor){
          store.finishExecution(owner,account,input.id,'succeeded',{message:'O valor proposto foi verificado na Meta.',observedMinor:observed.dailyBudgetMinor,verifiedAt:new Date(now()).toISOString()},['sending']);
        }else{
          store.finishExecution(owner,account,input.id,'uncertain',{message:'A Meta recebeu a solicitação, mas o valor ainda não foi confirmado. Consulte o resultado antes de agir novamente.'},['sending']);
        }
      }catch{
        // Even an HTTP error after transmission may follow a committed write. Do not retry it.
        store.finishExecution(owner,account,input.id,'uncertain',{message:'O envio ficou sem confirmação. Não houve reenvio. Use Verificar na Meta.'},['sending']);
      }
      return result(owner,account,input.id);
    },
    verify
  };
}

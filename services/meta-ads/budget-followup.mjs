import {AppError} from './meta.mjs';
import {measurement} from './workspace.mjs';

const day=(instant,timezone)=>new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(instant));
const shift=(date,n)=>new Date(Date.parse(date+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
export function followupWindow(execution,timezone,now=Date.now()){
  if(execution?.status!=='succeeded')throw new AppError(409,'Aguarde a confirmação do ajuste na Meta.');
  if(!timezone)throw new AppError(422,'Fuso da conta indisponível.');
  const verified=Date.parse(execution.result?.verifiedAt);
  if(!Number.isFinite(verified))throw new AppError(422,'Data de confirmação indisponível.');
  const since=shift(day(verified,timezone),1),yesterday=shift(day(now,timezone),-1);
  if(since>yesterday)return null;
  return {since,until:yesterday<shift(since,29)?yesterday:shift(since,29)};
}
export function followupSnapshot(proposal,row,range,now=Date.now()){
  if(!row||row.start!==range.since||row.end!==range.until)throw new AppError(422,'A Meta ainda não informou o período completo deste item.');
  const baseline=proposal.baseline||null;
  return {at:new Date(now).toISOString(),start:range.since,end:range.until,spend:row.spend??null,
    measurement:measurement(row,baseline?.measurement?.goal||null),baseline,
    limitation:'Leitura dos primeiros 30 dias completos após a confirmação, no fuso da conta. O dia da mudança é excluído. Períodos podem ter durações diferentes; mudanças externas, público e atribuição também afetam os resultados. Não comprova efeito causado pelo orçamento.'};
}

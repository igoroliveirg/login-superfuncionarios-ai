import {AppError} from './meta.mjs';

const clean=value=>typeof value==='string'?value.trim().toLowerCase():'';
const metaSources=new Set(['meta','facebook','instagram','fb','ig','facebook_ads','instagram_ads','meta_ads','fb_ads','ig_ads']);
const datePattern=/^\d{4}-\d{2}-\d{2}$/;
const dayAfter=date=>new Date(Date.parse(date+'T00:00:00Z')+86400000).toISOString().slice(0,10);
function validDate(date){const parsed=new Date(date+'T00:00:00Z');return typeof date==='string'&&datePattern.test(date)&&Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===date;}
function dateInZone(value,formatter){
  if(!value)return null;
  const parsed=new Date(value);if(!Number.isFinite(parsed.getTime()))return null;
  const parts=Object.fromEntries(formatter.formatToParts(parsed).map(p=>[p.type,p.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

// Catalog aliases must come from the trusted CRM campaign registry, never fuzzy name matching.
// Keep the full registry here: a name reused in two accounts is ambiguous in both.
export function campaignAttribution(catalog){
  const index=new Map();
  for(const row of catalog){
    if(!/^\d+$/.test(row.campaignId)||!/^act_\d+$/.test(row.account))throw new AppError(502,'O catálogo comercial contém uma campanha inválida.');
    for(const value of [row.campaignId,...(row.aliases||[])]){
      const key=clean(value);if(!key)continue;
      const targets=index.get(key)||new Map();targets.set(row.account+':'+row.campaignId,{account:row.account,campaignId:row.campaignId});index.set(key,targets);
    }
  }
  return lead=>{
    // A later touch must not silently replace acquisition or borrow fields from it.
    const hasFirst=Boolean(clean(lead.first_utm_source)||clean(lead.first_utm_campaign));
    const source=clean(hasFirst?lead.first_utm_source:lead.utm_source);
    const campaign=clean(hasFirst?lead.first_utm_campaign:lead.utm_campaign);
    const method=hasFirst?'first_touch':'legacy_acquisition';
    if(!metaSources.has(source))return {state:source?'other_source':'missing_source',method};
    if(!campaign)return {state:'missing_campaign',method};
    const targets=index.get(campaign);
    if(!targets?.size)return {state:'unmapped_campaign',method};
    if(targets.size!==1)return {state:'ambiguous_campaign',method};
    return {state:'attributed',method,...targets.values().next().value};
  };
}

function validateWindow(window){
  if(!window||!validDate(window.start)||!validDate(window.endExclusive)||window.start>=window.endExclusive||Date.parse(window.endExclusive)-Date.parse(window.start)>366*86400000)throw new AppError(400,'Período comercial inválido.');
  try{return new Intl.DateTimeFormat('en-US',{timeZone:window.timeZone,year:'numeric',month:'2-digit',day:'2-digit'});}catch{throw new AppError(400,'Fuso comercial inválido.');}
}
function workingDaysAfter(start,end,weekdays,limit){
  let count=0;
  // Exclude acquisition day: a lead arriving at 23:59 has not had one working day.
  for(let date=dayAfter(start);date<=end&&count<limit;date=dayAfter(date))if(weekdays.includes(new Date(date+'T12:00:00Z').getUTCDay()))count++;
  return count;
}
function bucket(){return {leads:0,qualified:0,matureQualified:0,immatureQualified:0,matureQualifiedMeetings:0,matureQualifiedBuyers:0,cohortMeetings:0,cohortBuyers:0,cohortRevenueMinor:0,meetingsPerformed:0,paidPayments:0,buyers:0,revenueMinor:0};}

/** Aggregate a complete, authorized, contact-filtered CRM snapshot on the server.
 * Never expose the snapshot itself to the browser. Events include their lead's acquisition
 * record even when that lead was created outside the selected reporting window.
 */
export function commercialReport({account,catalog,snapshot,window,calendar,now=new Date()}){
  const formatter=validateWindow(window);
  if(!/^act_\d+$/.test(account))throw new AppError(400,'Conta comercial inválida.');
  if(!snapshot||snapshot.complete!==true||!snapshot.contactFilterVersion||!['leads','meetings','payments'].every(key=>Array.isArray(snapshot[key])))throw new AppError(502,'A consulta comercial está incompleta. Os valores não foram substituídos por zero.');
  if(!calendar||!Array.isArray(calendar.weekdays)||!calendar.weekdays.length||calendar.weekdays.some(day=>!Number.isInteger(day)||day<0||day>6)||!Number.isInteger(calendar.maturationDays)||calendar.maturationDays<0||calendar.maturationDays>60)throw new AppError(400,'Calendário comercial inválido.');
  const today=dateInZone(now,formatter);if(!today)throw new AppError(400,'Data de consulta inválida.');
  const lastCompletedDay=new Date(Date.parse(today+'T00:00:00Z')-86400000).toISOString().slice(0,10);
  const asOf=new Date(now).toISOString(),inside=date=>date&&date>=window.start&&date<window.endExclusive;
  const attribute=campaignAttribution(catalog),leads=new Map(),campaigns=new Map();
  const coverage={acquisitionLeads:0,attributedToAccount:0,attributedElsewhere:0,unresolved:0,otherSource:0,excludedArchived:0,reasons:{},firstTouch:0,legacyAcquisition:0};
  const unassigned={meetingsPerformed:0,paidPayments:0,revenueMinor:0};
  const ensure=id=>{if(!campaigns.has(id))campaigns.set(id,{campaignId:id,...bucket(),cohortMeetingLeads:new Set(),cohortBuyerLeads:new Set(),buyerLeads:new Set(),matureMeetingLeads:new Set(),matureBuyerLeads:new Set()});return campaigns.get(id);};
  for(const lead of snapshot.leads){
    if(!lead.id||leads.has(lead.id))throw new AppError(502,'A consulta comercial contém leads duplicados ou inválidos.');
    const acquired=dateInZone(lead.created_at,formatter);
    if(!acquired)throw new AppError(502,'A consulta comercial contém uma data de aquisição inválida.');
    const archived=Boolean(lead.archived_at),attribution=attribute(lead),inCohort=inside(acquired);
    leads.set(lead.id,{lead,acquired,archived,attribution,inCohort});
    if(archived){if(inCohort)coverage.excludedArchived++;continue;}
    if(inCohort){
      coverage.acquisitionLeads++;
      if(attribution.state==='attributed')coverage[attribution.account===account?'attributedToAccount':'attributedElsewhere']++;
      else if(attribution.state==='other_source')coverage.otherSource++;
      else{coverage.unresolved++;coverage.reasons[attribution.state]=(coverage.reasons[attribution.state]||0)+1;}
    }
    if(attribution.state!=='attributed'||attribution.account!==account||!inCohort)continue;
    coverage[attribution.method==='first_touch'?'firstTouch':'legacyAcquisition']++;
    const row=ensure(attribution.campaignId);row.leads++;
    if(lead.qualification_status==='qualified'){
      row.qualified++;
      // Cap work to the threshold; historical leads need no day-by-day lifetime scan.
      const mature=calendar.maturationDays===0||workingDaysAfter(acquired,lastCompletedDay,calendar.weekdays,calendar.maturationDays)>=calendar.maturationDays;
      leads.get(lead.id).matureQualified=mature;
      row[mature?'matureQualified':'immatureQualified']++;
    }
  }
  const seenMeetings=new Set(),seenPayments=new Set();
  for(const meeting of snapshot.meetings){
    if(!meeting.id||seenMeetings.has(meeting.id))throw new AppError(502,'A consulta comercial contém reuniões duplicadas ou inválidas.');
    seenMeetings.add(meeting.id);if(meeting.status!=='showed')continue;
    const date=dateInZone(meeting.starts_at,formatter);if(!date)throw new AppError(502,'Uma reunião realizada está sem data válida.');
    if(new Date(meeting.starts_at)>new Date(now))continue;
    const entry=leads.get(meeting.lead_id);if(entry?.archived)continue;
    if(!entry||entry.attribution.state!=='attributed'){if(inside(date))unassigned.meetingsPerformed++;continue;}
    if(entry.attribution.account!==account)continue;
    const row=ensure(entry.attribution.campaignId);
    if(inside(date))row.meetingsPerformed++;
    if(entry.inCohort)row.cohortMeetingLeads.add(meeting.lead_id);
    if(entry.matureQualified)row.matureMeetingLeads.add(meeting.lead_id);
  }
  for(const payment of snapshot.payments){
    if(!payment.id||seenPayments.has(payment.id))throw new AppError(502,'A consulta comercial contém pagamentos duplicados ou inválidos.');
    seenPayments.add(payment.id);if(payment.status!=='paid')continue;
    if(!Number.isSafeInteger(payment.amount)||payment.amount<0)throw new AppError(502,'Um pagamento possui valor inválido.');
    const paidAt=payment.paid_at||payment.created_at,date=dateInZone(paidAt,formatter);
    if(!date)throw new AppError(502,'Um pagamento está sem data válida.');
    if(new Date(paidAt)>new Date(now))continue;
    const entry=leads.get(payment.lead_id);if(entry?.archived)continue;
    if(!entry||entry.attribution.state!=='attributed'){
      if(inside(date)){unassigned.paidPayments++;unassigned.revenueMinor+=payment.amount;}continue;
    }
    if(entry.attribution.account!==account)continue;
    const row=ensure(entry.attribution.campaignId);
    if(inside(date)){row.paidPayments++;row.revenueMinor+=payment.amount;row.buyerLeads.add(payment.lead_id);}
    if(entry.inCohort){row.cohortRevenueMinor+=payment.amount;row.cohortBuyerLeads.add(payment.lead_id);}
    if(entry.matureQualified)row.matureBuyerLeads.add(payment.lead_id);
  }
  const rows=[...campaigns.values()].map(({cohortMeetingLeads,cohortBuyerLeads,buyerLeads,matureMeetingLeads,matureBuyerLeads,...row})=>({...row,cohortMeetings:cohortMeetingLeads.size,cohortBuyers:cohortBuyerLeads.size,buyers:buyerLeads.size,matureQualifiedMeetings:matureMeetingLeads.size,matureQualifiedBuyers:matureBuyerLeads.size}));
  rows.sort((a,b)=>a.campaignId.localeCompare(b.campaignId));
  const totals=bucket();for(const row of rows)for(const key of Object.keys(totals))totals[key]+=row[key];
  return {account,window,asOf,currency:'BRL',rows,totals,coverage,unassigned,
    definitions:{attribution:'Primeiro toque registrado; campos de aquisição legados somente quando o primeiro toque está ausente. Sem mistura com o último toque.',cohort:'Leads capturados no período; qualificação atual e resultados vinculados até a consulta.',activity:'Reuniões realizadas pela data marcada e pagamentos pagos pela data de recebimento; podem pertencer a leads capturados antes do período.',coverage:'População do CRM autorizado, antes do recorte por conta. Registros sem vínculo não são atribuídos à conta selecionada.',contactFilter:snapshot.contactFilterVersion,maturation:'Dias de atendimento completos após o dia da aquisição. O dia atual, ainda em andamento, não conta.'}};
}

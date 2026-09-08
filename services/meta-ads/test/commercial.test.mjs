import test from 'node:test';
import assert from 'node:assert/strict';
import {campaignAttribution,commercialReport} from '../commercial.mjs';

const catalog=[{account:'act_1',campaignId:'123',aliases:['imersao', 'shared']},{account:'act_2',campaignId:'456',aliases:['shared']}];
const lead=(id,extra={})=>({id,created_at:'2026-08-21T18:00:00Z',first_utm_source:'facebook',first_utm_campaign:'123',qualification_status:'qualified',...extra});
function report(extra={}){return commercialReport({account:'act_1',catalog,window:{start:'2026-08-21',endExclusive:'2026-08-25',timeZone:'America/Sao_Paulo'},calendar:{weekdays:[1,2,3,4,5],maturationDays:1},now:new Date('2026-08-24T23:00:00Z'),snapshot:{complete:true,contactFilterVersion:'fixture-filter-v1',leads:[],meetings:[],payments:[]},...extra});}
const snapshot=(leads,meetings=[],payments=[])=>({complete:true,contactFilterVersion:'fixture-filter-v1',leads,meetings,payments});

test('CRM FacebookAds acquisition is recognized without guessing missing or ambiguous campaigns',()=>{
  const match=campaignAttribution(catalog);
  const input=lead('crm',{first_utm_source:'FacebookAds',first_utm_campaign:'imersao'});
  assert.equal(match(input).state,'attributed');
  assert.equal(match({...input,first_utm_campaign:null}).state,'missing_campaign');
  assert.equal(match({...input,first_utm_campaign:'shared'}).state,'ambiguous_campaign');
  assert.equal(match({...input,first_utm_source:'FacebookAdsOther'}).state,'other_source');
  const data=report({snapshot:snapshot([input])});
  assert.equal(data.totals.qualified,1);
  assert.equal(data.coverage.attributedToAccount,1);
});

test('drilldown reconciles qualified records, scopes accounts, paginates and detects changed data',()=>{
  const leads=Array.from({length:55},(_,i)=>lead('id-'+String(i).padStart(2,'0')));
  leads.push(lead('other',{first_utm_campaign:'456'}),lead('archived',{archived_at:'2026-08-24'}),lead('unqualified',{qualification_status:'unqualified'}));
  const input={snapshot:snapshot(leads),recordsRequest:{metric:'qualified',offset:0}};
  const first=report(input);assert.equal(first.value,55);assert.equal(first.total,55);assert.equal(first.items.length,50);assert.equal(first.nextOffset,50);
  assert.ok(!first.items.some(r=>['other','archived','unqualified'].includes(r.id)));
  const second=report({...input,recordsRequest:{metric:'qualified',offset:50,fingerprint:first.fingerprint}});assert.equal(second.items.length,5);assert.equal(second.nextOffset,null);
  assert.throws(()=>report({...input,snapshot:snapshot(leads.slice(1)),recordsRequest:{metric:'qualified',offset:50,fingerprint:first.fingerprint}}),e=>e.status===409);
  assert.throws(()=>report({...input,recordsRequest:{metric:'email',offset:0}}),e=>e.status===400);
  assert.equal('email' in first.items[0],false);
});

test('commercial attribution uses one acquisition touch and rejects ambiguous or guessed links',()=>{
  const match=campaignAttribution(catalog);
  assert.deepEqual(match(lead('1')),{state:'attributed',method:'first_touch',account:'act_1',campaignId:'123'});
  assert.equal(match(lead('1',{first_utm_campaign:'SHARED'})).state,'ambiguous_campaign');
  assert.equal(match(lead('1',{first_utm_campaign:'imersao mais'})).state,'unmapped_campaign');
  assert.equal(match(lead('1',{first_utm_source:'google',last_utm_source:'facebook',last_utm_campaign:'123'})).state,'other_source');
  assert.equal(match(lead('1',{first_utm_campaign:null,utm_campaign:'123'})).state,'missing_campaign');
  assert.equal(match(lead('1',{first_utm_source:null,first_utm_campaign:null,utm_source:'ig',utm_campaign:'imersao'})).method,'legacy_acquisition');
  assert.equal(match(lead('1',{first_utm_source:null,first_utm_campaign:null,last_utm_source:'fb',last_utm_campaign:'123'})).state,'missing_source');
});

test('every cohort and activity drilldown reconciles the corresponding aggregate without duplicating people',()=>{
  const input={now:new Date('2026-08-25T12:00:00Z'),snapshot:snapshot([
    lead('mature'),lead('fresh',{created_at:'2026-08-24T12:00:00Z'}),lead('old',{created_at:'2026-08-01T12:00:00Z'})
  ],[
    {id:'m1',lead_id:'mature',status:'showed',starts_at:'2026-08-24T12:00:00Z'},
    {id:'m2',lead_id:'mature',status:'showed',starts_at:'2026-08-25T10:00:00Z'},
    {id:'m3',lead_id:'fresh',status:'showed',starts_at:'2026-08-24T12:00:00Z'}
  ],[
    {id:'p1',lead_id:'mature',status:'paid',amount:10000,paid_at:'2026-08-24T12:00:00Z'},
    {id:'p2',lead_id:'mature',status:'paid',amount:5000,paid_at:'2026-08-25T10:00:00Z'},
    {id:'p3',lead_id:'old',status:'paid',amount:3000,paid_at:'2026-08-24T12:00:00Z'}
  ])};
  const aggregate=report(input);
  for(const [metric,value] of Object.entries(aggregate.totals)){
    const details=report({...input,recordsRequest:{metric,offset:0}});
    assert.equal(details.value,value,metric);
    assert.equal(metric.endsWith('RevenueMinor')||metric==='revenueMinor'?details.items.reduce((sum,r)=>sum+r.amountMinor,0):details.total,value,metric);
  }
  assert.equal(aggregate.totals.matureQualified,1);assert.equal(aggregate.totals.immatureQualified,1);
  assert.equal(aggregate.totals.cohortMeetings,2);assert.equal(aggregate.totals.matureQualifiedMeetings,1);
});

test('report separates acquisition cohort, performed meetings, paid receipts and distinct buyers',()=>{
  const result=report({snapshot:snapshot([
    lead('new'),lead('old',{created_at:'2026-08-10T12:00:00Z'}),lead('unmapped',{first_utm_campaign:'missing'}),lead('other',{first_utm_campaign:'456'})
  ],[
    {id:'m1',lead_id:'new',status:'showed',starts_at:'2026-08-24T13:00:00Z'},
    {id:'m2',lead_id:'new',status:'showed',starts_at:'2026-08-24T14:00:00Z'},
    {id:'m3',lead_id:'old',status:'showed',starts_at:'2026-08-24T15:00:00Z'},
    {id:'m4',lead_id:'new',status:'no_show',starts_at:'2026-08-24T16:00:00Z'},
    {id:'m5',lead_id:'unmapped',status:'showed',starts_at:'2026-08-24T17:00:00Z'}
  ],[
    {id:'p1',lead_id:'new',status:'paid',amount:10000,paid_at:'2026-08-24T12:00:00Z'},
    {id:'p2',lead_id:'new',status:'paid',amount:5000,paid_at:'2026-08-24T13:00:00Z'},
    {id:'p3',lead_id:'old',status:'paid',amount:20000,created_at:'2026-08-24T12:00:00Z'},
    {id:'p4',lead_id:null,status:'paid',amount:30000,paid_at:'2026-08-24T12:00:00Z'},
    {id:'p5',lead_id:'new',status:'refunded',amount:40000,created_at:'2026-08-24T12:00:00Z'},
    {id:'p6',lead_id:'other',status:'paid',amount:90000,paid_at:'2026-08-24T12:00:00Z'}
  ])});
  assert.equal(result.totals.leads,1);assert.equal(result.totals.qualified,1);
  assert.equal(result.totals.meetingsPerformed,3);assert.equal(result.totals.cohortMeetings,1);
  assert.equal(result.totals.paidPayments,3);assert.equal(result.totals.buyers,2);assert.equal(result.totals.cohortBuyers,1);
  assert.equal(result.totals.revenueMinor,35000);assert.equal(result.totals.cohortRevenueMinor,15000);
  assert.equal(result.coverage.attributedElsewhere,1);assert.equal(result.coverage.unresolved,1);
  assert.deepEqual(result.unassigned,{meetingsPerformed:1,paidPayments:1,revenueMinor:30000});
  assert.deepEqual(result.general,{revenueMinor:155000,paidPayments:5});
  assert.equal(JSON.stringify(result).includes('"lead_id"'),false);
});

test('BRT boundaries and weekend maturation do not judge fresh leads as mature',()=>{
  const base=snapshot([lead('friday'),lead('sunday',{created_at:'2026-08-24T02:00:00Z'}),lead('monday',{created_at:'2026-08-24T12:00:00Z'}),lead('outside',{created_at:'2026-08-21T02:59:59Z'})]);
  const onMonday=report({snapshot:base});
  assert.equal(onMonday.totals.leads,3);assert.equal(onMonday.totals.matureQualified,0);assert.equal(onMonday.totals.immatureQualified,3);
  const onTuesday=report({snapshot:base,now:new Date('2026-08-25T12:00:00Z')});
  assert.equal(onTuesday.totals.matureQualified,2);assert.equal(onTuesday.totals.immatureQualified,1);
  const onSunday=report({snapshot:snapshot([lead('friday')]),now:new Date('2026-08-23T23:00:00Z')});
  assert.equal(onSunday.totals.matureQualified,0);assert.equal(onSunday.totals.immatureQualified,1);
});

test('cohort outcomes after the acquisition window remain distinct from activity in that window',()=>{
  const result=report({window:{start:'2026-08-21',endExclusive:'2026-08-22',timeZone:'America/Sao_Paulo'},snapshot:snapshot([lead('1')],[{id:'m1',lead_id:'1',status:'showed',starts_at:'2026-08-24T12:00:00Z'}],[{id:'p1',lead_id:'1',status:'paid',amount:10000,paid_at:'2026-08-24T12:00:00Z'}])});
  assert.equal(result.totals.meetingsPerformed,0);assert.equal(result.totals.cohortMeetings,1);
  assert.equal(result.totals.revenueMinor,0);assert.equal(result.totals.cohortRevenueMinor,10000);
  assert.equal(result.general.revenueMinor,0);
});

test('missing or duplicated source data is an error, not an empty successful report',()=>{
  assert.throws(()=>report({snapshot:{...snapshot([]),complete:false}}),e=>e.status===502);
  assert.throws(()=>report({snapshot:snapshot([lead('1'),lead('1')])}),e=>e.status===502);
  assert.throws(()=>report({snapshot:snapshot([lead('1',{created_at:'invalid'})])}),e=>e.status===502);
  assert.throws(()=>report({window:{start:'2026-99-99',endExclusive:'2027-01-01'}}),e=>e.status===400);
  assert.equal(report().totals.leads,0);
  const archived=report({snapshot:snapshot([lead('1',{archived_at:'2026-08-24T00:00:00Z'})])});
  assert.equal(archived.totals.leads,0);assert.equal(archived.coverage.excludedArchived,1);
});

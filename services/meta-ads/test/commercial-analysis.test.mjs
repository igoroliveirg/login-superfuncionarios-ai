import test from 'node:test';
import assert from 'node:assert/strict';
import {commercialReport} from '../commercial.mjs';
import {analyzeCommercial} from '../commercial-analysis.mjs';
import {defaultWorkspace,validateWorkspace} from '../workspace.mjs';

const window={start:'2026-08-17',endExclusive:'2026-08-25',timeZone:'America/Sao_Paulo'};
const workspace=()=>({...defaultWorkspace(),minResults:2,calendar:{weekdays:[1,2,3,4,5],maturationDays:1},commercial:{enabled:true,targetQualifiedCost:100,minMeetingRate:75,minSaleRate:50}});
const asset=(extra={})=>({id:'123',name:'Imersão',objective:'OUTCOME_LEADS',status:'ACTIVE',spend:1000,start:window.start,end:'2026-08-24',...extra});
const lead=(id,extra={})=>({id,created_at:'2026-08-21T12:00:00Z',qualification_status:'qualified',first_utm_source:'fb',first_utm_campaign:'123',...extra});
function report(leads=[lead('a'),lead('b')],extra={}){
  return commercialReport({account:'act_1',catalog:[{account:'act_1',campaignId:'123',aliases:[]}],window,calendar:workspace().calendar,now:new Date('2026-08-25T12:00:00Z'),snapshot:{complete:true,contactFilterVersion:'fixture',leads,meetings:[],payments:[],...extra}});
}
const analyze=(extra={})=>analyzeCommercial({report:report(),campaigns:[asset()],currency:'BRL',workspace:workspace(),period:'last_7d',...extra});

test('activity costs use performed meetings and distinct paying leads, never scheduled meetings or payment count',()=>{
  const data=report([lead('a'),lead('b')],{
    meetings:[{id:'m1',lead_id:'a',status:'showed',starts_at:'2026-08-24T15:00:00Z'},{id:'m2',lead_id:'b',status:'scheduled',starts_at:'2026-08-24T15:00:00Z'}],
    payments:[1,2].map(id=>({id:'p'+id,lead_id:'a',status:'paid',amount:10000,paid_at:'2026-08-24T15:00:00Z'}))
  });
  const row=analyze({report:data}).rows[0];
  assert.equal(row.meetingCost,1000);assert.equal(row.customerCost,1000);
  assert.equal(row.qualifiedCost,500);
  for(const options of [{currency:'USD'},{campaigns:[asset({start:'2026-08-18'})]},{campaigns:null},{report:report()}]){
    const missing=analyze({report:data,...options}).rows[0];
    assert.equal(missing.meetingCost,null);assert.equal(missing.customerCost,null);
  }
  const zero=analyze({report:data,campaigns:[asset({spend:0})]}).rows[0];
  assert.equal(zero.meetingCost,0);assert.equal(zero.customerCost,0);
});

test('commercial references default off, validate strictly and keep old saved settings compatible',()=>{
  assert.equal(defaultWorkspace().commercial.enabled,false);
  const old=workspace();delete old.commercial;
  assert.deepEqual(validateWorkspace(old).commercial,defaultWorkspace().commercial);
  for(const change of [{enabled:'yes'},{minMeetingRate:101},{minSaleRate:-1},{targetQualifiedCost:'100'}])assert.throws(()=>validateWorkspace({...workspace(),commercial:{...workspace().commercial,...change}}));
  assert.equal(analyze({workspace:defaultWorkspace()}).recommendations.length,0);
});

test('qualified cost requires explicit target, enough known qualified results and matching BRL period',()=>{
  const result=analyze();assert.equal(result.rows[0].qualifiedCost,500);
  assert.equal(result.recommendations[0].kind,'qualified_cost');
  assert.equal(result.recommendations[0].reference,100);
  for(const options of [{currency:'USD'},{campaigns:[asset({start:'2026-08-18'})]},{campaigns:[asset({spend:null})]},{campaigns:null}]){
    const output=analyze(options);assert.equal(output.rows[0].qualifiedCost,null);
    assert.equal(output.recommendations.some(r=>r.kind==='qualified_cost'),false);
  }
  assert.equal(analyze({report:report([lead('a')])}).recommendations.length,0);
  assert.equal(analyze({campaigns:[asset({objective:'OUTCOME_AWARENESS'})]}).recommendations.length,0);
  assert.equal(analyze({campaigns:[asset({status:'PAUSED'})]}).recommendations.length,0);
  const noTargets=workspace();noTargets.commercial={enabled:true,targetQualifiedCost:null,minMeetingRate:null,minSaleRate:null};
  assert.equal(analyze({workspace:noTargets}).recommendations.length,0);
});

test('mature qualified rates exclude fresh leads, unqualified leads and repeated meetings/payments',()=>{
  const data=report([lead('a'),lead('b'),lead('fresh',{created_at:'2026-08-24T12:00:00Z'}),lead('unqualified',{qualification_status:'unqualified'})],{
    meetings:['a','a','fresh','unqualified'].map((id,i)=>({id:'m'+i,lead_id:id,status:'showed',starts_at:'2026-08-24T15:00:00Z'})),
    payments:['a','a','fresh','unqualified'].map((id,i)=>({id:'p'+i,lead_id:id,status:'paid',amount:10000,paid_at:'2026-08-24T15:00:00Z'}))
  });
  assert.equal(data.totals.matureQualified,2);assert.equal(data.totals.immatureQualified,1);
  assert.equal(data.totals.cohortMeetings,3);assert.equal(data.totals.matureQualifiedMeetings,1);assert.equal(data.totals.matureQualifiedBuyers,1);
  const value=workspace();value.commercial.targetQualifiedCost=null;
  const result=analyze({report:data,workspace:value});
  assert.equal(result.rows[0].meetingRate,50);assert.equal(result.rows[0].saleRate,50);
  assert.equal(result.recommendations.length,1);assert.equal(result.recommendations[0].kind,'qualified_meeting');
  assert.match(result.recommendations[0].evidence,/1 de 2/);
});

test('weekend contacts never generate conversion alerts before the configured working days finish',()=>{
  const data=commercialReport({account:'act_1',catalog:[{account:'act_1',campaignId:'123'}],window,calendar:workspace().calendar,now:new Date('2026-08-24T22:00:00Z'),snapshot:{complete:true,contactFilterVersion:'fixture',leads:[lead('friday'),lead('saturday',{created_at:'2026-08-22T12:00:00Z'})],meetings:[],payments:[]}});
  const value=workspace();value.commercial.targetQualifiedCost=null;
  assert.equal(analyze({report:data,workspace:value}).recommendations.length,0);
  assert.equal(data.totals.matureQualified,0);
});

test('unresolved attribution suspends alerts, known other sources do not pollute coverage',()=>{
  const result=analyze({report:report([lead('a'),lead('b'),lead('missing',{first_utm_campaign:'unknown'})])});
  assert.equal(result.recommendations.length,0);assert.ok(result.coveragePercent<90);assert.match(result.explanation,/cobertura/);
  const organic=analyze({report:report([lead('a'),lead('b'),lead('organic',{first_utm_source:'google'})])});
  assert.equal(organic.coveragePercent,100);assert.equal(organic.recommendations.length,1);
});

test('commercial suggestions retain the complete deterministic queue, unique by campaign',()=>{
  const original=report();
  const rows=Array.from({length:5},(_,i)=>({...original.rows[0],campaignId:String(100+i)}));
  const result=analyze({report:{...original,rows},campaigns:rows.map(r=>asset({id:r.campaignId}))});
  assert.equal(result.recommendations.length,5);
  assert.deepEqual(result.recommendations.map(r=>r.assetId),['100','101','102','103','104']);
});

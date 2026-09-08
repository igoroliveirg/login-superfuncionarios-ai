import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createCommercialSource,commercialWindow} from '../crm-source.mjs';
import {createServer,BASE} from '../server.mjs';
import {createStore} from '../store.mjs';
import {defaultWorkspace} from '../workspace.mjs';

const owner='00000000-0000-4000-8000-000000000001';
const config={supabaseUrl:'https://auth.example.test',anon:'public-fixture'};
const window={start:'2026-08-21',endExclusive:'2026-08-25',timeZone:'America/Sao_Paulo'};
const responseFor=(window,ownerId=owner)=>({scope:{owner:ownerId,account:'act_1'},window,asOf:'2026-08-25T12:00:00Z',catalog:[{account:'act_1',campaignId:'123',aliases:[]}],snapshot:{complete:true,currency:'BRL',contactFilterVersion:'crm-contact-filter-v1',leads:[],meetings:[],payments:[]}});

test('commercial periods use account timezone and complete days, including year boundary',()=>{
  assert.deepEqual(commercialWindow('yesterday','America/Sao_Paulo',new Date('2026-01-01T02:00:00Z')),{start:'2025-12-30',endExclusive:'2025-12-31',timeZone:'America/Sao_Paulo'});
  assert.equal(commercialWindow('last_7d','America/Sao_Paulo',new Date('2026-08-25T12:00:00Z')).start,'2026-08-18');
  assert.throws(()=>commercialWindow('last_7d',undefined),e=>e.status===502);
});

test('CRM source forwards the authenticated user to a fixed RPC and verifies returned scope',async()=>{
  const source=createCommercialSource(config,async(url,options)=>{
    assert.equal(url.href,'https://auth.example.test/rest/v1/rpc/sf_meta_commercial_snapshot');
    assert.equal(options.headers.Authorization,'Bearer fixture-session');assert.equal(options.headers.apikey,'public-fixture');
    assert.equal(options.redirect,'error');assert.equal(options.method,'POST');
    assert.deepEqual(JSON.parse(options.body),{p_account:'act_1',p_start:window.start,p_end_exclusive:window.endExclusive,p_timezone:window.timeZone});
    return Response.json(responseFor(window));
  });
  assert.equal((await source.load({authorization:'Bearer fixture-session',owner,account:'act_1',window})).scope.owner,owner);
  const wrong=createCommercialSource(config,async()=>Response.json(responseFor(window,'00000000-0000-4000-8000-000000000002')));
  await assert.rejects(()=>wrong.load({authorization:'Bearer fixture-session',owner,account:'act_1',window}),e=>e.status===502);
});

test('CRM source rejects permissions, invalid response and partial data without returning upstream details',async()=>{
  for(const response of [new Response('private upstream details',{status:403}),new Response('private upstream details',{status:500}),new Response('not json'),Response.json({...responseFor(window),window:{...window,start:'2026-01-01'}})]){
    const source=createCommercialSource(config,async()=>response);
    await assert.rejects(()=>source.load({authorization:'Bearer fixture-session',owner,account:'act_1',window}),e=>e.status>=400&&!e.message.includes('private upstream'));
  }
});

test('authenticated commercial API aggregates the RPC snapshot and isolates account changes',async t=>{
  const store=createStore(':memory:',randomBytes(32).toString('hex'));store.save(owner,'123','private-meta-fixture',Date.now()+86400000);store.select(owner,'act_1');
  const cfg={...config,origin:'http://127.0.0.1'};let calls=0,changeSelection=false,deny=false,failMeta=false,wrongRoasPeriod=false,metaSpend=100,metaCurrency='BRL',paymentAmount=0;
  store.saveWorkspace(owner,'act_1',{...defaultWorkspace(),minResults:1,commercial:{enabled:true,targetQualifiedCost:10,minMeetingRate:null,minSaleRate:null}},0);
  const server=createServer({config:cfg,store,meta:{overview:async()=>{
    if(failMeta)throw Error('private overview failure');
    const span=commercialWindow('last_7d','America/Sao_Paulo');
    return {spend:metaSpend,roas:2.5,start:wrongRoasPeriod?'2020-01-01':span.start,end:new Date(Date.parse(span.endExclusive)-86400000).toISOString().slice(0,10)};
  },accounts:async()=>[{id:'act_1',currency:metaCurrency,timezone:'America/Sao_Paulo'}],assets:async()=>{
    if(failMeta)throw new Error('private Meta failure');
    const span=commercialWindow('last_7d','America/Sao_Paulo');
    return {rows:[{id:'123',name:'Test',objective:'OUTCOME_LEADS',status:'ACTIVE',spend:100,start:span.start,end:new Date(Date.parse(span.endExclusive)-86400000).toISOString().slice(0,10)}]};
  }},fetcher:async(url,options)=>{
    if(String(url).endsWith('/auth/v1/user'))return Response.json({id:owner,email_confirmed_at:'2026-01-01'});
    calls++;assert.equal(options.headers.Authorization,'Bearer fixture-user');
    if(deny)return new Response('sensitive details',{status:403});
    const request=JSON.parse(options.body),data=responseFor({start:request.p_start,endExclusive:request.p_end_exclusive,timeZone:request.p_timezone});
    data.asOf=new Date().toISOString();
    data.snapshot.leads=[{id:'private-lead-id',created_at:request.p_start+'T12:00:00Z',qualification_status:'qualified',first_utm_source:'fb',first_utm_campaign:'123'}];
    if(paymentAmount)data.snapshot.payments=[{id:'payment',lead_id:'private-lead-id',status:'paid',amount:paymentAmount,paid_at:request.p_start+'T13:00:00Z'}];
    if(changeSelection)store.select(owner,'act_2');
    return Response.json(data);
  }});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));cfg.origin=`http://127.0.0.1:${server.address().port}`;t.after(()=>{server.close();store.close();});
  const call=async(query='',authorization='Bearer fixture-user')=>fetch(cfg.origin+BASE+'/api/commercial'+query,{headers:{Authorization:authorization}});
  assert.equal((await call('','')).status,401);assert.equal(calls,0);
  assert.equal((await call('?account=act_2')).status,409);assert.equal(calls,0);
  const success=await call('?account=act_1');assert.equal(success.status,200);const report=await success.json();
  assert.equal(report.totals.qualified,1);assert.equal(report.rows[0].campaignId,'123');
  assert.equal(report.metaRoas,2.5);assert.equal(report.general.revenueMinor,0);
  assert.equal(report.generalRoas.value,0);
  paymentAmount=25000;assert.equal((await(await call()).json()).generalRoas.value,2.5);paymentAmount=0;
  for(const spend of [0,-1,null]){metaSpend=spend;assert.equal((await(await call()).json()).generalRoas.value,null);}metaSpend=100;
  metaCurrency='USD';assert.equal((await(await call()).json()).generalRoas.value,null);metaCurrency='BRL';
  wrongRoasPeriod=true;assert.equal((await(await call()).json()).generalRoas.value,null);wrongRoasPeriod=false;
  wrongRoasPeriod=true;assert.equal((await(await call()).json()).metaRoas,null);wrongRoasPeriod=false;
  assert.equal(report.analysis.rows[0].qualifiedCost,100);assert.equal(report.analysis.recommendations[0].kind,'qualified_cost');
  assert.equal(JSON.stringify(report).includes('private-lead-id'),false);assert.equal(JSON.stringify(report).includes('private-meta-fixture'),false);
  const recordsUrl=cfg.origin+BASE+'/api/commercial-records?metric=qualified';
  assert.equal((await fetch(recordsUrl)).status,401);
  const detail=await(await fetch(recordsUrl,{headers:{Authorization:'Bearer fixture-user'}})).json();
  assert.equal(detail.total,report.totals.qualified);assert.equal(detail.items[0].leadId,'private-lead-id');
  assert.equal((await fetch(recordsUrl+'&account=act_2',{headers:{Authorization:'Bearer fixture-user'}})).status,409);
  failMeta=true;const partial=await(await call()).json();assert.equal(partial.totals.qualified,1);assert.equal(partial.analysis.rows[0].qualifiedCost,null);assert.equal(partial.analysis.recommendations.length,0);failMeta=false;
  deny=true;assert.equal((await call()).status,403);deny=false;
  changeSelection=true;assert.equal((await call()).status,409);
});

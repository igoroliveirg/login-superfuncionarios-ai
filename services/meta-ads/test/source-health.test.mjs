import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createServer,BASE} from '../server.mjs';
import {createStore} from '../store.mjs';

test('commercial API identifies missing installation, hides upstream details and recovers with genuine zero data',async t=>{
  const owner='00000000-0000-4000-8000-000000000001';
  const store=createStore(':memory:',randomBytes(32).toString('hex'));
  store.save(owner,'1','private-meta',Date.now()+60000);store.select(owner,'act_1');
  let mode='missing';
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://crm.example.test',anon:'public-fixture'};
  const server=createServer({config,store,meta:{accounts:async()=>[{id:'act_1',currency:'BRL',timezone:'America/Sao_Paulo'}],assets:async()=>({rows:[]})},fetcher:async(url,options)=>{
    if(String(url).endsWith('/auth/v1/user'))return Response.json({id:owner,email_confirmed_at:'2026-01-01'});
    if(mode==='missing')return Response.json({code:'PGRST202',message:'sensitive schema details'},{status:404});
    const args=JSON.parse(options.body);
    return Response.json({scope:{owner,account:'act_1'},window:{start:args.p_start,endExclusive:args.p_end_exclusive,timeZone:args.p_timezone},asOf:new Date().toISOString(),catalog:[],snapshot:{complete:true,currency:'BRL',contactFilterVersion:'fixture',leads:[],meetings:[],payments:[]}});
  }});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>{server.close();store.close();});
  const query=()=>fetch(`http://127.0.0.1:${server.address().port}${BASE}/api/commercial?account=act_1`,{headers:{Authorization:'Bearer fixture'}});
  const failed=await query(),failure=await failed.json();
  assert.equal(failed.status,503);
  assert.equal(failure.source.status,'setup_required');
  assert.equal(failure.source.name,'CRM');
  assert.equal(failure.totals,undefined);
  assert.doesNotMatch(JSON.stringify(failure),/sensitive|private-meta|PGRST202/);
  mode='ready';
  const recovered=await query(),report=await recovered.json();
  assert.equal(recovered.status,200);
  assert.equal(report.sources.crm.status,'ready');
  assert.equal(report.sources.crm.account,'act_1');
  assert.equal(report.sources.crm.currency,'BRL');
  assert.equal(report.sources.crm.fetchedAt,report.asOf);
  assert.equal(report.totals.qualified,0);
});

for(const scenario of [
  {name:'HTML',response:()=>new Response('<!DOCTYPE html>private upstream'),status:502,state:'invalid_response'},
  {name:'expired CRM session',response:()=>new Response('private upstream',{status:401}),status:401,state:'reauth_required'},
  {name:'missing permission',response:()=>new Response('private upstream',{status:403}),status:403,state:'permission_required'},
  {name:'timeout',response:()=>{throw Error('private upstream');},status:503,state:'unavailable'}
])test('commercial API reports '+scenario.name+' without inventing data',async t=>{
  const owner='00000000-0000-4000-8000-000000000001',store=createStore(':memory:',randomBytes(32).toString('hex'));
  store.save(owner,'1','private-meta',Date.now()+60000);store.select(owner,'act_1');
  const server=createServer({config:{origin:'http://127.0.0.1',supabaseUrl:'https://crm.example.test',anon:'public-fixture'},store,meta:{accounts:async()=>[{id:'act_1',currency:'BRL',timezone:'America/Sao_Paulo'}],assets:async()=>({rows:[]})},fetcher:async url=>String(url).endsWith('/auth/v1/user')?Response.json({id:owner,email_confirmed_at:'2026-01-01'}):scenario.response()});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>{server.close();store.close();});
  const response=await fetch(`http://127.0.0.1:${server.address().port}${BASE}/api/commercial?account=act_1`,{headers:{Authorization:'Bearer fixture'}}),data=await response.json();
  assert.equal(response.status,scenario.status);assert.equal(data.source.status,scenario.state);assert.equal(data.totals,undefined);
  assert.doesNotMatch(JSON.stringify(data),/private|DOCTYPE|Unexpected token/);
});

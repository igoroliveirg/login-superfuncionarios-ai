import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createStore} from '../store.mjs';
import {createServer,BASE} from '../server.mjs';
test('experiment lifecycle captures authorized snapshots, deduplicates and rejects stale or cross-user writes',async t=>{
  const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002';
  const store=createStore(':memory:',randomBytes(32).toString('hex'));for(const id of [a,b]){store.save(id,id,'fixture',Date.now()+60000);store.select(id,'act_1');}
  let leads=5;
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const server=createServer({config,store,fetcher:async(_url,options)=>Response.json({id:options.headers.Authorization==='Bearer b'?b:a,email_confirmed_at:'2026-01-01'}),meta:{assets:async(_token,account,_period,level)=>{
    assert.equal(account,'act_1');return {rows:level==='campaign'?[{id:'10',objective:'OUTCOME_LEADS'}]:[1,2].map(id=>({id:String(id),campaignId:'10',name:'Ad '+id,spend:100,leads,start:'2026-08-01',end:'2026-08-07'}))};
  }}});await new Promise(r=>server.listen(0,'127.0.0.1',r));config.origin=`http://127.0.0.1:${server.address().port}`;t.after(()=>{server.close();store.close();});
  const call=(body,who='a',path='experiments')=>fetch(config.origin+BASE+'/api/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+who,Origin:config.origin,'Content-Type':'application/json'},body:body?JSON.stringify({account:'act_1',...body}):undefined});
  const input={operation:'create',requestId:'experiment-request-001',adId:'1',variantId:'2',hypothesis:'Outra abertura pode melhorar o resultado',criterion:'Comparar custo após a amostra',minResults:10};
  const first=await call(input);assert.equal(first.status,201);const created=(await first.json()).experiment;assert.equal(created.baseline.original.measurement.result,5);
  assert.equal((await(await call(input)).json()).experiment.id,created.id);assert.equal((await(await call(null)).json()).experiments.length,1);
  assert.equal((await call({...input,hypothesis:'Pedido diferente'})).status,409);
  assert.equal((await call({...input,requestId:'experiment-request-002',variantId:'999'})).status,403);
  assert.equal((await(await call(null,'b')).json()).experiments.length,0);
  assert.equal((await call({operation:'observe',id:created.id,revision:1},'b')).status,409);
  assert.equal((await(await call({operation:'observe',id:created.id,revision:1})).json()).unchanged,true);
  leads=12;const changed=(await(await call({operation:'observe',id:created.id,revision:1})).json()).experiment;
  assert.equal(changed.revision,2);assert.equal(changed.observations.length,1);assert.equal(changed.observations[0].assessment.enough,true);assert.equal(changed.observations[0].assessment.overlapping,true);
  assert.equal((await call({operation:'observe',id:created.id,revision:1})).status,409);
  store.saveExperiment(a,'act_1',null,{...changed,revision:3,variantId:'999',binding:{baselinePending:true}},2);
  assert.equal((await call({operation:'observe',id:created.id,revision:3})).status,403);
  assert.equal(store.experiments(a,'act_1')[0].binding.baselinePending,true);
  store.saveExperiment(a,'act_1',null,{...changed,revision:4,binding:{baselinePending:true}},3);
  const baseline=await(await call({operation:'observe',id:created.id,revision:4})).json();
  assert.equal(baseline.baselineStarted,true);assert.equal(baseline.experiment.binding.baselinePending,false);assert.equal(baseline.experiment.revision,5);
  const closed=await call({operation:'close',id:created.id,revision:5,conclusion:'Sem evidência causal; manter investigação'});assert.equal(closed.status,200);assert.equal((await closed.json()).experiment.status,'closed');
  assert.equal((await call({operation:'observe',id:created.id,revision:6})).status,409);
  await call({},'a','disconnect');store.save(a,a,'fixture',Date.now()+60000);store.select(a,'act_1');assert.equal((await(await call(null)).json()).experiments.length,0);
});

import test from 'node:test';import assert from 'node:assert/strict';import {randomBytes} from 'node:crypto';import {createStore} from '../store.mjs';import {analyzeCampaigns,defaultWorkspace} from '../workspace.mjs';
import {createServer,BASE} from '../server.mjs';
test('authoritative snapshots deduplicate, preserve context and record transactional decision transitions',t=>{
  const store=createStore(':memory:',randomBytes(32).toString('hex'));t.after(()=>store.close());const owner='owner';store.save(owner,'1','fixture',Date.now()+60000);store.select(owner,'act_1');
  const source={id:'cost:1',assetId:'1',cost:50,targetCost:20,source:'Meta Ads',evidence:'Resultado observado'};
  const r=store.rememberRecommendations(owner,'act_1',[source],1,100)[0];store.rememberRecommendations(owner,'act_1',[source],1,200);assert.equal(store.recommendationHistory(owner,'act_1').length,1);assert.equal(store.recommendationHistory(owner,'act_1')[0].lastSeen,200);
  store.saveWorkbench(owner,'act_1',{views:[],decisions:[{key:r.key,status:'dismissed',reason:'Revisar amanhã'}]},0);assert.throws(()=>store.saveWorkbench(owner,'act_1',{views:[],decisions:[]},0));
  store.saveWorkbench(owner,'act_1',{views:[],decisions:[]},1);assert.deepEqual(store.recommendationHistory(owner,'act_1')[0].events.map(e=>e.status),['dismissed','reopened']);
  const other=store.rememberRecommendations(owner,'act_1',[source],2,300)[0];assert.notEqual(r.key,other.key);assert.equal(store.recommendationHistory(owner,'act_1').length,2);assert.equal(store.recommendationHistory('other','act_1').length,0);assert.equal(store.recommendationHistory(owner,'act_2').length,0);
  store.remove(owner);assert.equal(store.recommendationHistory(owner,'act_1').length,0);
});
test('blocked assessments state their missing dependency without manufacturing a recommendation',()=>{
  const rows=[{id:'1',name:'No goal',status:'ACTIVE',spend:100},{id:'2',name:'No data',status:'ACTIVE',objective:'OUTCOME_LEADS',spend:100,leads:null},{id:'3',name:'Small sample',status:'ACTIVE',objective:'OUTCOME_LEADS',spend:100,leads:1}];
  const w={...defaultWorkspace(),goal:'leads',targetCost:10,minResults:5};const a=analyzeCampaigns(rows,w,'last_7d');assert.equal(a.recommendations.length,0);assert.deepEqual(a.blocked.map(r=>r.dependency),['goal','data','sample']);
  assert.equal(analyzeCampaigns([rows[2]],{...w,targetCost:null},'last_7d').blocked[0].dependency,'reference');
});
test('HTTP links only current authoritative evidence, preserves origin through edits and reports confirmed execution',async t=>{
  const owner='11111111-1111-4111-8111-111111111111',store=createStore(':memory:',randomBytes(32).toString('hex'));t.after(()=>store.close());store.save(owner,'1','fixture',Date.now()+60000);store.select(owner,'act_1');store.saveWorkspace(owner,'act_1',{...defaultWorkspace(),goal:'leads',targetCost:10,minResults:5},0);
  let spend=1000,budget=10000,writes=0;const config={origin:'http://127.0.0.1',budgetExecution:true,supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const server=createServer({store,config,meta:{accounts:async()=>[{id:'act_1',currency:'BRL',timezone:'America/Sao_Paulo'}],overview:async()=>({spend}),assets:async()=>({rows:[{id:'1',name:'Campanha',status:'ACTIVE',objective:'OUTCOME_LEADS',dailyBudget:budget/100,spend,leads:10,start:'2026-09-01',end:'2026-09-04'}]}),readBudget:async()=>({currency:'BRL',dailyBudgetMinor:budget}),updateDailyBudget:async(_t,_a,_l,_id,value)=>{writes++;budget=value;}},fetcher:async()=>Response.json({id:owner,email_confirmed_at:'2026-01-01'})});await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>server.close());config.origin=`http://127.0.0.1:${server.address().port}`;
  const call=async(path,payload)=>{const response=await fetch(config.origin+BASE+'/api/'+path,{method:payload?'POST':'GET',headers:{Authorization:'Bearer fixture',Origin:config.origin,'Content-Type':'application/json'},body:payload?JSON.stringify({account:'act_1',...payload}):undefined});return {status:response.status,data:await response.json()};};
  const rec=(await call('today')).data.recommendations[0],input={requestId:'linked-review-fixture-0001',level:'campaign',assetId:'1',amount:80,reason:'Revisão',recommendationKey:rec.key,sourceRecommendation:{snapshot:{spend:0}}};
  spend=2000;assert.equal((await call('drafts',input)).status,409);spend=1000;assert.equal((await call('drafts',{...input,recommendationKey:'a'.repeat(64)})).status,403);
  let result=await call('drafts',input);assert.equal(result.status,201);let draft=result.data.draft;assert.equal(draft.proposal.sourceRecommendation.snapshot.spend,1000);
  draft=(await call('edit-draft',{id:draft.id,revision:draft.revision,amount:75,reason:'Ajustar proposta'})).data.draft;assert.equal(draft.proposal.sourceRecommendation.key,rec.key);
  assert.equal((await call('execute-budget',{id:draft.id,revision:draft.revision,confirmation:'APLICAR ORÇAMENTO'})).data.execution.status,'succeeded');assert.equal(writes,1);
  await call('drafts',{requestId:'unrelated-review-fixture-0001',level:'campaign',assetId:'1',amount:70,reason:'Manual'});
  const history=(await call('recommendation-history')).data.items.find(r=>r.key===rec.key);assert.equal(history.adjustments.length,1);assert.equal(history.adjustments[0].execution.status,'succeeded');assert.equal(history.adjustments[0].afterMinor,7500);
  assert.equal((await call('recommendation-history?account=act_2')).status,409);
});

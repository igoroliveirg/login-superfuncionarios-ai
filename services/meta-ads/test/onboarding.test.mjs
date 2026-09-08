import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createServer,BASE} from '../server.mjs';
import {createStore} from '../store.mjs';

test('guided configuration suggests from campaigns but saves only an explicit user choice',async t=>{
  const owner='00000000-0000-4000-8000-000000000001';
  const store=createStore(':memory:',randomBytes(32).toString('hex'));
  store.save(owner,'1','fixture',Date.now()+60000);store.select(owner,'act_1');
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const server=createServer({config,store,meta:{accounts:async()=>[{id:'act_1',currency:'BRL',timezone:'America/Sao_Paulo'}],assets:async()=>({rows:[{id:'1',objective:'OUTCOME_LEADS'},{id:'2',objective:'OUTCOME_LEADS'},{id:'3',objective:'OUTCOME_SALES'}]})},fetcher:async()=>Response.json({id:owner,email_confirmed_at:'2026-01-01'})});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  config.origin=`http://127.0.0.1:${server.address().port}`;
  t.after(()=>{server.close();store.close();});
  const call=(path,body)=>fetch(config.origin+BASE+'/api/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer fixture',Origin:config.origin,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  const response=await call('onboarding?account=act_1');assert.equal(response.status,200);
  const initial=await response.json();
  assert.equal(initial.suggestedGoal,'leads');assert.equal(initial.workspace.value.goal,null);
  assert.equal(initial.ready,false);assert.equal(initial.ai.connected,false);
  assert.deepEqual(initial.objectives,[{goal:'leads',campaigns:2},{goal:'purchases',campaigns:1}]);
  const value={...initial.workspace.value,goal:'purchases',targetCost:50};
  const saved=await call('workspace',{account:'act_1',revision:initial.workspace.revision,value});assert.equal(saved.status,200);
  const next=await(await call('onboarding?account=act_1')).json();
  assert.equal(next.workspace.value.goal,'purchases');assert.equal(next.ready,true);
  assert.deepEqual(next.workspace.value.campaigns,{});
  assert.equal((await call('onboarding?account=act_2')).status,409);
});

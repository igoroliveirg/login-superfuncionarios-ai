import test from 'node:test';
import assert from 'node:assert/strict';
import {groupCreatives} from '../creative-groups.mjs';
import {createStore} from '../store.mjs';
import {createServer,BASE} from '../server.mjs';
import {randomBytes} from 'node:crypto';
test('creative groups recalculate ratios, preserve ads and never combine incompatible goals',()=>{
  const ad=(id,spend,clicks,impressions,result,goal='leads')=>({id,name:id,creative:{id:'shared'},spend,clicks,impressions,frequency:2,measurement:{goal,label:goal,result}});
  const result=groupCreatives([ad('1',100,10,100,1),ad('2',200,20,1000,9),ad('3',50,5,100,2,'purchases')]);
  assert.equal(result.length,2);assert.equal(result[0].measurement.cost,30);assert.equal(result[0].ctr,30/1100*100);assert.equal(result[0].frequency,null);assert.deepEqual(result[0].ads.map(a=>a.id),['1','2']);
  assert.equal(groupCreatives([{...ad('1',100,10,100,1),creative:null},{...ad('2',100,10,100,1),creative:null}]).length,2);
  const partial=groupCreatives([ad('1',100,10,100,1),ad('2',200,20,1000,null)])[0];
  assert.equal(partial.measurement.result,null);assert.equal(partial.measurement.cost,null);assert.equal(partial.complete,false);
});
test('authenticated creative analysis returns groups and refuses another selected account',async t=>{
  const owner='00000000-0000-4000-8000-000000000001',store=createStore(':memory:',randomBytes(32).toString('hex'));
  store.save(owner,'1','fixture',Date.now()+60000);store.select(owner,'act_1');
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const server=createServer({config,store,fetcher:async()=>Response.json({id:owner,email_confirmed_at:'2026-01-01'}),meta:{assets:async(_token,account,_period,level)=>{
    assert.equal(account,'act_1');return {rows:level==='campaign'?[{id:'10',objective:'OUTCOME_LEADS'}]:[1,2].map(id=>({id:String(id),name:'Anúncio '+id,campaignId:'10',creative:{id:'20'},spend:100,leads:5,clicks:10,impressions:1000}))};
  }}});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>{server.close();store.close();});
  const url=`http://127.0.0.1:${server.address().port}${BASE}/api/creative-analysis`;
  assert.equal((await fetch(url)).status,401);
  assert.equal((await fetch(url+'?account=act_2',{headers:{Authorization:'Bearer fixture'}})).status,409);
  const response=await fetch(url+'?account=act_1',{headers:{Authorization:'Bearer fixture'}});assert.equal(response.status,200);
  const data=await response.json();assert.equal(data.rows.length,2);assert.equal(data.groups.length,1);assert.equal(data.groups[0].ads.length,2);assert.equal(data.groups[0].spend,200);
});

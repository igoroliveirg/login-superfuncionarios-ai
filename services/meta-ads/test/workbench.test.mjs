import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createStore} from '../store.mjs';
import {createServer,BASE} from '../server.mjs';

test('saved work is scoped, revision checked, survives navigation reads and is purged on disconnect',async t=>{
  const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002';
  const store=createStore(':memory:',randomBytes(32).toString('hex'));for(const who of [a,b]){store.save(who,who,'fixture',Date.now()+60000);store.select(who,'act_1');}
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const server=createServer({config,store,meta:{},fetcher:async(_url,options)=>Response.json({id:options.headers.Authorization==='Bearer b'?b:a,email_confirmed_at:'2026-01-01'})});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));config.origin=`http://127.0.0.1:${server.address().port}`;t.after(()=>{server.close();store.close();});
  const call=(who,body,path='workbench')=>fetch(config.origin+BASE+'/api/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+who,Origin:config.origin,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  const value={views:[{name:'Remarketing',query:'remarketing',level:'campaign',status:'ACTIVE',sort:'spend'}],decisions:[{key:'cost:1:period:revision',reason:'Em revisão',status:'dismissed'}]};
  for(let i=0;i<31;i++)assert.equal((await call('a')).status,200);
  assert.equal((await call('a',{account:'act_1',revision:0,value})).status,200);
  assert.deepEqual((await(await call('a')).json()).value,value);
  const extended={...value,resultViews:[{name:'Custos',query:'imersão',period:'last_7d',metrics:[1,6,7]}]};
  assert.equal((await call('a',{account:'act_1',revision:1,value:extended})).status,200);
  assert.deepEqual((await(await call('a')).json()).value,extended);
  assert.equal((await(await call('b')).json()).value.resultViews,undefined);
  for(const metrics of [[],[8],[1,1],['1']])assert.equal((await call('a',{account:'act_1',revision:2,value:{...extended,resultViews:[{...extended.resultViews[0],metrics}]}})).status,400);
  assert.equal((await(await call('b')).json()).value.views.length,0);
  assert.equal((await call('a',{account:'act_1',revision:0,value})).status,409);
  assert.equal((await call('a',{account:'act_2',revision:1,value})).status,409);
  assert.equal((await call('a',{account:'act_1',revision:2,value:{...value,decisions:[{key:'1',status:'executed',reason:''}]}})).status,400);
  await call('a',{},'disconnect');store.save(a,a,'fixture',Date.now()+60000);store.select(a,'act_1');
  assert.deepEqual((await(await call('a')).json()).value,{views:[],decisions:[]});
});

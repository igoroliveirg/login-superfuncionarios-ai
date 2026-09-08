import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdtempSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {createStore} from '../store.mjs';
import {createServer,BASE} from '../server.mjs';
import {defaultWorkspace,validateWorkspace,analyzeCampaigns,rankCreatives} from '../workspace.mjs';

const owner='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002';
const sample=(id='1',extra={})=>({id,name:'Imersão',objective:'OUTCOME_LEADS',status:'ACTIVE',spend:1000,leads:10,purchases:null,clicks:100,impressions:10000,dailyBudget:100,...extra});
const context=()=>({...defaultWorkspace(),goal:'leads',targetCost:50});

test('recommendations use campaign objectives, known results, sample and explicit references',()=>{
  const value=context();
  const result=analyzeCampaigns([
    sample('1'),sample('2',{leads:null}),sample('3',{leads:2}),sample('4',{objective:'OUTCOME_SALES',purchases:8}),
    sample('5',{status:'PAUSED'}),sample('6',{objective:null}),sample('7',{spend:null}),
    ...['8','9','10'].map(id=>sample(id))
  ],value,'last_7d');
  assert.equal(result.recommendations.length,4);assert.equal(result.totalEligible,4);
  assert.deepEqual(result.unconfigured,['6']);
  assert.ok(result.recommendations.every(r=>['1','8','9','10'].includes(r.assetId)));
  assert.equal(analyzeCampaigns([sample()],defaultWorkspace(),'last_7d').recommendations.length,0);
  value.campaigns['4']={goal:'purchases',targetCost:10};
  assert.equal(analyzeCampaigns([sample('4',{objective:'OUTCOME_SALES',purchases:8})],value,'last_7d').recommendations[0].goal,'purchases');
});

test('creative comparison inherits parent objective without comparing unrelated results',()=>{
  const result=rankCreatives([sample('11',{campaignId:'1'}),sample('12',{campaignId:'2',purchases:10}),sample('13',{campaignId:'1',leads:null})],[sample('1'),sample('2',{objective:'OUTCOME_SALES'})],context());
  assert.equal(result.find(r=>r.id==='11').assessment,'review');
  assert.equal(result.find(r=>r.id==='12').measurement.goal,'purchases');
  assert.equal(result.find(r=>r.id==='12').assessment,'no_reference');
  assert.equal(result.find(r=>r.id==='13').assessment,'insufficient');
});

test('workspace input rejects invalid goals, numeric coercion and unsafe destinations',()=>{
  assert.equal(validateWorkspace(context()).goal,'leads');
  for(const invalid of [{goal:'__proto__'},{minResults:'5'},{targetCost:Infinity},{calendar:{weekdays:[],maturationDays:1}},{campaigns:{'../../me':{goal:'leads',targetCost:50}}}])assert.throws(()=>validateWorkspace({...context(),...invalid}));
  assert.throws(()=>validateWorkspace({...context(),business:{...context().business,destination:'javascript:alert(1)'}}));
});

test('encrypted context survives restart, rejects stale writes and isolates accounts',()=>{
  const filename=mkdtempSync(`${tmpdir()}/sf-workspace-`)+'/db.sqlite',key=randomBytes(32).toString('hex');
  let store=createStore(filename,key);
  const value=context();value.business.offer='Oferta privada de teste';
  value.commercial={enabled:true,targetQualifiedCost:120,minMeetingRate:30,minSaleRate:10};
  value.calendar={weekdays:[1,2,3,4,5,6],maturationDays:2};
  assert.throws(()=>store.saveWorkspace(owner,'act_1',value,7),e=>e.status===409);
  const saved=store.saveWorkspace(owner,'act_1',value,0);
  assert.equal(saved.revision,1);assert.throws(()=>store.saveWorkspace(owner,'act_1',value,0),e=>e.status===409);
  assert.equal(store.workspace(other,'act_1').revision,0);assert.equal(store.workspace(owner,'act_2').revision,0);
  store.close();store=createStore(filename,key);
  assert.equal(store.workspace(owner,'act_1').value.business.offer,value.business.offer);
  assert.deepEqual(store.workspace(owner,'act_1').value.commercial,value.commercial);
  assert.deepEqual(store.workspace(owner,'act_1').value.calendar,value.calendar);
  assert.equal(store.workspace(other,'act_1').value.commercial.enabled,false);
  store.close();assert.equal(readFileSync(filename).includes(Buffer.from(value.business.offer)),false);
});

test('today to budget review crosses real HTTP, persists draft and never executes Meta writes',async t=>{
  const store=createStore(':memory:',randomBytes(32).toString('hex'));
  store.save(owner,'123','private-meta-token',Date.now()+86400000);store.select(owner,'act_1');
  store.save(other,'124','another-token',Date.now()+86400000);store.select(other,'act_1');
  let writes=0;
  const config={origin:'http://127.0.0.1',version:'v26.0',secret:'fixture',enabled:true,supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const meta={accounts:async()=>[{id:'act_1',currency:'BRL'},{id:'act_2',currency:'BRL'}],overview:async()=>sample(),assets:async()=>({rows:[sample()]}),write:async()=>{writes++;}};
  const server=createServer({store,config,meta,fetcher:async(_url,opts)=>new Response(JSON.stringify({id:opts.headers.Authorization==='Bearer other'?other:owner,email_confirmed_at:'2026-01-01'}))});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));config.origin=`http://127.0.0.1:${server.address().port}`;
  t.after(()=>{server.close();store.close();});
  const call=async(path,body,who='user',origin=config.origin)=>{
    const response=await fetch(config.origin+BASE+'/api/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+who,Origin:origin,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
    return {status:response.status,data:await response.json()};
  };
  assert.equal((await call('workspace')).data.revision,0);
  assert.equal((await call('workspace',{account:'act_2',revision:0,value:context()})).status,409);
  assert.equal((await call('workspace',{account:'act_1',revision:0,value:context()},'user','https://other.test')).status,403);
  assert.equal((await call('workspace',{account:'act_1',revision:0,value:context()})).status,200);
  assert.equal((await call('workspace',{account:'act_1',revision:0,value:context()})).status,409);
  const today=await call('today');assert.equal(today.data.recommendations[0].assetId,'1');assert.equal(today.data.measurement.cost,100);
  const input={account:'act_1',requestId:'stable-request-id-1',level:'campaign',assetId:'1',amount:80,reason:'Revisar distribuição.'};
  const created=await call('drafts',input);assert.equal(created.status,201);
  assert.equal(created.data.draft.proposal.beforeMinor,10000);assert.equal(created.data.draft.proposal.afterMinor,8000);
  assert.equal(created.data.executionAvailable,false);
  assert.equal((await call('drafts',input)).data.draft.id,created.data.draft.id);
  assert.equal((await call('drafts',{...input,amount:81})).status,409);
  assert.equal((await call('drafts',{...input,assetId:'999',requestId:'stable-request-id-2'})).status,403);
  assert.equal((await call('drafts')).data.drafts.length,1);
  assert.equal((await call('drafts',undefined,'other')).data.drafts.length,0);
  assert.equal((await call('cancel-draft',{account:'act_1',id:created.data.draft.id,revision:1},'other')).status,409);
  assert.equal((await call('cancel-draft',{account:'act_1',id:created.data.draft.id,revision:1})).data.draft.status,'cancelled');
  assert.equal((await call('cancel-draft',{account:'act_1',id:created.data.draft.id,revision:1})).status,409);
  assert.equal((await call('execute',{account:'act_1',id:created.data.draft.id})).status,404);
  assert.equal(JSON.stringify(today).includes('private-meta-token'),false);assert.equal(writes,0);
  await call('disconnect',{});
  assert.equal(store.workspace(owner,'act_1').revision,0);assert.equal(store.drafts(owner,'act_1').length,0);
});

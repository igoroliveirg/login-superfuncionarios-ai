import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createStore} from '../store.mjs';
import {newExperiment} from '../experiments.mjs';
import {bindExperimentPublication} from '../experiment-publication.mjs';

function fixture(t){
  const store=createStore(':memory:',randomBytes(32).toString('hex'));t.after(()=>store.close());
  const owner='owner',account='act_1',token='fixture';
  store.save(owner,'1',token,Date.now()+60000);store.select(owner,account);
  const baseline={at:new Date().toISOString(),period:'last_7d',original:{id:'1'},variant:{id:'1'}};
  const e=store.saveExperiment(owner,account,'request-experiment',newExperiment({adId:'1',variantId:'1',hypothesis:'Uma abertura direta',criterion:'Custo por lead',minResults:10},baseline));
  let c=store.beginCreative(owner,account,'creative-request',{media:{id:'fixture'}},10).record;
  c=store.finishCreative(owner,account,c.id,'ready',c.proposal);
  const p=store.beginPublication(owner,account,c.id,c.revision,{mode:'paused',target:{adsetId:'10'},lineage:{experimentId:e.id,adId:e.adId,hypothesis:e.hypothesis,criterion:e.criterion}}).record;
  const proposal={...p.proposal,remote:{adId:'2',creativeId:'20'}};
  store.transitionPublication(owner,account,p.id,['checking'],'paused',proposal);
  let reads=0;
  const meta={readPublishedAd:async(t,a,id)=>{assert.equal(t,token);assert.equal(a,account);assert.equal(id,'2');reads++;return {id:'2',creativeId:'20',adsetId:'10',status:'PAUSED'};}};
  const input={id:e.id,revision:1,publicationId:p.id};
  const args={store,meta,owner,account,token,input};
  return {store,e,p,proposal,args,reads:()=>reads};
}
test('binding verifies remote identity, preserves the old segment and is idempotent without activating',async t=>{
  const s=fixture(t),e=await bindExperimentPublication(s.args);
  assert.equal(e.revision,2);assert.equal(e.variantId,'2');assert.equal(e.binding.baselinePending,true);
  assert.deepEqual(e.segments[0].baseline,s.e.baseline);assert.deepEqual(e.observations,[]);
  assert.deepEqual(await bindExperimentPublication(s.args),e);assert.equal(s.reads(),1);
  assert.equal(s.store.publication('owner','act_1',s.p.id).status,'paused');
});
test('binding rejects another owner, stale revision, unconfirmed/deleted publication and wrong lineage before remote lookup',async t=>{
  const s=fixture(t);
  await assert.rejects(()=>bindExperimentPublication({...s.args,input:{}}),e=>e.status===400);
  await assert.rejects(()=>bindExperimentPublication({...s.args,owner:'other'}),e=>e.status===404);
  await assert.rejects(()=>bindExperimentPublication({...s.args,input:{...s.args.input,revision:2}}),e=>e.status===409);
  for(const status of ['deleted','uncertain','checking']){
    s.store.transitionPublication('owner','act_1',s.p.id,['paused','deleted','uncertain','checking'],status,s.proposal);
    await assert.rejects(()=>bindExperimentPublication(s.args),e=>e.status===409);
  }
  s.store.transitionPublication('owner','act_1',s.p.id,['checking'],'paused',{...s.proposal,lineage:{...s.proposal.lineage,experimentId:'wrong'}});
  await assert.rejects(()=>bindExperimentPublication(s.args),e=>e.status===409);assert.equal(s.reads(),0);
});
test('binding rejects remote mismatch, revoked session and concurrent close without mutating the experiment',async t=>{
  const s=fixture(t),read=s.args.meta.readPublishedAd;
  for(const patch of [{id:'9'},{creativeId:'9'},{adsetId:'9'},{status:'DELETED'}]){
    s.args.meta.readPublishedAd=async(...args)=>({...await read(...args),...patch});
    await assert.rejects(()=>bindExperimentPublication(s.args),e=>e.status===409);
  }
  s.args.meta.readPublishedAd=async(...args)=>{const r=await read(...args);s.store.select('owner','act_2');return r;};
  await assert.rejects(()=>bindExperimentPublication(s.args),e=>e.status===409);
  s.store.select('owner','act_1');
  s.args.meta.readPublishedAd=async(...args)=>{const r=await read(...args);s.store.saveExperiment('owner','act_1',null,{...s.e,revision:2,status:'closed'},1);return r;};
  await assert.rejects(()=>bindExperimentPublication(s.args),e=>e.status===409);
  const e=s.store.experiments('owner','act_1')[0];assert.equal(e.status,'closed');assert.equal(e.variantId,'1');
});

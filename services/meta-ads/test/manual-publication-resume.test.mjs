import test from 'node:test';
import assert from 'node:assert/strict';
import {resumePublicationSmoke} from './manual-publication-resume.mjs';

function fixture(){
  let record={status:'uncertain',proposal:{mode:'test_delete',name:'exact-marker',target:{adsetId:'10'},content:{},remote:{imageHash:'abc'}}};
  const calls=[];
  const store={publication:()=>structuredClone(record),get:()=>({account:'act_1',token:'fixture',expires:999999}),transitionPublication:(_o,_a,_i,expected,status,p)=>{if(!expected.includes(record.status))return false;record={status,proposal:structuredClone(p)};return true;}};
  const meta={validatePublicationTarget:async()=>calls.push('validate'),createAdCreative:async()=>{calls.push('creative');return '20';},createPausedAd:async()=>{calls.push('paused-ad');return '30';},deleteUnusedCreative:async()=>calls.push('cleanup-creative')};
  const service={verify:async()=>{calls.push('verify-cleanup');return structuredClone(record);}};
  return {store,meta,service,calls,owner:'owner',account:'act_1',token:'fixture',id:'op',now:()=>10000,evidence:{operationId:'op',name:'exact-marker',complete:true,matches:[],validated:true,checkedAt:9990},get record(){return record;}};
}
test('manual smoke requires complete fresh matching validated absence',async()=>{
  for(const patch of [{complete:false},{matches:[{id:'existing'}]},{validated:false},{checkedAt:-999999},{checkedAt:10001},{name:'other'},{operationId:'other'}]){
    const s=fixture();await assert.rejects(()=>resumePublicationSmoke({...s,evidence:{...s.evidence,...patch}}));assert.deepEqual(s.calls,[]);
  }
});
test('manual smoke keeps receipt, reuses image and subsequent calls only verify cleanup',async()=>{
  const s=fixture();await resumePublicationSmoke(s);assert.deepEqual(s.calls,['validate','creative','paused-ad','verify-cleanup']);
  assert.equal(s.record.proposal.remote.adId,'30');assert.equal(s.record.proposal.manualResumeAttempted,true);
  await resumePublicationSmoke(s);assert.equal(s.calls.filter(x=>x==='creative').length,1);assert.equal(s.calls.at(-1),'verify-cleanup');
});
test('uncertain creative response is never retried by manual continuation',async()=>{
  const s=fixture();s.meta.createAdCreative=async()=>{s.calls.push('creative-timeout');throw Error('timeout');};
  await resumePublicationSmoke(s);await resumePublicationSmoke(s);
  assert.equal(s.calls.filter(x=>x==='creative-timeout').length,1);assert.equal(s.calls.includes('paused-ad'),false);assert.equal(s.record.status,'uncertain');
});

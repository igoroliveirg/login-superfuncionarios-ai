// Manual smoke recovery only. Not imported by the application or exposed by HTTP.
// Requires an immediately preceding complete catalog reconciliation and validate_only.
export async function resumePublicationSmoke({store,meta,service,owner,account,token,id,evidence,now=Date.now}){
  const record=store.publication(owner,account,id);
  if(!record)throw Error('missing_receipt');
  if(record.proposal.manualResumeAttempted)return service.verify(owner,account,token,id);
  const p=structuredClone(record.proposal);
  if(record.status!=='uncertain'||p.mode!=='test_delete'||p.remote.creativeId||p.remote.adId||p.adRequestStarted||!p.remote.imageHash)throw Error('unsafe_resume_state');
  if(evidence?.operationId!==id||evidence.name!==p.name||evidence.complete!==true||evidence.matches?.length!==0||evidence.validated!==true||!Number.isFinite(evidence.checkedAt)||now()-evidence.checkedAt<0||now()-evidence.checkedAt>300000)throw Error('incomplete_reconciliation');
  const selected=()=>{const c=store.get(owner);if(!c||c.account!==account||c.token!==token||c.expires<=now())throw Error('connection_changed');};
  selected();
  p.manualResumeAttempted=true;p.manualReconciliation=evidence;
  let phase='manual_resume_checking';
  if(!store.transitionPublication(owner,account,id,['uncertain'],phase,p))throw Error('concurrent_resume');
  const move=status=>{if(!store.transitionPublication(owner,account,id,[phase],status,p))throw Error('receipt_changed');phase=status;};
  try{
    await meta.validatePublicationTarget(token,account,p.target);selected();
    move('creating_creative');
    p.remote.creativeId=await meta.createAdCreative(token,account,{name:p.name,target:p.target,content:p.content,imageHash:p.remote.imageHash});
    selected();p.adRequestStarted=true;move('creating_ad');
    p.remote.adId=await meta.createPausedAd(token,account,{name:p.name,adsetId:p.target.adsetId,creativeId:p.remote.creativeId});
    move('uncertain');
  }catch(error){
    p.manualResumeFailure={stage:phase,status:Number.isInteger(error.status)?error.status:null};
    p.message='Manual smoke continuation interrupted; creation will not be repeated.';
    if(p.remote.creativeId&&!p.adRequestStarted){
      try{await meta.deleteUnusedCreative(token,account,p.remote.creativeId);p.remote.creativeDeleted=true;}catch{p.remote.creativeDeleted=false;}
    }
    store.transitionPublication(owner,account,id,[phase],'uncertain',p);
  }
  // Same existing service verifies scoped IDs, pauses, deletes and checks DELETED.
  return service.verify(owner,account,token,id);
}

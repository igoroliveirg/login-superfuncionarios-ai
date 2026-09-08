import {createHash} from 'node:crypto';
import {AppError} from './meta.mjs';
import {validateCreativeContent} from './generation.mjs';

const terminal=new Set(['paused','deleted','failed']);
export function createPublication({store,meta,enabled=false,now=Date.now}){
  const selected=(owner,account,token)=>{const c=store.get(owner);if(!c||c.account!==account||c.token!==token||c.expires<=now())throw new AppError(409,'A conexão mudou. Nenhuma nova etapa de criação foi enviada.');};
  const matching=(ad,operation)=>ad.name===operation.name&&ad.adsetId===operation.target.adsetId&&ad.creativeId===operation.remote.creativeId;
  async function cleanup(token,account,operation){
    const p={...operation,remote:{...operation.remote}};
    // Cleanup uses only this operation's verified IDs, including after disconnect or account switching.
    try{
      let ad=p.remote.adId?await meta.readPublishedAd(token,account,p.remote.adId):null;
      if(!ad&&p.remote.creativeId){ad=await meta.findPublicationAd(token,account,{name:p.name,adsetId:p.target.adsetId,creativeId:p.remote.creativeId});if(ad)p.remote.adId=ad.id;}
      if(!ad)return {status:'uncertain',proposal:{...p,message:'Não foi possível localizar o anúncio. Não houve nova criação; consulte novamente antes de repetir.'}};
      if(!matching(ad,p))throw new AppError(409,'O ID remoto não corresponde ao anúncio desta operação.');
      if(ad.status!=='DELETED'){
        // Even if pausing fails, deletion is still the safer cleanup action for a confirmed target.
        try{await meta.pausePublishedAd(token,account,ad.id);}catch{}
        await meta.deletePublishedAd(token,account,ad.id);
        ad=await meta.readPublishedAd(token,account,ad.id);
      }
      if(ad.status!=='DELETED'||!matching(ad,p))throw new AppError(502,'A exclusão ainda não aparece na Meta.');
      p.remote.adStatus='DELETED';p.deletedAt=new Date(now()).toISOString();
      try{await meta.deleteUnusedCreative(token,account,p.remote.creativeId);p.remote.creativeDeleted=true;}catch{p.remote.creativeDeleted=false;}
      return {status:'deleted',proposal:{...p,message:'Anúncio de teste excluído; status DELETED conferido na Meta.'+(p.remote.creativeDeleted?' Criativo auxiliar removido.':' O criativo auxiliar não teve a exclusão confirmada.')}};
    }catch{return {status:'cleanup_pending',proposal:{...p,message:'A exclusão do anúncio de teste ainda não foi confirmada. Use Verificar e concluir exclusão. Nenhuma nova criação será feita.'}};}
  }
  return {
    enabled,
    async publish(owner,account,token,input){
      if(!enabled)throw new AppError(503,'Publicação ainda não habilitada neste ambiente.');
      if(!/^[a-f0-9]{32}$/.test(input.id||'')||!Number.isSafeInteger(input.revision)||input.revision<1)throw new AppError(400,'Proposta inválida.');
      if(!['paused','test_delete'].includes(input.mode)||input.confirmation!==(input.mode==='test_delete'?'PUBLICAR PAUSADO E EXCLUIR':'PUBLICAR PAUSADO'))throw new AppError(400,'Confirme a publicação da versão revisada.');
      const target={adsetId:input.adsetId,pageId:input.pageId,instagramId:input.instagramId||null};
      if(!/^\d{1,30}$/.test(target.adsetId||'')||!/^\d{1,30}$/.test(target.pageId||'')||(target.instagramId&&!/^\d{1,30}$/.test(target.instagramId)))throw new AppError(400,'Selecione conjunto e identidade válidos.');
      selected(owner,account,token);
      const creative=store.creative(owner,account,input.id);
      if(!creative||creative.revision!==input.revision||creative.status!=='ready'||!creative.proposal.media)throw new AppError(409,'Reabra a versão atual com uma imagem anexada.');
      const content=validateCreativeContent(creative.proposal.content);
      if(content.claimsToVerify.length)throw new AppError(409,'Confira as informações pendentes e salve uma versão sem pendências antes de publicar.');
      const media=store.media(owner,account,creative.proposal.media.id);
      if(!media||media.sha256!==creative.proposal.media.sha256)throw new AppError(409,'A imagem revisada não está mais disponível.');
      const snapshot={target,mode:input.mode,content,mediaId:media.id,mediaSha256:media.sha256,creativeId:creative.id,revision:creative.revision,...(creative.proposal.concept?{concept:creative.proposal.concept}:{}),...(creative.proposal.lineage?{lineage:creative.proposal.lineage}:{})};
      const claimed=store.beginPublication(owner,account,input.id,input.revision,snapshot);
      if(!claimed.started)return claimed.record;
      let record=claimed.record,p={...record.proposal,name:'SF · '+(input.mode==='test_delete'?'TESTE EXCLUIR':'Proposta')+' · '+record.id},phase='checking';
      const move=(status,patch={})=>{
        p={...p,...patch};
        if(!store.transitionPublication(owner,account,record.id,[phase],status,p))throw new AppError(409,'A operação foi removida ou mudou.');
        phase=status;
      };
      try{
        await meta.validatePublicationTarget(token,account,target);selected(owner,account,token);
        if(createHash('sha256').update(media.bytes).digest('hex')!==media.sha256)throw new AppError(409,'A imagem armazenada não confere com a revisão.');
        move('uploading');
        p.remote.imageHash=await meta.uploadAdImage(token,account,media.bytes);
        selected(owner,account,token);move('creating_creative');
        p.remote.creativeId=await meta.createAdCreative(token,account,{name:p.name,target,content,imageHash:p.remote.imageHash});
        selected(owner,account,token);move('creating_ad',{adRequestStarted:true});
        p.remote.adId=await meta.createPausedAd(token,account,{name:p.name,adsetId:target.adsetId,creativeId:p.remote.creativeId});
        move('verifying');
        const observed=await meta.readPublishedAd(token,account,p.remote.adId);
        if(!matching(observed,p))throw new AppError(502,'O anúncio retornado não corresponde à operação.');
        if(observed.status!=='PAUSED'){
          await meta.pausePublishedAd(token,account,p.remote.adId);
          throw new AppError(502,'O estado pausado do anúncio precisa ser conferido novamente.');
        }
        p.remote.adStatus=observed.status;p.verifiedAt=new Date(now()).toISOString();
        if(input.mode!=='test_delete')move('paused',{message:'Anúncio criado e conferido como PAUSED. A veiculação não foi ativada.'});
      }catch(error){
        p.message=phase==='checking'?(error instanceof AppError?error.message:'Falha na validação antes de publicar.'):'Uma etapa ficou sem confirmação. Não haverá nova criação automática.';
        const failed=phase==='checking';
        store.transitionPublication(owner,account,record.id,[phase],failed?'failed':'uncertain',p);phase=failed?'failed':'uncertain';
      }finally{
        // A known ad is always cleaned after a test, even if persistence/read/connection changed.
        if(input.mode==='test_delete'&&(p.remote.adId||(p.remote.creativeId&&p.adRequestStarted))){
          const result=await cleanup(token,account,p);p=result.proposal;
          store.transitionPublication(owner,account,record.id,[phase],result.status,p);phase=result.status;
        }else if(input.mode==='test_delete'&&p.remote.creativeId){
          try{await meta.deleteUnusedCreative(token,account,p.remote.creativeId);p.remote.creativeDeleted=true;}catch{p.remote.creativeDeleted=false;}
          store.transitionPublication(owner,account,record.id,[phase],phase,p);
        }
      }
      return store.publication(owner,account,record.id)||{...record,status:phase,proposal:{remote:p.remote,message:p.message}};
    },
    async verify(owner,account,token,id){
      selected(owner,account,token);
      const record=store.publication(owner,account,id);
      if(!record)throw new AppError(404,'Publicação não encontrada nesta conta.');
      if(terminal.has(record.status))return record;
      // Protect the active worker, whose bounded sequential requests may take up to three minutes.
      if(!['uncertain','cleanup_pending'].includes(record.status)&&now()-record.updated<240000)return record;
      let result,p=record.proposal;
      if(!p.remote.creativeId){result={status:'uncertain',proposal:{...p,message:'Não há ID de criativo confirmado. Confira a conta na Meta; não criaremos outro automaticamente.'}};}
      else if(p.mode==='test_delete')result=await cleanup(token,account,p);
      else{
        try{
          const ad=p.remote.adId?await meta.readPublishedAd(token,account,p.remote.adId):await meta.findPublicationAd(token,account,{name:p.name,adsetId:p.target.adsetId,creativeId:p.remote.creativeId});
          if(!ad||!matching(ad,p)||ad.status!=='PAUSED')throw new Error('Unverified');
          result={status:'paused',proposal:{...p,remote:{...p.remote,adId:ad.id,adStatus:'PAUSED'},message:'Anúncio PAUSED conferido na Meta. Nenhuma nova criação foi feita.'}};
        }catch{result={status:'uncertain',proposal:{...p,message:'A Meta ainda não confirmou o anúncio pausado. Nenhuma nova criação foi feita.'}};}
      }
      store.transitionPublication(owner,account,id,[record.status],result.status,result.proposal);
      return store.publication(owner,account,id);
    }
  };
}

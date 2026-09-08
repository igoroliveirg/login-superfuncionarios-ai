import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,createHash} from 'node:crypto';
import {createStore} from '../store.mjs';
import {createPublication} from '../publication.mjs';
import {createMeta,AppError} from '../meta.mjs';

const owner='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002';
const content={headline:'Texto revisado',body:'Conteúdo fictício de teste.',description:'Sem veiculação.',destination:'https://example.test/',rationale:'Validar integração.',visualBrief:'Imagem sintética.',claimsToVerify:[]};
function setup(t){
  const store=createStore(':memory:',randomBytes(32).toString('hex'));t.after(()=>store.close());
  store.save(owner,'123','fixture-token',Date.now()+86400000);store.select(owner,'act_1');
  const bytes=Buffer.from('fixture-image'),media=store.saveMedia(owner,'act_1',{mime:'image/png',size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')},bytes);
  let c=store.beginCreative(owner,'act_1','pub-request-0001',{content,reviewed:false},50).record;c=store.finishCreative(owner,'act_1',c.id,'ready',c.proposal);c=store.attachMedia(owner,'act_1',c.id,1,media.id);
  const input={id:c.id,revision:c.revision,mode:'test_delete',adsetId:'10',pageId:'20',instagramId:null,confirmation:'PUBLICAR PAUSADO E EXCLUIR'};
  let ad=null;const calls=[];
  const meta={
    validatePublicationTarget:async()=>{calls.push('validate');return {};},
    uploadAdImage:async()=>{calls.push('image');return 'a'.repeat(32);},
    createAdCreative:async()=>{calls.push('creative');return '30';},
    createPausedAd:async(_token,_account,params)=>{calls.push('ad');ad={...params,id:'40',status:'PAUSED'};return ad.id;},
    readPublishedAd:async()=>{calls.push('read');if(!ad)throw new Error('missing');return {...ad};},
    findPublicationAd:async()=>{calls.push('find');return ad?{...ad}:null;},
    pausePublishedAd:async()=>{calls.push('pause');ad.status='PAUSED';},
    deletePublishedAd:async()=>{calls.push('delete');ad.status='DELETED';},
    deleteUnusedCreative:async()=>{calls.push('deleteCreative');}
  };
  return {store,meta,input,calls,get ad(){return ad;},service:()=>createPublication({store,meta,enabled:true})};
}

test('publication defaults off, requires exact approval, clean claims, image version and scope before writes',async t=>{
  const s=setup(t);
  await assert.rejects(()=>createPublication({store:s.store,meta:s.meta}).publish(owner,'act_1','fixture-token',s.input),e=>e.status===503);
  for(const patch of [{confirmation:''},{revision:1},{pageId:'20/ads'},{mode:'active'}])await assert.rejects(()=>s.service().publish(owner,'act_1','fixture-token',{...s.input,...patch}));
  await assert.rejects(()=>s.service().publish(other,'act_1','fixture-token',s.input));
  s.store.editCreative(owner,'act_1',s.input.id,2,{...content,claimsToVerify:['Confirmar fato.']});
  await assert.rejects(()=>s.service().publish(owner,'act_1','fixture-token',{...s.input,revision:3}));assert.deepEqual(s.calls,[]);
});

test('paused smoke test verifies ID, pauses, deletes and verifies deletion; retries never create another ad',async t=>{
  const s=setup(t),service=s.service(),result=await service.publish(owner,'act_1','fixture-token',s.input);
  assert.equal(result.status,'deleted');assert.equal(s.ad.status,'DELETED');assert.equal(result.proposal.remote.adId,'40');assert.equal(result.proposal.remote.creativeDeleted,true);
  assert.deepEqual(s.calls,['validate','image','creative','ad','read','read','pause','delete','read','deleteCreative']);
  const count=s.calls.length;assert.equal((await service.publish(owner,'act_1','fixture-token',s.input)).id,result.id);assert.equal(s.calls.length,count);
  assert.equal((await service.verify(owner,'act_1','fixture-token',result.id)).status,'deleted');assert.equal(s.calls.length,count);
  assert.equal(s.store.publications(other,'act_1').length,0);
});

test('creation timeout finds the marked exact ad and deletes it without repeating creation',async t=>{
  const s=setup(t),create=s.meta.createPausedAd;s.meta.createPausedAd=async(...args)=>{await create(...args);throw new Error('timeout secret');};
  const result=await s.service().publish(owner,'act_1','fixture-token',s.input);
  assert.equal(result.status,'deleted');assert.equal(s.calls.filter(x=>x==='ad').length,1);assert.equal(s.calls.includes('find'),true);assert.equal(JSON.stringify(result).includes('secret'),false);
});

test('unacknowledged deletion is visible; explicit verification only retries cleanup, never creates',async t=>{
  const s=setup(t),remove=s.meta.deletePublishedAd;s.meta.deletePublishedAd=async()=>{s.calls.push('delete-timeout');throw new Error('unavailable');};
  const service=s.service(),result=await service.publish(owner,'act_1','fixture-token',s.input);
  assert.equal(result.status,'cleanup_pending');assert.equal(s.ad.status,'PAUSED');
  s.meta.deletePublishedAd=remove;const verified=await service.verify(owner,'act_1','fixture-token',result.id);
  assert.equal(verified.status,'deleted');assert.equal(s.calls.filter(x=>x==='ad').length,1);
});

test('GET failure after DELETE is not proof of deletion; no duplicate creation',async t=>{
  const s=setup(t),read=s.meta.readPublishedAd;s.meta.readPublishedAd=async(...args)=>{if(s.ad?.status==='DELETED')throw new AppError(403,'no access');return read(...args);};
  const result=await s.service().publish(owner,'act_1','fixture-token',s.input);
  assert.equal(s.ad.status,'DELETED');assert.equal(result.status,'cleanup_pending');assert.equal(s.calls.includes('deleteCreative'),false);
});

test('disconnect after create cannot strand test ad: captured operation still cleans without restoring local data',async t=>{
  const s=setup(t),create=s.meta.createPausedAd;s.meta.createPausedAd=async(...args)=>{const id=await create(...args);s.store.remove(owner);return id;};
  const result=await s.service().publish(owner,'act_1','fixture-token',s.input);
  assert.equal(result.status,'deleted');assert.equal(s.ad.status,'DELETED');assert.equal(s.store.publications(owner,'act_1').length,0);assert.equal(s.store.creative(owner,'act_1',s.input.id),null);
});

test('wrong preflight and changed connection do not proceed; concurrent calls share one operation',async t=>{
  const s=setup(t);let release;s.meta.validatePublicationTarget=async()=>{await new Promise(r=>release=r);};
  const pending=s.service().publish(owner,'act_1','fixture-token',s.input);
  const second=await s.service().publish(owner,'act_1','fixture-token',s.input);assert.equal(second.status,'checking');
  s.store.select(owner,'act_2');release();const result=await pending;assert.equal(result.status,'failed');assert.deepEqual(s.calls,[]);
});

test('normal publication leaves verified PAUSED; it never sends activation or test cleanup',async t=>{
  const s=setup(t),result=await s.service().publish(owner,'act_1','fixture-token',{...s.input,mode:'paused',confirmation:'PUBLICAR PAUSADO'});
  assert.equal(result.status,'paused');assert.equal(s.ad.status,'PAUSED');assert.equal(s.calls.includes('delete'),false);
});

test('Meta adapter uses fixed Graph destination, scoped identity, PAUSED-only write and DELETE method',async()=>{
  const config={version:'v26.0',appId:'123',secret:'fixture'},requests=[];
  const meta=createMeta(config,async(url,options)=>{
    const path=url.pathname.replace('/v26.0/',''),body=options.body?Object.fromEntries(options.body):{};requests.push({path,method:options.method,body});
    assert.equal(url.origin,'https://graph.facebook.com');assert.equal(options.redirect,'error');assert.equal(options.headers.Authorization,'Bearer fixture-token');
    if(path==='act_1/adimages')return Response.json({images:{bytes:{hash:'a'.repeat(32)}}});
    if(path==='act_1/adcreatives')return Response.json({id:'30'});
    if(path==='act_1/ads')return Response.json({id:'40'});
    if(path==='40'&&options.method==='GET')return Response.json({id:'40',name:'test',account_id:'1',adset_id:'10',creative:{id:'30'},configured_status:'PAUSED'});
    return Response.json({success:true});
  });
  await meta.uploadAdImage('fixture-token','act_1',Buffer.from('bytes'));
  await meta.createAdCreative('fixture-token','act_1',{name:'test',target:{pageId:'20',instagramId:'21'},content,imageHash:'a'.repeat(32)});
  await meta.createPausedAd('fixture-token','act_1',{name:'test',adsetId:'10',creativeId:'30'});
  await meta.deletePublishedAd('fixture-token','act_1','40');
  assert.equal(requests[0].body.bytes,Buffer.from('bytes').toString('base64'));
  const story=JSON.parse(requests[1].body.object_story_spec);assert.equal(story.instagram_user_id,'21');assert.equal(story.link_data.link,content.destination);assert.equal(story.instagram_actor_id,undefined);
  assert.equal(requests[2].body.status,'PAUSED');assert.equal(requests.at(-1).method,'DELETE');
  await assert.rejects(()=>meta.createPausedAd('fixture-token','act_1',{name:'test',adsetId:'10/ads',creativeId:'30'}));
});

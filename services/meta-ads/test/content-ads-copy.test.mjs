import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createStore} from '../store.mjs';
import {createContent} from '../content.mjs';
import {createContentAdsCopy} from '../content-ads-copy.mjs';

const owner='11111111-1111-4111-8111-111111111111';
test('content creates an authorized legacy Ads proposal without a publication path',async t=>{
  const key=randomBytes(32).toString('hex'),store=createStore(':memory:',key),content=createContent({key});t.after(()=>{store.close();content.close();});
  store.save(owner,'meta-user','token',Date.now()+60_000);store.select(owner,'act_1');store.saveWorkspace(owner,'act_1',{business:{name:'Marca',offer:'Oferta',destination:'https://example.test',tone:'',audience:'',brandNotes:''}},0);
  const brand=content.save(owner,{kind:'brand',expectedRevision:0,requestId:'copy-brand-0001',payload:{name:'Marca',context:{}}});
  const revision=content.save(owner,{kind:'revision',brandId:brand.id,expectedRevision:0,requestId:'copy-revision-0001',payload:{format:'image',caption:'Uma abertura concreta para revisar.',orderedParts:[],sourceIds:[]}});
  const calls=[];const copy=createContentAdsCopy({key,content,store,createLegacyProposal:async(_owner,value)=>{calls.push(value);const record=store.prepareContentCopy(_owner,value.account,value.requestId,value.prepared);return {id:record.id,status:'prepared'};}});t.after(()=>copy.close());
  const input={brandId:brand.id,revisionId:revision.id,account:'act_1',requestId:'content-ads-copy-0001',confirmation:'CRIAR PROPOSTA PARA ANUNCIOS'};
  const prepared=await copy.create(owner,input);assert.equal(prepared.publication.attempted,false);assert.equal(store.creatives(owner,'act_1').length,1);assert.equal(store.creatives(owner,'act_1')[0].proposal.policy.billing,'none');assert.equal(calls.length,1);assert.deepEqual(await copy.create(owner,input),prepared);assert.equal(calls.length,1);
  await assert.rejects(()=>copy.create(owner,{...input,requestId:'content-ads-copy-0002',account:'act_2'}),error=>error.status===403);
});

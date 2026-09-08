import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createStore} from '../store.mjs';
import {createServer,BASE} from '../server.mjs';
import {creativeTagSource,annotationView,validateCreativeTags} from '../creative-tags.mjs';
const owner='11111111-1111-4111-8111-111111111111',key='sk-fixtureCreativeClassificationNoRealKey123';
const tags={format:'Carrossel',offer:'Imersão',approach:'Demonstração',hook:'Como funciona'};
test('annotation identity follows creative ID, ignores ad renaming and invalidates on text change',t=>{
  const store=createStore(':memory:',randomBytes(32).toString('hex'));t.after(()=>store.close());
  const row={id:'1',creative:{id:'10',title:'A',body:'B',type:'UNKNOWN'}},source=creativeTagSource(row);
  assert.equal(creativeTagSource({...row,id:'2',name:'Renomeado'}).signature,source.signature);
  const saved=store.saveCreativeAnnotation(owner,'act_1',source,0,{manual:validateCreativeTags(tags)});assert.deepEqual(annotationView(saved,source).tags,tags);
  assert.equal(store.creativeAnnotation('other','act_1',source.subject),null);assert.throws(()=>store.saveCreativeAnnotation(owner,'act_1',source,0,{manual:tags}),e=>e.status===409);
  const changed=creativeTagSource({...row,creative:{...row.creative,body:'Novo texto'}});assert.equal(annotationView(saved,changed).stale,true);assert.equal(annotationView(saved,changed).tags,null);
  const renewed=store.saveCreativeAnnotation(owner,'act_1',changed,1,{manual:{...tags,hook:'Nova abertura'}});assert.equal(renewed.value.history.length,1);assert.equal(renewed.value.history[0].manual.hook,'Como funciona');
});
test('HTTP suggests through own key once, preserves manual corrections, rejects stale metadata and cross-account access',async t=>{
  const store=createStore(':memory:',randomBytes(32).toString('hex'));t.after(()=>store.close());store.save(owner,'1','meta-fixture',Date.now()+60000);store.select(owner,'act_1');store.saveAiCredential(owner,{key,textLimit:5,imageLimit:0},null);
  let body='Conheça a imersão',paid=0;
  const config={byok:true,origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const server=createServer({config,store,meta:{assets:async()=>({rows:[{id:'1',creative:{id:'10',title:'Olá',body}}]})},fetcher:async(url,options)=>{
    if(String(url).includes('api.openai.com')){paid++;assert.equal(options.headers.Authorization,'Bearer '+key);assert.equal(JSON.parse(options.body).text.format.name,'creative_text_tags');return Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({offer:'Imersão',approach:'Convite',hook:'Conheça'})}]}]});}
    return Response.json(String(url).includes('member_access')?[{email:'a@example.test'}]:{id:owner,email:'a@example.test',email_confirmed_at:'2026-01-01'});
  }});await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>server.close());config.origin=`http://127.0.0.1:${server.address().port}`;
  const call=payload=>fetch(config.origin+BASE+'/api/creative-tags?adId=1',{method:payload?'POST':'GET',headers:{Authorization:'Bearer fixture',Origin:config.origin,'Content-Type':'application/json'},body:payload?JSON.stringify({account:'act_1',adId:'1',...payload}):undefined});
  const initial=await(await call()).json();let a=initial.annotation,credentialRevision=initial.ai.revision;const input=()=>({revision:a.revision,signature:a.source.signature,credentialRevision});
  assert.equal((await call({...input(),operation:'suggest'})).status,400);
  store.saveAiCredential(owner,{key,textLimit:5,imageLimit:0},credentialRevision);
  assert.equal((await call({...input(),operation:'suggest',confirmation:'CLASSIFICAR TEXTO COM MINHA OPENAI'})).status,409);assert.equal(paid,0);
  credentialRevision=(await(await call()).json()).ai.revision;
  a=(await(await call({...input(),operation:'suggest',confirmation:'CLASSIFICAR TEXTO COM MINHA OPENAI'})).json()).annotation;assert.equal(a.provenance,'ai_text');assert.equal(a.tags.format,'');assert.equal(paid,1);
  a=(await(await call({...input(),operation:'save',tags})).json()).annotation;assert.equal(a.provenance,'user');assert.equal(a.tags.approach,'Demonstração');
  const replay=await(await call({...input(),operation:'suggest',confirmation:'CLASSIFICAR TEXTO COM MINHA OPENAI'})).json();assert.equal(replay.reused,true);assert.equal(paid,1);a=replay.annotation;assert.equal(a.tags.approach,'Demonstração');assert.equal(a.value.suggestion.tags.approach,'Convite');
  body='Texto alterado';assert.equal((await call({...input(),operation:'save',tags})).status,409);assert.equal((await(await call()).json()).annotation.stale,true);
  assert.equal((await call({...input(),operation:'save',account:'act_2',tags})).status,409);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createStore} from '../store.mjs';
import {createContent} from '../content.mjs';
import {createServer,BASE} from '../server.mjs';

const ownerA='11111111-1111-4111-8111-111111111111';
const ownerB='22222222-2222-4222-8222-222222222222';
const brandPayload={name:'Marca sem anúncios',context:{facts:['Prova privada'],tone:['direto'],authorizedMaterials:['material-1']}};
const briefPayload={objective:'Educar a audiência',audience:'Gestores',topic:'Conteúdo próprio',pillar:'Educação',sourceIds:['source-1']};

async function close(server){await new Promise(resolve=>server.close(resolve));}

test('authenticated members save, list and read editorial records without a Meta Ads connection',async t=>{
  const store=createStore(':memory:',randomBytes(32).toString('hex'));
  const content=createContent({key:randomBytes(32).toString('hex')});
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture',contentDataKey:randomBytes(32).toString('hex')};
  const fetcher=async(url,options={})=>{
    if(String(url).endsWith('/auth/v1/user')){
      const id=options.headers?.Authorization==='Bearer owner-b'?ownerB:ownerA;
      return Response.json({id,email:`${id}@example.test`,email_confirmed_at:'2026-01-01'});
    }
    if(String(url).includes('/member_access?'))return Response.json(options.headers?.Authorization==='Bearer not-member'?[]:[{email:'member@example.test'}]);
    throw new Error('Unexpected authenticated dependency');
  };
  let contentClosed=false;
  const server=createServer({config,store,content:{...content,close(){contentClosed=true;content.close();}},meta:{},fetcher});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  config.origin=`http://127.0.0.1:${server.address().port}`;
  t.after(async()=>{if(server.listening)await close(server);store.close();});
  const call=async(path,{method='GET',body,token='owner-a',origin=config.origin}={})=>{
    const response=await fetch(config.origin+BASE+'/api/'+path,{method,headers:{...(token?{Authorization:`Bearer ${token}`}:{}),...(method==='POST'?{Origin:origin,'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
    return {status:response.status,data:await response.json()};
  };

  const anonymous=await call('content-workspace?kind=brands',{token:''});
  assert.equal(anonymous.status,401);assert.equal(anonymous.data.code,'http_401');assert.equal(anonymous.data.retryable,false);
  const notMember=await call('content-workspace?kind=brands',{token:'not-member'});
  assert.equal(notMember.status,403);assert.equal(notMember.data.code,'http_403');assert.equal(notMember.data.retryable,false);
  const invalidOrigin=await call('content-save',{method:'POST',origin:'https://evil.example.test',body:{kind:'brand',expectedRevision:0,requestId:'brand-http-0001',payload:brandPayload}});
  assert.equal(invalidOrigin.status,403);assert.equal(invalidOrigin.data.code,'http_403');

  const created=await call('content-save',{method:'POST',body:{kind:'brand',expectedRevision:0,requestId:'brand-http-0001',payload:brandPayload}});
  assert.equal(created.status,201);assert.equal(created.data.record.name,brandPayload.name);assert.equal(created.data.record.revision,1);
  const brandId=created.data.record.id;
  const brands=await call('content-workspace?kind=brands');
  assert.deepEqual(brands,{status:200,data:{brands:[created.data.record]}});
  const source=await call('content-sources',{method:'POST',body:{operation:'save',brandId,expectedRevision:0,requestId:'source-http-0001',source:{kind:'text',name:'Referência da pauta',text:'Informação declarada pela equipe.',confidential:true,publicable:false,provenance:{author:'Equipe',date:'2026-09-06',evidence:'Arquivo da equipe',rights:'owned'}}}});
  assert.equal(source.status,200);
  const brief=await call('content-save',{method:'POST',body:{kind:'brief',brandId,expectedRevision:0,requestId:'brief-http-0001',payload:{...briefPayload,sourceIds:[source.data.source.id]}}});
  assert.equal(brief.status,201);assert.equal(brief.data.record.brandId,brandId);
  const briefs=await call(`content-workspace?kind=briefs&brandId=${encodeURIComponent(brandId)}`);
  assert.deepEqual(briefs.data,{briefs:[brief.data.record]});
  const record=await call(`content-record?kind=brand&id=${encodeURIComponent(brandId)}`);
  assert.deepEqual(record.data,{record:created.data.record});
  const firstMemory=(await call(`content-workspace?kind=brand-revisions&brandId=${encodeURIComponent(brandId)}`)).data.brandRevisions[0];
  const update=await call('content-save',{method:'POST',body:{kind:'brand',id:brandId,expectedRevision:1,requestId:'brand-memory-http-0001',payload:{...brandPayload,name:'Marca sem anúncios v2',context:{facts:['Prova revisada'],tone:['consultivo'],authorizedMaterials:['material-2']}}}});
  assert.equal(update.status,200);assert.equal(update.data.record.revision,2);
  const history=await call(`content-workspace?kind=brand-revisions&brandId=${encodeURIComponent(brandId)}`);
  assert.deepEqual(history.data.brandRevisions.map(item=>item.revision),[2,1]);
  const oldMemory=await call(`content-record?kind=brand-revision&brandId=${encodeURIComponent(brandId)}&id=${encodeURIComponent(firstMemory.id)}`);
  assert.deepEqual(oldMemory.data.record.context,brandPayload.context);
  const foreign=await call(`content-record?kind=brand&id=${encodeURIComponent(brandId)}`,{token:'owner-b'});
  assert.equal(foreign.status,404);assert.equal(foreign.data.code,'not_found');
  const stale=await call('content-save',{method:'POST',body:{kind:'brand',id:brandId,expectedRevision:1,requestId:'brand-http-0002',payload:brandPayload}});
  assert.equal(stale.status,409);assert.deepEqual(stale.data,{error:'A marca mudou. Reabra a versão atual.',code:'revision_conflict',message:'A marca mudou. Reabra a versão atual.',retryable:false,currentRevision:2});
  await close(server);assert.equal(contentClosed,true);assert.throws(()=>content.list(ownerA,{kind:'brands'}));
});

test('content endpoints fail closed when the optional content service is not configured',async t=>{
  const store=createStore(':memory:',randomBytes(32).toString('hex'));
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const server=createServer({config,store,meta:{},fetcher:async url=>String(url).endsWith('/auth/v1/user')?Response.json({id:ownerA,email:'member@example.test',email_confirmed_at:'2026-01-01'}):Response.json([{email:'member@example.test'}])});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  config.origin=`http://127.0.0.1:${server.address().port}`;
  t.after(async()=>{await close(server);store.close();});
  const response=await fetch(config.origin+BASE+'/api/content-workspace?kind=brands',{headers:{Authorization:'Bearer fixture'}});
  assert.equal(response.status,503);assert.deepEqual(await response.json(),{error:'O espaço de conteúdo não está configurado neste ambiente.',code:'content_unavailable',message:'O espaço de conteúdo não está configurado neste ambiente.',retryable:false});
});

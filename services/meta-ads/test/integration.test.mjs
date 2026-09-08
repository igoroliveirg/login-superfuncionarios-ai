import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, createHmac } from 'node:crypto';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createStore } from '../store.mjs';
import { createServer, BASE } from '../server.mjs';
import { createMeta, verifySignedRequest } from '../meta.mjs';

const A='00000000-0000-4000-8000-000000000001', B='00000000-0000-4000-8000-000000000002';
const key=()=>randomBytes(32).toString('hex');
const signed=(secret,id)=>{
  const payload=Buffer.from(JSON.stringify({algorithm:'HMAC-SHA256',user_id:id})).toString('base64url');
  return `${createHmac('sha256',secret).update(payload).digest('base64url')}.${payload}`;
};

test('state is bound to browser, single-use and superseded by new login',()=>{
  const store=createStore(':memory:',key());
  const old=store.begin(A,'one'), current=store.begin(A,'two');
  assert.equal(store.consume(old,'one'),null);
  assert.equal(store.consume(current,'wrong'),null);
  assert.equal(store.consume(current,'two'),A);
  assert.equal(store.consume(current,'two'),null);
  store.close();
});

test('tokens are encrypted on disk and isolated by owner',()=>{
  const file=`${mkdtempSync(`${tmpdir()}/sf-meta-test-`)}/db.sqlite`;
  const store=createStore(file,key());
  store.save(A,'123','sensitive-token-test',Date.now()+60000);
  store.save(B,'456','second-token-test',Date.now()+60000);
  store.select(A,'act_11');
  assert.equal(store.get(A).token,'sensitive-token-test');
  assert.equal(store.get(B).account,null);
  store.removeMetaUser('123');
  assert.equal(store.get(A),null);
  assert.equal(store.get(B).token,'second-token-test');
  store.close();
  assert.equal(readFileSync(file).includes(Buffer.from('sensitive-token-test')),false);
  assert.equal(readFileSync(file).includes(Buffer.from('second-token-test')),false);
});

test('signed deletion rejects tampering',()=>{
  assert.equal(verifySignedRequest(signed('secret','123'),'secret').user_id,'123');
  assert.equal(verifySignedRequest(signed('secret','123'),'wrong'),null);
  assert.equal(verifySignedRequest('invalid','secret'),null);
});

test('OAuth, authentication, account authorization and disconnect end-to-end',async t=>{
  const store=createStore(':memory:',key());
  const config={origin:'http://127.0.0.1',version:'v26.0',appId:'123',configId:'456',secret:'test-secret',enabled:true,supabaseUrl:'https://auth.example.test',anon:'anon'};
  let exchanges=0;
  const meta={exchange:async()=>{exchanges++;return{metaUser:'555',token:'never-expose-me',expires:Date.now()+60000};},accounts:async()=>[{id:'act_11',name:'Account',currency:'BRL'}],overview:async()=>({spend:10}),assets:async(token,account)=>{assert.equal(token,'never-expose-me');assert.equal(account,'act_11');return{rows:[{id:'123'}]};},daily:async()=>({rows:[]})};
  const fetcher=async(_url,opts)=>new Response(JSON.stringify({id:opts.headers.Authorization==='Bearer user-b'?B:A,email_confirmed_at:'2026-01-01'}));
  const server=createServer({config,store,meta,fetcher});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  t.after(()=>{server.close();store.close();});
  const origin=`http://127.0.0.1:${server.address().port}`;config.origin=origin;
  const call=(path,options={})=>fetch(`${origin}${BASE}${path}`,{redirect:'manual',...options});
  const auth={Authorization:'Bearer user-a',Origin:origin,'Content-Type':'application/json'};
  assert.equal((await call('/api/status')).status,401);
  assert.equal((await call('/api/start',{method:'POST',headers:{...auth,Origin:'https://evil.test'}})).status,403);
  const start=await call('/api/start',{method:'POST',headers:auth});
  const cookie=start.headers.get('set-cookie').split(';')[0];
  const login=new URL((await start.json()).url);
  assert.equal(login.searchParams.get('config_id'),'456');
  assert.equal(login.searchParams.get('redirect_uri'),`${origin}${BASE}/callback`);
  const callback=`/callback?state=${login.searchParams.get('state')}&code=code-test`;
  assert.match((await call(callback)).headers.get('location'),/expired/);
  assert.match((await call(callback,{headers:{Cookie:cookie}})).headers.get('location'),/connected/);
  assert.match((await call(callback,{headers:{Cookie:cookie}})).headers.get('location'),/expired/);
  assert.equal(exchanges,1);
  const status=await (await call('/api/status',{headers:auth})).json();
  assert.equal(status.account,'act_11');
  assert.equal(JSON.stringify(status).includes('never-expose'),false);
  assert.deepEqual(await(await call('/api/status',{headers:{Authorization:'Bearer user-b'}})).json(),{connected:false});
  assert.equal((await call('/api/select',{method:'POST',headers:auth,body:JSON.stringify({account:'act_99'})})).status,403);
  assert.deepEqual(await(await call('/api/overview',{headers:auth})).json(),{spend:10});
  assert.equal((await call('/api/assets')).status,401);
  assert.equal((await call('/api/assets',{method:'POST',headers:auth})).status,405);
  assert.equal((await call('/api/assets',{headers:{Authorization:'Bearer user-b'}})).status,409);
  assert.equal((await call('/api/assets?account=act_99',{headers:auth})).status,409);
  assert.deepEqual((await(await call('/api/assets?account=act_11',{headers:auth})).json()).rows,[{id:'123',measurement:{goal:null,label:'Escolha um objetivo',result:null,cost:null,costUnit:1,targetCost:null}}]);
  assert.deepEqual(await(await call('/api/daily',{headers:auth})).json(),{rows:[]});
  const invalid=await call('/deauthorize',{method:'POST',body:new URLSearchParams({signed_request:signed('wrong','555')})});
  assert.equal(invalid.status,403);assert.ok(store.get(A));
  assert.equal((await call('/data-deletion',{method:'POST',body:new URLSearchParams({signed_request:signed('test-secret','555')})})).status,200);
  assert.equal(store.get(A),null);
  store.save(A,'555','again',Date.now()-1000);
  assert.equal((await call('/api/overview',{headers:auth})).status,409);
  assert.equal((await call('/api/disconnect',{method:'POST',headers:auth})).status,200);
  assert.equal(store.get(A),null);
});

test('metrics do not double count aliases and failures are not reported as zero',async()=>{
  const config={version:'v26.0',secret:'test'};
  const meta=createMeta(config,async()=>new Response(JSON.stringify({data:[{spend:'100',actions:[{action_type:'lead',value:'3'},{action_type:'onsite_conversion.lead_grouped',value:'3'}],purchase_roas:[{action_type:'omni_purchase',value:'2'},{action_type:'offsite_conversion.fb_pixel_purchase',value:'2'}]}]})));
  const result=await meta.overview('token','act_1','last_7d');
  assert.equal(result.leads,3);assert.equal(result.roas,2);assert.equal(result.spend,100);
  await assert.rejects(()=>meta.overview('token','act_1','anything'),/Período/);
  const bad=createMeta(config,async()=>new Response(JSON.stringify({error:{code:190,message:'secret upstream detail'}}),{status:400}));
  await assert.rejects(()=>bad.overview('token','act_1','last_7d'),e=>e.status===409&&!e.message.includes('secret'));
  const malformed=createMeta(config,async()=>new Response('{}'));
  await assert.rejects(()=>malformed.overview('token','act_1','last_7d'),/inválido/);
});

test('account pagination uses a cursor, never an untrusted next URL',async()=>{
  const urls=[];
  const meta=createMeta({version:'v26.0',secret:'test'},async url=>{
    urls.push(String(url));
    return new Response(JSON.stringify(urls.length===1?{data:[{id:'act_1'}],paging:{next:'https://evil.test/steal',cursors:{after:'next'}}}:{data:[{id:'act_2'}]}));
  });
  assert.equal((await meta.accounts('token')).length,2);
  assert.equal(urls.every(url=>url.startsWith('https://graph.facebook.com/')),true);
  assert.ok(urls[1].includes('after=next'));
});

test('user token is exchanged server-side and actual expiration retained',async()=>{
  const calls=[],expiry=Math.floor(Date.now()/1000)+40*86400;
  const config={version:'v26.0',secret:'fixture',appId:'123',origin:'https://test.example'};
  const meta=createMeta(config,async(input,opts)=>{
    const url=new URL(input);calls.push(url);
    if(url.pathname.endsWith('debug_token'))return new Response(JSON.stringify({data:{is_valid:true,app_id:'123',type:'USER',scopes:['ads_read','ads_management'],expires_at:url.searchParams.get('input_token')==='long'?expiry:Math.floor(Date.now()/1000)+3600}}));
    if(url.pathname.endsWith('/me')){assert.equal(opts.headers.Authorization,'Bearer long');return new Response('{"id":"555"}');}
    if(url.searchParams.get('grant_type')==='fb_exchange_token'){assert.equal(url.searchParams.get('fb_exchange_token'),'short');return new Response('{"access_token":"long"}');}
    return new Response('{"access_token":"short"}');
  });
  const connection=await meta.exchange('code');
  assert.equal(connection.token,'long');assert.equal(connection.expires,expiry*1000);
  assert.equal(calls.filter(u=>u.pathname.endsWith('debug_token')).length,2);
});

test('tokens belonging to another app are rejected before use',async()=>{
  const meta=createMeta({version:'v26.0',secret:'fixture',appId:'123',origin:'https://test.example'},async input=>new Response(JSON.stringify(String(input).includes('debug_token')?{data:{is_valid:true,app_id:'999',type:'USER',scopes:['ads_read','ads_management']}}:{access_token:'short'})));
  await assert.rejects(()=>meta.exchange('code'),e=>e.status===403);
});

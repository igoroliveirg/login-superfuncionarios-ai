import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),relay=require('../api/lib/user-ai.js'),handler=require('../api/super-ai.js');
test('Concurrent users preserve request-scoped identity; relay never forwards personal keys',async()=>{
 const before=process.env.SUPER_AI_BYOK_URL,oldFetch=globalThis.fetch;process.env.SUPER_AI_BYOK_URL='http://sf-meta-ads:4186/integracoes/meta/api';let calls=[];
 globalThis.fetch=async(url,options)=>{await Promise.resolve();calls.push({url,options});return Response.json({connected:options.headers.Authorization==='Bearer A',imageLimit:3});};
 try{
  const values=await Promise.all(['A','B'].map(token=>relay.run({headers:{authorization:'Bearer '+token}},()=>relay.readiness())));
  assert.equal(values[0].text,true);assert.equal(values[1].text,false);assert.deepEqual(calls.map(c=>c.options.headers.Authorization),['Bearer A','Bearer B']);
  await relay.run({headers:{authorization:'Bearer A'}},()=>relay.fetch('https://api.openai.com/v1/responses',{headers:{Authorization:'Bearer admin-must-not-leak'},body:JSON.stringify({input:[]})}));
  assert.ok(calls.every(c=>c.url.startsWith('http://sf-meta-ads:4186/')));assert.ok(!JSON.stringify(calls).includes('admin-must-not-leak'));
  await assert.rejects(()=>relay.readiness(),e=>e.status===401);
 }finally{globalThis.fetch=oldFetch;if(before===undefined)delete process.env.SUPER_AI_BYOK_URL;else process.env.SUPER_AI_BYOK_URL=before;}
});
test('Super IA uses user relay with global personal-key block on; absent own key fails closed',async()=>{
 const env={SUPER_AI_BYOK_URL:'http://sf-meta-ads:4186/integracoes/meta/api',PLATFORM_PERSONAL_AI_BLOCKED:'1',OPENAI_API_KEY:'never-use-admin',SUPER_AI_LOCAL_CODEX:'1',SUPABASE_URL:'https://auth.example.test',SUPABASE_ANON_KEY:'public'};
 const old=Object.fromEntries(Object.keys(env).map(k=>[k,process.env[k]])),oldFetch=globalThis.fetch;Object.assign(process.env,env);let relayed=0;
 globalThis.fetch=async(url,options)=>{
  if(String(url).includes('/auth/v1/user'))return Response.json({id:'fixture',email:'member@example.test'});
  if(String(url).includes('/member_access'))return Response.json([{email:'member@example.test'}]);
  if(String(url).startsWith('https://auth.example.test/'))return Response.json([]);
  assert.ok(String(url).startsWith('http://sf-meta-ads:4186/'));assert.equal(options.headers.Authorization,'Bearer user');relayed++;
  return Response.json({error:'Conecte sua própria chave OpenAI'},{status:403});
 };
 try{
  let status,body;
  await handler({method:'POST',headers:{authorization:'Bearer user'},body:{action:'turn',stage:'diagnosis',summary:{},messages:[]}},{status:s=>status=s,setHeader:()=>{},end:v=>body=JSON.parse(v)});
  assert.equal(status,403);assert.match(body.error,/própria/);assert.equal(relayed,1);
 }finally{globalThis.fetch=oldFetch;for(const[k,v]of Object.entries(old)){if(v===undefined)delete process.env[k];else process.env[k]=v;}}
});

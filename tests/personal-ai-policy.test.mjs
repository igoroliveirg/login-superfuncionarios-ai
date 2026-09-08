import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const handler=createRequire(import.meta.url)('../api/super-ai.js');
test('Personal AI policy blocks text, image and final package before paid calls or Codex fallback',async()=>{
  const patch={PLATFORM_PERSONAL_AI_BLOCKED:'1',OPENAI_API_KEY:'fixture-only',SUPER_AI_LOCAL_CODEX:'1',SUPABASE_URL:'https://auth.example.test',SUPABASE_ANON_KEY:'public-fixture'};
  const previous=Object.fromEntries(Object.keys(patch).map(k=>[k,process.env[k]]));
  const originalFetch=globalThis.fetch;let authCalls=0;
  Object.assign(process.env,patch);
  globalThis.fetch=async url=>{assert.ok(url.startsWith('https://auth.example.test/'));authCalls++;return Response.json(url.includes('/auth/')?{id:'fixture',email:'member@example.test'}:[{email:'member@example.test'}]);};
  try{
    assert.deepEqual(handler._test.readinessStatus(process.env),{text:false,image:false});
    for(const action of ['turn','image','final_prompt']){
      let status,body;
      await handler({method:'POST',headers:{authorization:'Bearer fixture'},body:{action,stage:'diagnosis'}},{status:s=>status=s,setHeader:()=>{},end:v=>body=JSON.parse(v)});
      assert.equal(status,403);assert.match(body.error,/bloqueado/);
    }
    assert.equal(authCalls,6);
  }finally{globalThis.fetch=originalFetch;for(const [key,value]of Object.entries(previous)){if(value===undefined)delete process.env[key];else process.env[key]=value;}}
});

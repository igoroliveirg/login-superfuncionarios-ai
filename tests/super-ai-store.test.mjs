import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createRequire} from 'node:module';

const root=new URL('../',import.meta.url);
const read=name=>readFile(new URL(name,root),'utf8');
const require=createRequire(import.meta.url);
const {createStore}=require(new URL('../api/lib/super-ai-store.js',import.meta.url).pathname);

const jsonResponse=(body,status=200)=>({ok:status<400,status,text:async()=>body===undefined?'':JSON.stringify(body),json:async()=>body});
function recordingFetch(route){
  const calls=[];
  const fetchImpl=async(url,options={})=>{
    const call={url:String(url),method:options.method||'GET',headers:options.headers||{},body:options.body?JSON.parse(options.body):null};
    calls.push(call);
    return route(call);
  };
  return {calls,fetchImpl};
}
function fakeRes(){
  const res={statusCode:0,body:'',headers:{},status(code){res.statusCode=code;return res;},setHeader(key,value){res.headers[key]=value;},write(){},end(chunk){res.body=chunk||'';}};
  return res;
}
async function migrationSql(){
  const files=await readdir(new URL('supabase/migrations/',root));
  const name=files.find(file=>/_member_agent_threads\.sql$/.test(file));
  assert.ok(name,'migration for member_agent_threads exists');
  assert.match(name,/^\d{14}_member_agent_threads\.sql$/,'migration follows the house timestamp convention');
  return read(`supabase/migrations/${name}`);
}

test('store records a full turn: thread created with the student token, messages and summary appended, stage advanced',async()=>{
  const {calls,fetchImpl}=recordingFetch(call=>{
    if(call.url.includes('member_agent_threads?select='))return jsonResponse([]);
    if(call.url.endsWith('/rest/v1/member_agent_threads')&&call.method==='POST')return jsonResponse([{id:'thread-1',journey:'super-ia',stage:'diagnosis',status:'active'}]);
    return jsonResponse([]);
  });
  const store=createStore({supabaseUrl:'https://example.supabase.co',anonKey:'anon-key',fetchImpl});
  const result=await store.recordTurn({token:'jwt-aluno-a',userId:'user-a',email:'Aluno.A@Example.com',stage:'diagnosis',userText:'Meu gargalo é vendas.',assistantTexts:['Decisão registrada.','Qual métrica prova isso?'],summary:{business_context:'loja de peças'}});
  assert.equal(result.threadId,'thread-1');
  const threadCreate=calls.find(call=>call.url.endsWith('/rest/v1/member_agent_threads')&&call.method==='POST');
  assert.equal(threadCreate.body.user_id,'user-a');
  assert.equal(threadCreate.body.email,'aluno.a@example.com');
  assert.equal(threadCreate.body.status,'active');
  const messageInsert=calls.find(call=>call.url.endsWith('/rest/v1/member_agent_messages')&&call.method==='POST');
  assert.deepEqual(messageInsert.body.map(row=>row.role),['user','assistant','assistant']);
  assert.ok(messageInsert.body.every(row=>row.thread_id==='thread-1'&&row.stage==='diagnosis'));
  const summaryInsert=calls.find(call=>call.url.endsWith('/rest/v1/member_agent_stage_summaries')&&call.method==='POST');
  assert.deepEqual(summaryInsert.body.summary,{business_context:'loja de peças'});
  const patch=calls.find(call=>call.method==='PATCH');
  assert.match(patch.url,/member_agent_threads\?id=eq\.thread-1&user_id=eq\.user-a/);
  assert.equal(patch.body.stage,'diagnosis');
  assert.ok(calls.every(call=>call.method!=='DELETE'),'the store never deletes anything');
  assert.ok(calls.every(call=>call.headers.Authorization==='Bearer jwt-aluno-a'&&call.headers.apikey==='anon-key'),'every write uses the student token plus anon key, never a service role');
});

test('store reuses the active thread instead of creating a second one',async()=>{
  const {calls,fetchImpl}=recordingFetch(call=>{
    if(call.url.includes('member_agent_threads?select='))return jsonResponse([{id:'thread-9',journey:'super-ia',stage:'solution',status:'active'}]);
    return jsonResponse([]);
  });
  const store=createStore({supabaseUrl:'https://example.supabase.co',anonKey:'anon-key',fetchImpl});
  const result=await store.recordTurn({token:'jwt',userId:'user-a',email:'a@example.com',stage:'solution',userText:'Resposta.',assistantTexts:['Pergunta?'],summary:{solution:'x'}});
  assert.equal(result.threadId,'thread-9');
  assert.ok(!calls.some(call=>call.url.endsWith('/rest/v1/member_agent_threads')&&call.method==='POST'),'no duplicate thread insert');
});

test('reset is an EVENT: the active thread is marked reset and preserved, never deleted',async()=>{
  const {calls,fetchImpl}=recordingFetch(call=>{
    if(call.method==='PATCH')return jsonResponse([{id:'thread-1',status:'reset'}]);
    return jsonResponse([]);
  });
  const store=createStore({supabaseUrl:'https://example.supabase.co',anonKey:'anon-key',fetchImpl});
  const result=await store.recordReset({token:'jwt',userId:'user-a'});
  assert.deepEqual(result.resetThreadIds,['thread-1']);
  const patch=calls.find(call=>call.method==='PATCH');
  assert.match(patch.url,/member_agent_threads\?user_id=eq\.user-a&journey=eq\.super-ia&status=eq\.active/);
  assert.equal(patch.body.status,'reset');
  assert.ok(calls.every(call=>call.method!=='DELETE'));
});

test('loadActiveJourney returns thread, ordered messages and the latest summary, or null when nothing is active',async()=>{
  const thread={id:'thread-1',journey:'super-ia',stage:'solution',status:'active',created_at:'2026-08-28T00:00:00Z',updated_at:'2026-08-28T00:10:00Z'};
  const {fetchImpl}=recordingFetch(call=>{
    if(call.url.includes('member_agent_threads?select='))return jsonResponse([thread]);
    if(call.url.includes('member_agent_messages?select='))return jsonResponse([{role:'user',content:'Vendas.',stage:'diagnosis',created_at:'2026-08-28T00:01:00Z'}]);
    if(call.url.includes('member_agent_stage_summaries?select='))return jsonResponse([{stage:'solution',summary:{constraint:'follow-up'},created_at:'2026-08-28T00:09:00Z'}]);
    return jsonResponse([]);
  });
  const store=createStore({supabaseUrl:'https://example.supabase.co',anonKey:'anon-key',fetchImpl});
  const journey=await store.loadActiveJourney({token:'jwt',userId:'user-a'});
  assert.equal(journey.thread.id,'thread-1');
  assert.equal(journey.messages.length,1);
  assert.deepEqual(journey.summary,{constraint:'follow-up'});
  const empty=createStore({supabaseUrl:'https://example.supabase.co',anonKey:'anon-key',fetchImpl:async()=>jsonResponse([])});
  assert.equal(await empty.loadActiveJourney({token:'jwt',userId:'user-a'}),null);
});

test('handler still answers the turn when the store throws: fail-open proven end-to-end',async()=>{
  process.env.SUPABASE_URL='https://example.supabase.co';
  process.env.SUPABASE_ANON_KEY='anon-key';
  process.env.OPENAI_API_KEY='test-key';
  delete process.env.SUPER_AI_LOCAL_CODEX;
  const handler=require(new URL('../api/super-ai.js',import.meta.url).pathname);
  const turn={message:'Decisão registrada.',question:'Qual métrica prova o gargalo?',question_type:'open',options:[],ready_to_approve:false,summary:{business_context:'x'}};
  const originalFetch=global.fetch;
  global.fetch=async(url,options={})=>{
    const target=String(url);
    if(target.includes('/auth/v1/user'))return jsonResponse({id:'user-failopen',email:'a@example.com'});
    if(target.includes('/rest/v1/member_access'))return jsonResponse([{email:'a@example.com'}]);
    if(target.includes('api.openai.com/v1/responses'))return jsonResponse({output_text:JSON.stringify(turn)});
    if(target.includes('/rest/v1/member_agent_'))throw new Error('database exploded');
    throw new Error(`unexpected fetch ${target}`);
  };
  try{
    const res=fakeRes();
    await handler({method:'POST',headers:{authorization:'Bearer jwt'},body:{action:'turn',stage:'diagnosis',question_number:1,question_limit:6,summary:{},approvals:[],messages:[{role:'user',text:'Vendas.'}]}},res);
    assert.equal(res.statusCode,200);
    const payload=JSON.parse(res.body);
    assert.equal(payload.message,'Decisão registrada.');
    assert.equal(payload.thread_id,undefined);
    assert.ok(!payload.error);
  }finally{global.fetch=originalFetch;}
});

test('handler persists a successful turn and returns the thread id to the client',async()=>{
  process.env.SUPABASE_URL='https://example.supabase.co';
  process.env.SUPABASE_ANON_KEY='anon-key';
  process.env.OPENAI_API_KEY='test-key';
  delete process.env.SUPER_AI_LOCAL_CODEX;
  const handler=require(new URL('../api/super-ai.js',import.meta.url).pathname);
  const turn={message:'Decisão.',question:'Próxima?',question_type:'open',options:[],ready_to_approve:false,summary:{business_context:'x'}};
  const persisted=[];
  const originalFetch=global.fetch;
  global.fetch=async(url,options={})=>{
    const target=String(url);
    const method=options.method||'GET';
    if(target.includes('/auth/v1/user'))return jsonResponse({id:'user-persist',email:'a@example.com'});
    if(target.includes('/rest/v1/member_access'))return jsonResponse([{email:'a@example.com'}]);
    if(target.includes('api.openai.com/v1/responses'))return jsonResponse({output_text:JSON.stringify(turn)});
    if(target.includes('/rest/v1/member_agent_')){
      persisted.push({target,method,body:options.body?JSON.parse(options.body):null});
      if(target.includes('member_agent_threads?select='))return jsonResponse([]);
      if(target.endsWith('/rest/v1/member_agent_threads')&&method==='POST')return jsonResponse([{id:'thread-77',journey:'super-ia',stage:'diagnosis',status:'active'}]);
      return jsonResponse([]);
    }
    throw new Error(`unexpected fetch ${target}`);
  };
  try{
    const res=fakeRes();
    await handler({method:'POST',headers:{authorization:'Bearer jwt'},body:{action:'turn',stage:'diagnosis',question_number:1,question_limit:6,summary:{},approvals:[],messages:[{role:'user',text:'Vendas.'}]}},res);
    assert.equal(res.statusCode,200);
    assert.equal(JSON.parse(res.body).thread_id,'thread-77');
    assert.ok(persisted.some(call=>call.target.endsWith('/rest/v1/member_agent_messages')));
    assert.ok(persisted.some(call=>call.target.endsWith('/rest/v1/member_agent_stage_summaries')));
  }finally{global.fetch=originalFetch;}
});

test('journey and reset actions are fail-open and never require the model key',async()=>{
  process.env.SUPABASE_URL='https://example.supabase.co';
  process.env.SUPABASE_ANON_KEY='anon-key';
  delete process.env.OPENAI_API_KEY;
  delete process.env.SUPER_AI_LOCAL_CODEX;
  const handler=require(new URL('../api/super-ai.js',import.meta.url).pathname);
  const originalFetch=global.fetch;
  global.fetch=async(url)=>{
    const target=String(url);
    if(target.includes('/auth/v1/user'))return jsonResponse({id:'user-journey',email:'a@example.com'});
    if(target.includes('/rest/v1/member_access'))return jsonResponse([{email:'a@example.com'}]);
    if(target.includes('/rest/v1/member_agent_'))throw new Error('missing table');
    throw new Error(`unexpected fetch ${target}`);
  };
  try{
    const journeyRes=fakeRes();
    await handler({method:'POST',headers:{authorization:'Bearer jwt'},body:{action:'journey'}},journeyRes);
    assert.equal(journeyRes.statusCode,200);
    assert.deepEqual(JSON.parse(journeyRes.body),{journey:null,degraded:true});
    const resetRes=fakeRes();
    await handler({method:'POST',headers:{authorization:'Bearer jwt'},body:{action:'reset_event',stage:'diagnosis'}},resetRes);
    assert.equal(resetRes.statusCode,200);
    assert.deepEqual(JSON.parse(resetRes.body),{ok:false,degraded:true});
  }finally{global.fetch=originalFetch;process.env.OPENAI_API_KEY='test-key';}
});

test('migration creates the three journey tables with the agreed identity keying',async()=>{
  const sql=await migrationSql();
  assert.match(sql,/create table if not exists public\.member_agent_threads[\s\S]*?user_id uuid not null references auth\.users\(id\) on delete cascade/);
  assert.match(sql,/member_agent_threads[\s\S]*?email text not null/);
  assert.match(sql,/journey text not null default 'super-ia'/);
  assert.match(sql,/stage text not null default 'diagnosis' check \(stage in \('diagnosis','solution','wireframe','screens','frontend','backend','deploy'\)\)/);
  assert.match(sql,/status text not null default 'active' check \(status in \('active','reset','completed'\)\)/);
  assert.match(sql,/create table if not exists public\.member_agent_messages[\s\S]*?thread_id uuid not null references public\.member_agent_threads\(id\) on delete cascade/);
  assert.match(sql,/member_agent_messages[\s\S]*?role text not null check \(role in \('user','assistant'\)\)/);
  assert.match(sql,/create table if not exists public\.member_agent_stage_summaries[\s\S]*?summary jsonb not null/);
  assert.doesNotMatch(sql,/service_role/i);
  assert.doesNotMatch(sql,/delete from/i,'the migration never destroys journey data');
});

test('RLS shape: every policy is per-student and gated by member_has_access, append-only where it matters',async()=>{
  const sql=await migrationSql();
  for(const table of ['member_agent_threads','member_agent_messages','member_agent_stage_summaries']){
    assert.match(sql,new RegExp(`alter table public\\.${table} enable row level security`));
  }
  const policies=sql.split(/create policy /).slice(1);
  assert.ok(policies.length>=7,'threads select/insert/update plus messages and summaries select/insert');
  for(const policy of policies){
    assert.match(policy,/public\.member_has_access\(\)/,'every policy requires the allowlist');
    assert.match(policy,/auth\.uid\(\)/,'every policy is scoped to the student');
  }
  assert.doesNotMatch(sql,/create policy \S+ on public\.member_agent_messages\s+for (update|delete)/,'messages are append-only');
  assert.doesNotMatch(sql,/create policy \S+ on public\.member_agent_stage_summaries\s+for (update|delete)/,'summaries are append-only');
  assert.match(sql,/revoke all on public\.member_agent_threads, public\.member_agent_messages, public\.member_agent_stage_summaries from anon, authenticated/);
  assert.match(sql,/grant select, insert on public\.member_agent_threads to authenticated/);
  assert.match(sql,/grant update \(stage, status, updated_at\) on public\.member_agent_threads to authenticated/);
  assert.match(sql,/grant select, insert on public\.member_agent_messages to authenticated/);
  assert.match(sql,/grant select, insert on public\.member_agent_stage_summaries to authenticated/);
  assert.doesNotMatch(sql,/grant [^;]*delete[^;]*member_agent/i,'no delete grant on any journey table');
});

// Fixtures documentadas para o ambiente com Postgres real: aplicar a migration,
// executar os inserts abaixo como cada aluno autenticado e provar que o SELECT
// cruzado volta zero linhas. Aqui só validamos a forma; a execução fica todo.
const rlsFixtures={
  alunoA:{uid:'00000000-0000-4000-8000-00000000000a',email:'aluno.a@example.com',
    insert:"insert into public.member_agent_threads (user_id,email,journey,stage) values ('00000000-0000-4000-8000-00000000000a','aluno.a@example.com','super-ia','diagnosis');"},
  alunoB:{uid:'00000000-0000-4000-8000-00000000000b',email:'aluno.b@example.com',
    crossRead:"select * from public.member_agent_threads where user_id = '00000000-0000-4000-8000-00000000000a';"}
};
test('RLS two-student fixtures run against a live Postgres',{todo:'requires a real database: apply the migration, sign in as each fixture student, run rlsFixtures.alunoA.insert as A and rlsFixtures.alunoB.crossRead as B, expect zero rows'},()=>{
  assert.ok(rlsFixtures.alunoA.insert.includes(rlsFixtures.alunoA.uid));
  assert.ok(rlsFixtures.alunoB.crossRead.includes(rlsFixtures.alunoA.uid));
});

test('store module is pure and runtime-agnostic: no env access, no service role, student token only',async()=>{
  const store=await read('api/lib/super-ai-store.js');
  assert.doesNotMatch(store,/process\.env/);
  assert.doesNotMatch(store,/service_role|SERVICE_ROLE/);
  assert.doesNotMatch(store,/require\(['"]node:/,'no runtime-specific imports');
  assert.match(store,/Authorization:`Bearer \$\{token\}`/);
  assert.match(store,/fetchImpl\|\|globalThis\.fetch/);
});

test('client treats localStorage as cache: loads the server journey, adopts it only when ahead, and degrades to today behavior',async()=>{
  const client=await read('super-ai.js');
  assert.match(client,/threadId:null/);
  assert.match(client,/async function loadServerJourney\(\)/);
  assert.match(client,/action:'journey'/);
  assert.match(client,/function stateFromJourney\(journey\)/);
  assert.match(client,/if\(result\?\.degraded\|\|data\.status==='working'\) return;/);
  assert.match(client,/journeyScore\(rebuilt\)>journeyScore\(data\)/);
  assert.match(client,/if\(result\.thread_id\)data\.threadId=result\.thread_id;/);
  assert.match(client,/checkReadiness\(\);loadServerJourney\(\);/);
  assert.match(client,/\} catch \{\}\n  \}\n  function artifactStore/,'journey sync failures stay silent');
});

test('client reset registers the server event before restarting locally',async()=>{
  const client=await read('super-ai.js');
  assert.match(client,/data-super-reset[^\n]*request\(\{action:'reset_event',stage:currentStage\(\)\.id\}\)\.catch\(\(\)=>\{\}\);volatileImage=null/);
});

test('persistence integration in the API is thin and placed before the model key gate',async()=>{
  const api=await read('api/super-ai.js');
  assert.match(api,/require\('\.\/lib\/super-ai-store'\)/);
  assert.match(api,/fail-open/);
  const journeyAt=api.indexOf("action==='journey'");
  const modelGateAt=api.indexOf('A Super IA ainda não foi conectada');
  assert.ok(journeyAt>-1&&modelGateAt>journeyAt,'journey resume works even without a model key');
  assert.match(api,/try\{result\.thread_id=await persistTurn\(req,user,body,result\);\}/);
  assert.match(api,/catch\(error\)\{console\.error\('super-ai turn persistence failed \(fail-open\):',error\.message\);\}/);
});

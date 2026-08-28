import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {webcrypto} from 'node:crypto';
import vm from 'node:vm';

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
async function superIaHarness(){
  const source=await read('super-ai.js');
  const context={
    window:{MEMBER_CONFIG:{siteUrl:'https://login.example.com/'}},
    document:{addEventListener:()=>{}},
    location:{origin:'https://local.example',hash:''},
    localStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},
    crypto:webcrypto,
    TextEncoder,
    setTimeout:()=>0,clearTimeout:()=>{},
    requestAnimationFrame:()=>{}
  };
  vm.runInNewContext(source,context);
  return context.window.SuperIA;
}

// ---------------------------------------------------------------------------
// Store: ensureThread por id, recusa de thread encerrada, createThread
// ---------------------------------------------------------------------------

const threadA={id:'thread-a',journey:'super-ia',stage:'solution',status:'active',created_at:'2026-08-20T12:00:00Z',updated_at:'2026-08-27T12:00:00Z'};
const threadB={id:'thread-b',journey:'super-ia',stage:'diagnosis',status:'active',created_at:'2026-08-27T12:00:00Z',updated_at:'2026-08-27T12:00:00Z'};

test('ensureThread with an explicit threadId returns that thread through an owner-scoped query and never creates another',async()=>{
  const {calls,fetchImpl}=recordingFetch(call=>{
    if(call.url.includes('id=eq.thread-a'))return jsonResponse([threadA]);
    return jsonResponse([]);
  });
  const store=createStore({supabaseUrl:'https://example.supabase.co',anonKey:'anon-key',fetchImpl});
  const thread=await store.ensureThread({token:'jwt-aluno-a',userId:'user-a',email:'a@example.com',threadId:'thread-a'});
  assert.equal(thread.id,'thread-a');
  assert.equal(calls.length,1);
  assert.match(calls[0].url,/member_agent_threads\?select=[^&]+&id=eq\.thread-a&user_id=eq\.user-a&limit=1$/,'the query itself filters by owner; RLS with the student token is the real gate');
  assert.doesNotMatch(calls[0].url,/status=eq\.active/,'the lookup is by id, with the status validated afterwards for a clear error');
  assert.ok(calls.every(call=>call.method==='GET'),'no thread insert when the id resolves');
  assert.equal(calls[0].headers.Authorization,'Bearer jwt-aluno-a');
});

test('ensureThread refuses a reset or completed thread with a clear error, and an unknown or foreign id resolves to none',async()=>{
  const closed=createStore({supabaseUrl:'https://example.supabase.co',anonKey:'anon-key',fetchImpl:async()=>jsonResponse([{...threadA,status:'reset'}])});
  await assert.rejects(()=>closed.ensureThread({token:'jwt',userId:'user-a',email:'a@example.com',threadId:'thread-a'}),error=>{
    assert.equal(error.status,409);
    assert.match(error.message,/encerrada e não aceita novas mensagens/);
    return true;
  });
  const missing=createStore({supabaseUrl:'https://example.supabase.co',anonKey:'anon-key',fetchImpl:async()=>jsonResponse([])});
  await assert.rejects(()=>missing.ensureThread({token:'jwt',userId:'user-b',email:'b@example.com',threadId:'thread-a'}),error=>{
    assert.equal(error.status,404,'a thread of another student comes back empty under RLS and fails clearly');
    return true;
  });
});

test('createThread always inserts a new active thread without touching the currently active one',async()=>{
  const {calls,fetchImpl}=recordingFetch(call=>{
    if(call.method==='POST')return jsonResponse([threadB]);
    return jsonResponse([threadA]);
  });
  const store=createStore({supabaseUrl:'https://example.supabase.co',anonKey:'anon-key',fetchImpl});
  const created=await store.createThread({token:'jwt-aluno-a',userId:'user-a',email:'Aluno.A@Example.com'});
  assert.equal(created.id,'thread-b');
  assert.equal(calls.length,1,'one insert, zero reads: the active thread is never consulted nor reused');
  assert.equal(calls[0].method,'POST');
  assert.deepEqual(calls[0].body,{user_id:'user-a',email:'aluno.a@example.com',journey:'super-ia',stage:'diagnosis',status:'active'});
});

test('recordTurn with a threadId writes messages, summary and stage patch into THAT thread only',async()=>{
  const {calls,fetchImpl}=recordingFetch(call=>{
    if(call.url.includes('id=eq.thread-a'))return jsonResponse([threadA]);
    return jsonResponse([]);
  });
  const store=createStore({supabaseUrl:'https://example.supabase.co',anonKey:'anon-key',fetchImpl});
  const result=await store.recordTurn({token:'jwt',userId:'user-a',email:'a@example.com',stage:'solution',threadId:'thread-a',userText:'Resposta.',assistantTexts:['Pergunta?'],summary:{solution:'x'}});
  assert.equal(result.threadId,'thread-a');
  const messageInsert=calls.find(call=>call.url.endsWith('/rest/v1/member_agent_messages')&&call.method==='POST');
  assert.ok(messageInsert.body.every(row=>row.thread_id==='thread-a'));
  const summaryInsert=calls.find(call=>call.url.endsWith('/rest/v1/member_agent_stage_summaries')&&call.method==='POST');
  assert.equal(summaryInsert.body.thread_id,'thread-a');
  const patch=calls.find(call=>call.method==='PATCH');
  assert.match(patch.url,/member_agent_threads\?id=eq\.thread-a&user_id=eq\.user-a/);
  assert.ok(!calls.some(call=>call.url.includes('status=eq.active&order=created_at.desc')),'the server never guesses the active thread when the id is explicit');
});

test('recordReset with a threadId closes only that thread; without it the original journey-wide behavior stays',async()=>{
  const {calls,fetchImpl}=recordingFetch(call=>call.method==='PATCH'?jsonResponse([{id:'thread-a',status:'reset'}]):jsonResponse([]));
  const store=createStore({supabaseUrl:'https://example.supabase.co',anonKey:'anon-key',fetchImpl});
  const scoped=await store.recordReset({token:'jwt',userId:'user-a',threadId:'thread-a'});
  assert.deepEqual(scoped.resetThreadIds,['thread-a']);
  assert.match(calls[0].url,/member_agent_threads\?id=eq\.thread-a&user_id=eq\.user-a&status=eq\.active$/);
  await store.recordReset({token:'jwt',userId:'user-a'});
  assert.match(calls[1].url,/member_agent_threads\?user_id=eq\.user-a&journey=eq\.super-ia&status=eq\.active$/);
});

// ---------------------------------------------------------------------------
// API: turno com thread_id, isolamento entre threads do MESMO aluno, compat
// ---------------------------------------------------------------------------

const turnResult={message:'Decisão.',question:'Próxima?',question_type:'open',options:[],ready_to_approve:false,summary:{business_context:'x'}};
function turnEnv(){
  process.env.SUPABASE_URL='https://example.supabase.co';
  process.env.SUPABASE_ANON_KEY='anon-key';
  process.env.OPENAI_API_KEY='test-key';
  delete process.env.SUPER_AI_LOCAL_CODEX;
}
// Mock com DUAS threads do mesmo aluno: registra toda escrita por thread.
function twoThreadFetch(capture){
  return async(url,options={})=>{
    const target=String(url);
    const method=options.method||'GET';
    if(target.includes('/auth/v1/user'))return jsonResponse({id:'user-a',email:'a@example.com'});
    if(target.includes('/rest/v1/member_access'))return jsonResponse([{email:'a@example.com'}]);
    if(target.includes('/rest/v1/member_dossiers'))return jsonResponse([]);
    if(target.includes('api.openai.com/v1/responses')){capture.openaiBody=JSON.parse(options.body);return jsonResponse({output_text:JSON.stringify(turnResult)});}
    if(target.includes('/rest/v1/member_agent_')){
      capture.persisted.push({target,method,body:options.body?JSON.parse(options.body):null});
      if(target.includes('id=eq.thread-a'))return jsonResponse([threadA]);
      if(target.includes('id=eq.thread-b'))return jsonResponse([threadB]);
      if(target.includes('status=eq.active&order=created_at.desc'))return jsonResponse([threadB]);
      return jsonResponse([]);
    }
    throw new Error(`unexpected fetch ${target}`);
  };
}
async function runTurn(body){
  turnEnv();
  const handler=require(new URL('../api/super-ai.js',import.meta.url).pathname);
  const capture={persisted:[],openaiBody:null};
  const originalFetch=global.fetch;
  global.fetch=twoThreadFetch(capture);
  try{
    const res=fakeRes();
    await handler({method:'POST',headers:{authorization:'Bearer jwt'},body},res);
    return {res,capture};
  }finally{global.fetch=originalFetch;}
}

test('a turn with thread_id persists into that exact thread and never touches the sibling thread of the SAME student',async()=>{
  const {res,capture}=await runTurn({action:'turn',stage:'solution',question_number:1,question_limit:5,summary:{},approvals:[],messages:[{role:'user',text:'Resposta.'}],thread_id:'thread-a'});
  assert.equal(res.statusCode,200);
  assert.equal(JSON.parse(res.body).thread_id,'thread-a');
  const writes=capture.persisted.filter(call=>call.method!=='GET');
  assert.ok(writes.length>=2,'messages and stage patch were written');
  for(const write of writes){
    const rows=Array.isArray(write.body)?write.body:[write.body];
    for(const row of rows)if(row&&'thread_id' in row)assert.equal(row.thread_id,'thread-a');
    if(write.method==='PATCH')assert.match(write.target,/id=eq\.thread-a/);
  }
  assert.ok(!capture.persisted.some(call=>JSON.stringify(call).includes('thread-b')),'thread B of the same student is never read nor written');
  assert.ok(!capture.persisted.some(call=>call.target.includes('status=eq.active&order=created_at.desc')),'the active-thread guess is skipped entirely');
});

test('a turn WITHOUT thread_id keeps the original behavior end to end: active-thread lookup and byte-identical model input',async()=>{
  const {res,capture}=await runTurn({action:'turn',stage:'diagnosis',question_number:1,question_limit:6,summary:{},approvals:[],messages:[{role:'user',text:'Vendas.'}]});
  assert.equal(res.statusCode,200);
  assert.equal(JSON.parse(res.body).thread_id,'thread-b','falls back to the active thread as today');
  assert.ok(capture.persisted.some(call=>call.target.includes('status=eq.active&order=created_at.desc')),'the compat path still finds the active thread');
  const {_test}=require(new URL('../api/super-ai.js',import.meta.url).pathname);
  const expected=JSON.stringify(_test.limitValue({summary:{},approvals:[],messages:[{role:'user',text:'Vendas.'}],question_number:1,question_limit:6}));
  assert.equal(capture.openaiBody.input[1].content,expected,'model input stays byte-identical to the pre-ticket-20 turn');
});

test('a turn aimed at a closed thread stays fail-open: the student gets the answer, nothing is persisted',async()=>{
  turnEnv();
  const handler=require(new URL('../api/super-ai.js',import.meta.url).pathname);
  const originalFetch=global.fetch;
  const writes=[];
  global.fetch=async(url,options={})=>{
    const target=String(url);
    if(target.includes('/auth/v1/user'))return jsonResponse({id:'user-a',email:'a@example.com'});
    if(target.includes('/rest/v1/member_access'))return jsonResponse([{email:'a@example.com'}]);
    if(target.includes('/rest/v1/member_dossiers'))return jsonResponse([]);
    if(target.includes('api.openai.com/v1/responses'))return jsonResponse({output_text:JSON.stringify(turnResult)});
    if(target.includes('id=eq.thread-a'))return jsonResponse([{...threadA,status:'reset'}]);
    if(target.includes('/rest/v1/member_agent_')){if((options.method||'GET')!=='GET')writes.push(target);return jsonResponse([]);}
    throw new Error(`unexpected fetch ${target}`);
  };
  try{
    const res=fakeRes();
    await handler({method:'POST',headers:{authorization:'Bearer jwt'},body:{action:'turn',stage:'solution',question_number:1,question_limit:5,summary:{},approvals:[],messages:[{role:'user',text:'Oi.'}],thread_id:'thread-a'}},res);
    assert.equal(res.statusCode,200);
    const payload=JSON.parse(res.body);
    assert.equal(payload.message,'Decisão.');
    assert.equal(payload.thread_id,undefined,'no thread id is returned when the closed thread refused the turn');
    assert.deepEqual(writes,[],'zero writes reach a reset thread');
  }finally{global.fetch=originalFetch;}
});

// ---------------------------------------------------------------------------
// API: new_journey e transcript, fail-open e antes do gate da chave do modelo
// ---------------------------------------------------------------------------

function preGateEnv(){
  process.env.SUPABASE_URL='https://example.supabase.co';
  process.env.SUPABASE_ANON_KEY='anon-key';
  delete process.env.OPENAI_API_KEY;
  delete process.env.SUPER_AI_LOCAL_CODEX;
}

test('new_journey creates a fresh thread and answers its id without requiring the model key',async()=>{
  preGateEnv();
  const handler=require(new URL('../api/super-ai.js',import.meta.url).pathname);
  const originalFetch=global.fetch;
  const writes=[];
  global.fetch=async(url,options={})=>{
    const target=String(url);
    if(target.includes('/auth/v1/user'))return jsonResponse({id:'user-a',email:'a@example.com'});
    if(target.includes('/rest/v1/member_access'))return jsonResponse([{email:'a@example.com'}]);
    if(target.endsWith('/rest/v1/member_agent_threads')&&options.method==='POST'){writes.push(JSON.parse(options.body));return jsonResponse([threadB]);}
    throw new Error(`unexpected fetch ${target}`);
  };
  try{
    const res=fakeRes();
    await handler({method:'POST',headers:{authorization:'Bearer jwt'},body:{action:'new_journey'}},res);
    assert.equal(res.statusCode,200);
    const payload=JSON.parse(res.body);
    assert.equal(payload.thread_id,'thread-b');
    assert.equal(payload.thread.status,'active');
    assert.equal(writes.length,1,'exactly one insert; the currently active thread is left untouched');
  }finally{global.fetch=originalFetch;process.env.OPENAI_API_KEY='test-key';}
});

test('new_journey and transcript are fail-open when the store explodes; transcript without thread_id degrades to an empty list',async()=>{
  preGateEnv();
  const handler=require(new URL('../api/super-ai.js',import.meta.url).pathname);
  const originalFetch=global.fetch;
  global.fetch=async(url)=>{
    const target=String(url);
    if(target.includes('/auth/v1/user'))return jsonResponse({id:'user-a',email:'a@example.com'});
    if(target.includes('/rest/v1/member_access'))return jsonResponse([{email:'a@example.com'}]);
    if(target.includes('/rest/v1/member_agent_'))throw new Error('missing table');
    throw new Error(`unexpected fetch ${target}`);
  };
  try{
    const created=fakeRes();
    await handler({method:'POST',headers:{authorization:'Bearer jwt'},body:{action:'new_journey'}},created);
    assert.equal(created.statusCode,200);
    assert.deepEqual(JSON.parse(created.body),{thread_id:null,degraded:true});
    const transcript=fakeRes();
    await handler({method:'POST',headers:{authorization:'Bearer jwt'},body:{action:'transcript',thread_id:'thread-a'}},transcript);
    assert.equal(transcript.statusCode,200);
    assert.deepEqual(JSON.parse(transcript.body),{messages:[],degraded:true});
    const blank=fakeRes();
    await handler({method:'POST',headers:{authorization:'Bearer jwt'},body:{action:'transcript'}},blank);
    assert.deepEqual(JSON.parse(blank.body),{messages:[]});
  }finally{global.fetch=originalFetch;process.env.OPENAI_API_KEY='test-key';}
});

test('transcript answers the ordered thread conversation read-only, and journey accepts an explicit thread_id',async()=>{
  preGateEnv();
  const handler=require(new URL('../api/super-ai.js',import.meta.url).pathname);
  const originalFetch=global.fetch;
  const calls=[];
  global.fetch=async(url,options={})=>{
    const target=String(url);
    calls.push({target,method:options.method||'GET'});
    if(target.includes('/auth/v1/user'))return jsonResponse({id:'user-a',email:'a@example.com'});
    if(target.includes('/rest/v1/member_access'))return jsonResponse([{email:'a@example.com'}]);
    if(target.includes('member_agent_messages?select='))return jsonResponse([{role:'user',content:'Vendas.',stage:'diagnosis',created_at:'2026-08-20T12:01:00Z'},{role:'assistant',content:'Qual métrica?',stage:'diagnosis',created_at:'2026-08-20T12:02:00Z'}]);
    if(target.includes('id=eq.thread-a'))return jsonResponse([threadA]);
    if(target.includes('member_agent_stage_summaries?select='))return jsonResponse([]);
    throw new Error(`unexpected fetch ${target}`);
  };
  try{
    const transcript=fakeRes();
    await handler({method:'POST',headers:{authorization:'Bearer jwt'},body:{action:'transcript',thread_id:'thread-a'}},transcript);
    assert.equal(transcript.statusCode,200);
    const messages=JSON.parse(transcript.body).messages;
    assert.deepEqual(messages.map(item=>item.role),['user','assistant']);
    const transcriptCall=calls.find(call=>call.target.includes('member_agent_messages?select='));
    assert.match(transcriptCall.target,/thread_id=eq\.thread-a&order=created_at\.asc$/);
    assert.ok(calls.every(call=>call.method==='GET'),'transcript is read-only end to end');
    const journey=fakeRes();
    await handler({method:'POST',headers:{authorization:'Bearer jwt'},body:{action:'journey',thread_id:'thread-a'}},journey);
    assert.equal(JSON.parse(journey.body).journey.thread.id,'thread-a');
  }finally{global.fetch=originalFetch;process.env.OPENAI_API_KEY='test-key';}
});

test('the multi-journey actions sit before the model key gate in the handler source',async()=>{
  const api=await read('api/super-ai.js');
  const modelGateAt=api.indexOf('A Super IA ainda não foi conectada');
  for(const action of ["action==='new_journey'","action==='transcript'"]){
    const at=api.indexOf(action);
    assert.ok(at>-1&&at<modelGateAt,`${action} works without a model key`);
  }
});

// ---------------------------------------------------------------------------
// Front: funcoes puras do hub (storageKey por thread, payload com thread, troca)
// ---------------------------------------------------------------------------

test('threadStorageKey isolates the local cache per thread and keeps the legacy key when no thread is selected',async()=>{
  const {_test}=await superIaHarness();
  assert.equal(_test.threadStorageKey('immersao-super-ia:user-a','thread-a'),'immersao-super-ia:user-a:t:thread-a');
  assert.equal(_test.threadStorageKey('immersao-super-ia:user-a','thread-b'),'immersao-super-ia:user-a:t:thread-b');
  assert.equal(_test.threadStorageKey('immersao-super-ia:user-a',null),'immersao-super-ia:user-a','no selected thread: today\'s key, today\'s experience');
  assert.notEqual(_test.threadStorageKey('immersao-super-ia:user-a','thread-a'),_test.threadStorageKey('immersao-super-ia:user-a','thread-b'),'caches of two threads never share a key');
});

test('threadScopedPayload adds the selected thread to turn and reset only, and leaves everything else untouched',async()=>{
  const {_test}=await superIaHarness();
  const turn={action:'turn',stage:'solution'};
  // JSON round-trip: objetos nascem no realm do vm e deepStrictEqual compara prototipos.
  assert.deepEqual(JSON.parse(JSON.stringify(_test.threadScopedPayload(turn,'thread-a'))),{action:'turn',stage:'solution',thread_id:'thread-a'});
  assert.deepEqual(JSON.parse(JSON.stringify(_test.threadScopedPayload({action:'reset_event',stage:'solution'},'thread-a'))),{action:'reset_event',stage:'solution',thread_id:'thread-a'});
  assert.equal(_test.threadScopedPayload(turn,null),turn,'without a selected thread the payload object is the very same: byte-identical request');
  assert.equal(_test.threadScopedPayload({action:'turn',thread_id:'thread-b'},'thread-a').thread_id,'thread-b','an explicit thread_id always wins');
  const readiness={action:'readiness',stage:'solution'};
  assert.equal(_test.threadScopedPayload(readiness,'thread-a'),readiness,'other actions never gain a thread_id');
});

test('historyViewModel becomes the hub: two active journeys of the same student show up, the selected one marked as current',async()=>{
  const {_test}=await superIaHarness();
  const journeys=[
    {id:'thread-a',stage:'solution',status:'active',created_at:'2026-08-20T12:00:00Z',summaries:{}},
    {id:'thread-b',stage:'diagnosis',status:'active',created_at:'2026-08-27T12:00:00Z',summaries:{}}
  ];
  const model=JSON.parse(JSON.stringify(_test.historyViewModel(journeys,'thread-a')));
  assert.ok(model,'with 2+ journeys the hub exists even without previous journeys');
  assert.deepEqual(model.items.map(item=>item.id),['thread-b','thread-a'],'newest active first');
  assert.deepEqual(model.items.map(item=>item.isCurrent),[false,true],'only the selected thread is current; the other active one is switchable');
  assert.equal(model.previousCount,0);
  assert.equal(model.activeCount,2);
  const fallback=JSON.parse(JSON.stringify(_test.historyViewModel(journeys,null)));
  assert.deepEqual(fallback.items.map(item=>item.isCurrent),[true,false],'without a selection the newest active is treated as current, matching the server fallback');
  assert.equal(_test.historyViewModel([{id:'thread-a',stage:'solution',status:'active',created_at:'2026-08-20T12:00:00Z',summaries:{}}],'thread-a'),null,'a single active journey keeps the page exactly as today: no hub');
});

// ---------------------------------------------------------------------------
// Zero em-dash nas superficies novas do ticket 20
// ---------------------------------------------------------------------------

test('every ticket 117-20 surface is free of em-dashes',async()=>{
  const emdash='—';
  const store=await read('api/lib/super-ai-store.js');
  assert.ok(!store.includes(emdash),'store has no em-dash');
  const api=await read('api/super-ai.js');
  const persistBlock=api.slice(api.indexOf('Ticket 117-20: thread_id explicito'),api.indexOf('// Dossiê do aluno (ticket 117-12)'));
  assert.ok(persistBlock.length>0&&!persistBlock.includes(emdash),'persistTurn additions have no em-dash');
  const actionsBlock=api.slice(api.indexOf('Ticket 117-20: thread_id opcional'),api.indexOf('A Super IA ainda não foi conectada'));
  assert.ok(actionsBlock.length>0&&!actionsBlock.includes(emdash),'multi-journey actions have no em-dash');
  const client=await read('super-ai.js');
  const storageBlock=client.slice(client.indexOf('Ticket 117-20: estado local POR THREAD'),client.indexOf('const currentStage'));
  assert.ok(storageBlock.length>0&&!storageBlock.includes(emdash),'per-thread storage block has no em-dash');
  const hubBlock=client.slice(client.indexOf('Ticket 117-20: hub de jornadas'),client.indexOf('// Jornada server-side (ticket 117-08)'));
  assert.ok(hubBlock.length>0&&!hubBlock.includes(emdash),'hub block has no em-dash');
  const css=await read('super-ai.css');
  const cssBlock=css.slice(css.indexOf('Ticket 117-20'),css.indexOf('Ticket 117-18: motion do chat'));
  assert.ok(cssBlock.length>0&&!cssBlock.includes(emdash),'hub styles have no em-dash');
});

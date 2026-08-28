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
// Store: listJourneys (PostgREST mockado)
// ---------------------------------------------------------------------------

test('listJourneys lists every thread of the student (all statuses) in two requests, aggregating the latest summary per stage',async()=>{
  const threads=[
    {id:'t-reset',journey:'super-ia',stage:'solution',status:'reset',created_at:'2026-08-10T12:00:00Z',updated_at:'2026-08-11T12:00:00Z'},
    {id:'t-live',journey:'super-ia',stage:'wireframe',status:'active',created_at:'2026-08-01T12:00:00Z',updated_at:'2026-08-20T13:00:00Z'}
  ];
  const summaries=[
    {thread_id:'t-reset',stage:'diagnosis',summary:{constraint:'versão nova'},created_at:'2026-08-10T14:00:00Z'},
    {thread_id:'t-reset',stage:'diagnosis',summary:{constraint:'versão velha'},created_at:'2026-08-10T13:00:00Z'},
    {thread_id:'t-reset',stage:'solution',summary:{solution:'follow-up'},created_at:'2026-08-10T15:00:00Z'}
  ];
  const {calls,fetchImpl}=recordingFetch(call=>{
    if(call.url.includes('member_agent_threads?select='))return jsonResponse(threads);
    if(call.url.includes('member_agent_stage_summaries?select='))return jsonResponse(summaries);
    return jsonResponse([]);
  });
  const store=createStore({supabaseUrl:'https://example.supabase.co',anonKey:'anon-key',fetchImpl});
  const journeys=await store.listJourneys({token:'jwt-aluno-a',userId:'user-a'});
  assert.equal(calls.length,2,'threads plus one in.() summaries request, never N+1');
  assert.match(calls[0].url,/member_agent_threads\?select=id,journey,stage,status,created_at,updated_at&user_id=eq\.user-a&journey=eq\.super-ia&order=created_at\.desc$/);
  assert.doesNotMatch(calls[0].url,/status=eq/,'no status filter: active, reset and completed all come back');
  assert.match(calls[1].url,/member_agent_stage_summaries\?select=thread_id,stage,summary,created_at&thread_id=in\.\(t-reset,t-live\)&order=created_at\.desc$/);
  assert.ok(calls.every(call=>call.method==='GET'),'history is read-only: no write ever leaves the store');
  assert.ok(calls.every(call=>call.headers.Authorization==='Bearer jwt-aluno-a'&&call.headers.apikey==='anon-key'),'student token plus anon key, never a service role');
  assert.deepEqual(journeys.map(item=>item.id),['t-live','t-reset'],'the active journey comes first');
  assert.deepEqual(journeys[1].summaries,{diagnosis:{constraint:'versão nova'},solution:{solution:'follow-up'}},'latest summary version wins per stage');
  assert.deepEqual(journeys[0].summaries,{});
});

test('listJourneys with no threads returns [] without a second request',async()=>{
  const {calls,fetchImpl}=recordingFetch(()=>jsonResponse([]));
  const store=createStore({supabaseUrl:'https://example.supabase.co',anonKey:'anon-key',fetchImpl});
  assert.deepEqual(await store.listJourneys({token:'jwt',userId:'user-x'}),[]);
  assert.equal(calls.length,1);
});

test('two students never share a request: each listJourneys call carries its own token and user filter',async()=>{
  const {calls,fetchImpl}=recordingFetch(call=>{
    if(call.url.includes('user_id=eq.user-a'))return jsonResponse([{id:'t-a',journey:'super-ia',stage:'diagnosis',status:'reset',created_at:'2026-08-01T12:00:00Z',updated_at:'2026-08-01T12:00:00Z'}]);
    if(call.url.includes('user_id=eq.user-b'))return jsonResponse([{id:'t-b',journey:'super-ia',stage:'deploy',status:'completed',created_at:'2026-08-02T12:00:00Z',updated_at:'2026-08-02T12:00:00Z'}]);
    return jsonResponse([]);
  });
  const store=createStore({supabaseUrl:'https://example.supabase.co',anonKey:'anon-key',fetchImpl});
  const ofA=await store.listJourneys({token:'jwt-aluno-a',userId:'user-a'});
  const ofB=await store.listJourneys({token:'jwt-aluno-b',userId:'user-b'});
  assert.deepEqual(ofA.map(item=>item.id),['t-a']);
  assert.deepEqual(ofB.map(item=>item.id),['t-b']);
  for(const call of calls){
    if(call.url.includes('user_id=eq.user-a')||call.url.includes('in.(t-a)'))assert.equal(call.headers.Authorization,'Bearer jwt-aluno-a');
    if(call.url.includes('user_id=eq.user-b')||call.url.includes('in.(t-b)'))assert.equal(call.headers.Authorization,'Bearer jwt-aluno-b');
  }
});

// ---------------------------------------------------------------------------
// API: action journeys (fail-open, antes do gate da chave do modelo)
// ---------------------------------------------------------------------------

test('action journeys answers the aggregated history for the authenticated student',async()=>{
  process.env.SUPABASE_URL='https://example.supabase.co';
  process.env.SUPABASE_ANON_KEY='anon-key';
  delete process.env.OPENAI_API_KEY;
  delete process.env.SUPER_AI_LOCAL_CODEX;
  const handler=require(new URL('../api/super-ai.js',import.meta.url).pathname);
  const originalFetch=global.fetch;
  global.fetch=async(url)=>{
    const target=String(url);
    if(target.includes('/auth/v1/user'))return jsonResponse({id:'user-hist',email:'a@example.com'});
    if(target.includes('/rest/v1/member_access'))return jsonResponse([{email:'a@example.com'}]);
    if(target.includes('member_agent_threads?select='))return jsonResponse([{id:'t-1',journey:'super-ia',stage:'solution',status:'reset',created_at:'2026-08-10T12:00:00Z',updated_at:'2026-08-10T12:00:00Z'}]);
    if(target.includes('member_agent_stage_summaries?select='))return jsonResponse([{thread_id:'t-1',stage:'diagnosis',summary:{metric:'conversão'},created_at:'2026-08-10T12:30:00Z'}]);
    throw new Error(`unexpected fetch ${target}`);
  };
  try{
    const res=fakeRes();
    await handler({method:'POST',headers:{authorization:'Bearer jwt'},body:{action:'journeys'}},res);
    assert.equal(res.statusCode,200);
    const payload=JSON.parse(res.body);
    assert.equal(payload.degraded,undefined);
    assert.equal(payload.journeys.length,1);
    assert.deepEqual(payload.journeys[0].summaries,{diagnosis:{metric:'conversão'}});
  }finally{global.fetch=originalFetch;}
});

test('action journeys is fail-open and never requires the model key: store failure degrades to an empty list',async()=>{
  process.env.SUPABASE_URL='https://example.supabase.co';
  process.env.SUPABASE_ANON_KEY='anon-key';
  delete process.env.OPENAI_API_KEY;
  delete process.env.SUPER_AI_LOCAL_CODEX;
  const handler=require(new URL('../api/super-ai.js',import.meta.url).pathname);
  const originalFetch=global.fetch;
  global.fetch=async(url)=>{
    const target=String(url);
    if(target.includes('/auth/v1/user'))return jsonResponse({id:'user-hist',email:'a@example.com'});
    if(target.includes('/rest/v1/member_access'))return jsonResponse([{email:'a@example.com'}]);
    if(target.includes('/rest/v1/member_agent_'))throw new Error('missing table');
    throw new Error(`unexpected fetch ${target}`);
  };
  try{
    const res=fakeRes();
    await handler({method:'POST',headers:{authorization:'Bearer jwt'},body:{action:'journeys'}},res);
    assert.equal(res.statusCode,200);
    assert.deepEqual(JSON.parse(res.body),{journeys:[],degraded:true});
  }finally{global.fetch=originalFetch;process.env.OPENAI_API_KEY='test-key';}
});

test('action journeys sits before the model key gate in the handler source',async()=>{
  const api=await read('api/super-ai.js');
  const journeysAt=api.indexOf("action==='journeys'");
  const modelGateAt=api.indexOf('A Super IA ainda não foi conectada');
  assert.ok(journeysAt>-1&&modelGateAt>journeysAt,'history works even without a model key');
});

// ---------------------------------------------------------------------------
// Front: viewmodel puro (executado em vm) + fiação read-only
// ---------------------------------------------------------------------------

test('historyViewModel: empty state is honest, no previous journey means no section at all',async()=>{
  const superIa=await superIaHarness();
  assert.equal(superIa._test.historyViewModel([]),null);
  assert.equal(superIa._test.historyViewModel(undefined),null);
  assert.equal(superIa._test.historyViewModel([{id:'t-live',stage:'diagnosis',status:'active',created_at:'2026-08-20T12:00:00Z',summaries:{}}]),null,'only an active journey: nothing to revisit');
});

test('historyViewModel: active first, readable PT-BR status and stage, dossier labels on the structured summary fields',async()=>{
  const superIa=await superIaHarness();
  // JSON round-trip: o viewmodel nasce no realm do vm e deepStrictEqual compara protótipos.
  const model=JSON.parse(JSON.stringify(superIa._test.historyViewModel([
    {id:'t-old',stage:'solution',status:'reset',created_at:'2026-08-10T12:00:00Z',summaries:{
      diagnosis:{business_context:'Loja de peças',constraint:'Follow-up manual',evidence:['20 orçamentos parados','Planilha desatualizada']},
      solution:{solution:'Sistema de follow-up',users:['Vendedor']}
    }},
    {id:'t-done',stage:'deploy',status:'completed',created_at:'2026-07-01T12:00:00Z',summaries:{}},
    {id:'t-live',stage:'wireframe',status:'active',created_at:'2026-08-20T12:00:00Z',summaries:{diagnosis:{metric:'Taxa de conversão'}}}
  ])));
  assert.deepEqual(model.items.map(item=>item.id),['t-live','t-old','t-done'],'active first, then newest previous journeys');
  assert.deepEqual(model.items.map(item=>item.statusLabel),['Ativa','Resetada','Concluída']);
  assert.equal(model.items[0].isActive,true);
  assert.equal(model.previousCount,2);
  assert.equal(model.items[1].stageLabel,'Definição da solução');
  assert.equal(model.items[2].stageLabel,'Deploy');
  for(const item of model.items)assert.match(item.dateLabel,/^\d{2}\/\d{2}\/\d{4}$/,'date rendered in PT-BR day/month/year');
  const detail=model.items[1].details;
  assert.deepEqual(detail.map(group=>group.stageLabel),['Diagnóstico','Definição da solução'],'decisions grouped per stage in journey order');
  assert.deepEqual(detail[0].fields.map(field=>field.label),['Contexto do negócio','Gargalo','Evidências'],'labels match the dossier vocabulary');
  assert.deepEqual(detail[0].fields.find(field=>field.label==='Evidências').value,['20 orçamentos parados','Planilha desatualizada']);
  assert.deepEqual(model.items[2].details,[],'a journey without summaries still lists cleanly');
});

test('historyDate: PT-BR format for valid dates, empty string for garbage',async()=>{
  const superIa=await superIaHarness();
  assert.match(superIa._test.historyDate('2026-08-10T12:00:00Z'),/^\d{2}\/\d{2}\/\d{4}$/);
  assert.equal(superIa._test.historyDate(''),'');
  assert.equal(superIa._test.historyDate('not-a-date'),'');
});

test('front wiring: section rendered from the viewmodel, journeys action loaded silently, read-only detail with no editing surface',async()=>{
  const client=await read('super-ai.js');
  assert.match(client,/\$\{decisionLedger\(\)\}\n\s*\$\{journeyHistorySection\(\)\}/,'the section renders below the decision ledger');
  assert.match(client,/async function loadJourneyHistory\(\)/);
  assert.match(client,/action:'journeys'/);
  assert.match(client,/if\(result\?\.degraded\|\|!Array\.isArray\(result\?\.journeys\)\) return;/,'degraded or broken responses keep the page exactly as today');
  assert.match(client,/loadServerJourney\(\);loadJourneyHistory\(\);/,'history loads on render, after the active journey sync');
  const section=client.slice(client.indexOf('function journeyHistorySection()'),client.indexOf('// Jornada server-side (ticket 117-08)'));
  assert.ok(section.length>0,'journeyHistorySection exists before the ticket 08 block');
  assert.match(section,/if\(!model\) return '';/,'no previous journey: the section disappears entirely');
  assert.match(section,/Jornadas anteriores/i);
  for(const editing of ['<form','<textarea','data-super-form','contenteditable','deliverMessage','recordTurn','submitAnswer'])assert.ok(!section.includes(editing),`read-only view never exposes ${editing}`);
  assert.match(section,/item\.id===openHistoryId&&!item\.isActive/,'only non-active journeys open the read-only detail');
});

// ---------------------------------------------------------------------------
// Zero em-dash nas superfícies novas do ticket 17
// ---------------------------------------------------------------------------

test('every ticket 117-17 surface is free of em-dashes',async()=>{
  const store=await read('api/lib/super-ai-store.js');
  assert.ok(!store.includes('\u2014'),'store has no em-dash');
  const api=await read('api/super-ai.js');
  const apiBlock=api.slice(api.indexOf('Ticket 117-17'),api.indexOf('A Super IA ainda não foi conectada'));
  assert.ok(apiBlock.length>0&&!apiBlock.includes('\u2014'),'handler block has no em-dash');
  const client=await read('super-ai.js');
  const clientBlock=client.slice(client.indexOf('Ticket 117-17'),client.indexOf('// Jornada server-side (ticket 117-08)'));
  assert.ok(clientBlock.length>0&&!clientBlock.includes('\u2014'),'front history block has no em-dash');
  const css=await read('super-ai.css');
  const cssBlock=css.slice(css.indexOf('Ticket 117-17'));
  assert.ok(cssBlock.length>0&&!cssBlock.includes('\u2014'),'history styles have no em-dash');
});

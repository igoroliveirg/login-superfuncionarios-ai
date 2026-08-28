import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {createHash,webcrypto} from 'node:crypto';
import vm from 'node:vm';

const root=new URL('../',import.meta.url);
const read=name=>readFile(new URL(name,root),'utf8');
const require=createRequire(import.meta.url);
const {kitEntryFromSummary}=require(new URL('../api/lib/kit-entry.js',import.meta.url).pathname);
const handler=require(new URL('../api/kit-callback.js',import.meta.url).pathname);

const sha256=text=>createHash('sha256').update(text).digest('hex');

// ---------------------------------------------------------------------------
// Migration shape (padrão da casa: o SQL é o contrato)
// ---------------------------------------------------------------------------

async function kitTokensSql(){
  const files=await readdir(new URL('supabase/migrations/',root));
  const name=files.find(file=>/_member_kit_tokens\.sql$/.test(file));
  assert.ok(name,'migration for member_kit_tokens exists');
  assert.match(name,/^\d{14}_member_kit_tokens\.sql$/,'migration follows the house timestamp convention');
  return read(`supabase/migrations/${name}`);
}

test('member_kit_tokens migration: hash-only capability tokens, own insert/select under RLS',async()=>{
  const sql=await kitTokensSql();
  assert.match(sql,/create table if not exists public\.member_kit_tokens[\s\S]*?user_id uuid not null references auth\.users\(id\) on delete cascade/);
  assert.match(sql,/token_hash text not null unique/);
  assert.match(sql,/revoked_at timestamptz/);
  assert.match(sql,/token_hash ~ '\^\[0-9a-f\]\{64\}\$'/,'only sha256 hex digests are storable, never the raw token');
  assert.match(sql,/alter table public\.member_kit_tokens enable row level security/);
  assert.match(sql,/create policy member_kit_tokens_own_read on public\.member_kit_tokens\s+for select to authenticated\s+using \(user_id = auth\.uid\(\) and public\.member_has_access\(\)\)/);
  assert.match(sql,/create policy member_kit_tokens_own_insert on public\.member_kit_tokens\s+for insert to authenticated\s+with check \(user_id = auth\.uid\(\) and public\.member_has_access\(\)\)/);
  assert.match(sql,/revoke all on public\.member_kit_tokens from anon, authenticated/);
  assert.match(sql,/grant select, insert on public\.member_kit_tokens to authenticated/);
  assert.doesNotMatch(sql,/service_role/i);
});

test('kit_report_milestone RPC: security definer, token hash lookup, fail-closed boolean',async()=>{
  const sql=await kitTokensSql();
  assert.match(sql,/create or replace function public\.kit_report_milestone\(p_token text, p_milestone text, p_payload jsonb default '\{\}'::jsonb\)/);
  assert.match(sql,/returns boolean/);
  assert.match(sql,/security definer/);
  assert.match(sql,/encode\(digest\(p_token, 'sha256'\), 'hex'\)/);
  assert.match(sql,/from public\.member_kit_tokens\s+where token_hash = v_hash and revoked_at is null/);
  assert.match(sql,/exception when others then\s+return false/,'unexpected errors never leak, they become false');
  assert.match(sql,/grant execute on function public\.kit_report_milestone\(text, text, jsonb\) to anon/,'the terminal has no JWT: anon must be able to call the RPC');
  assert.match(sql,/revoke all on function public\.kit_report_milestone\(text, text, jsonb\) from public/);
});

test('RPC attribution comes only from the token owner: no user parameter, event inserted as the owner',async()=>{
  const sql=await kitTokensSql();
  assert.doesNotMatch(sql,/p_user/,'the caller can never choose which student reports');
  assert.match(sql,/select id, user_id into v_token_id, v_user_id/);
  assert.match(sql,/insert into public\.member_events \(user_id, event_type, target, payload\)\s+values \(v_user_id, 'project_milestone', p_milestone,/);
  assert.match(sql,/'source', 'kit'/);
});

test('RPC milestone allowlist reuses the member_events slug regex and rate limits per token',async()=>{
  const sql=await kitTokensSql();
  const eventsSql=await read('supabase/migrations/20260828120000_member_events.sql');
  const slugRegex="'^[a-z][a-z0-9_]{1,63}$'";
  assert.ok(eventsSql.includes(slugRegex),'the member_events check still defines the slug shape');
  assert.ok(sql.includes(`p_milestone !~ ${slugRegex}`),'the RPC validates milestones with the exact same regex');
  assert.match(sql,/v_recent >= 60/,'max 60 milestones per token');
  assert.match(sql,/interval '24 hours'/);
  assert.match(sql,/payload->>'kit_token_id' = v_token_id::text/,'the rate limit counts per token, so a leaked token cannot spam');
});

// ---------------------------------------------------------------------------
// Endpoint api/kit-callback.js (fetch mockado)
// ---------------------------------------------------------------------------

function fakeRes(){
  const state={status:0,headers:{},body:''};
  return {state,status(code){state.status=code;},setHeader(key,value){state.headers[key]=value;},end(body){state.body=body;}};
}

async function callHandler({method='POST',body,fetchImpl,env={SUPABASE_URL:'https://supabase.example.com',SUPABASE_ANON_KEY:'anon-key'}}={}){
  const originalFetch=globalThis.fetch;
  const originalEnv={SUPABASE_URL:process.env.SUPABASE_URL,SUPABASE_ANON_KEY:process.env.SUPABASE_ANON_KEY};
  for(const key of ['SUPABASE_URL','SUPABASE_ANON_KEY']){
    if(env[key]===undefined)delete process.env[key];else process.env[key]=env[key];
  }
  if(fetchImpl)globalThis.fetch=fetchImpl;
  const res=fakeRes();
  try{await handler({method,body,headers:{}},res);}
  finally{
    globalThis.fetch=originalFetch;
    for(const key of ['SUPABASE_URL','SUPABASE_ANON_KEY']){
      if(originalEnv[key]===undefined)delete process.env[key];else process.env[key]=originalEnv[key];
    }
  }
  return res.state;
}

const validToken='a'.repeat(64);

test('a valid token reports the milestone through the anon RPC and returns ok:true',async()=>{
  const requests=[];
  const state=await callHandler({
    body:{token:validToken,milestone:'install_done',payload:{step:'gate-deploy'}},
    fetchImpl:async(url,options)=>{requests.push({url,options});return {ok:true,json:async()=>true};}
  });
  assert.equal(state.status,200);
  assert.deepEqual(JSON.parse(state.body),{ok:true});
  assert.equal(requests.length,1);
  assert.equal(requests[0].url,'https://supabase.example.com/rest/v1/rpc/kit_report_milestone');
  assert.equal(requests[0].options.method,'POST');
  assert.equal(requests[0].options.headers.apikey,'anon-key');
  assert.equal(requests[0].options.headers.Authorization,'Bearer anon-key');
  const body=JSON.parse(requests[0].options.body);
  assert.deepEqual(Object.keys(body).sort(),['p_milestone','p_payload','p_token'],'no user identifier crosses the endpoint: attribution lives in the RPC');
  assert.equal(body.p_token,validToken);
  assert.equal(body.p_milestone,'install_done');
  assert.deepEqual(body.p_payload,{step:'gate-deploy'});
});

test('an invalid token returns a bare ok:false without detail',async()=>{
  const state=await callHandler({
    body:{token:'b'.repeat(64),milestone:'install_done'},
    fetchImpl:async()=>({ok:true,json:async()=>false})
  });
  assert.equal(state.status,200);
  assert.equal(state.body,'{"ok":false}');
});

test('fail-closed: network error, non-ok response, bad input and missing configuration all return ok:false',async()=>{
  const boom=async()=>{throw new Error('network down');};
  for(const scenario of [
    {body:{token:validToken,milestone:'install_done'},fetchImpl:boom},
    {body:{token:validToken,milestone:'install_done'},fetchImpl:async()=>({ok:false,json:async()=>({message:'oops'})})},
    {body:{milestone:'install_done'},fetchImpl:async()=>({ok:true,json:async()=>true})},
    {body:{token:validToken},fetchImpl:async()=>({ok:true,json:async()=>true})},
    {body:{token:validToken,milestone:'install_done'},fetchImpl:async()=>({ok:true,json:async()=>true}),env:{}},
    {body:null,fetchImpl:async()=>({ok:true,json:async()=>true})}
  ]){
    const state=await callHandler(scenario);
    assert.equal(state.status,200);
    assert.equal(state.body,'{"ok":false}');
  }
});

test('only POST is accepted',async()=>{
  const state=await callHandler({method:'GET',fetchImpl:async()=>{throw new Error('must not be called');}});
  assert.equal(state.status,405);
  assert.equal(JSON.parse(state.body).ok,false);
});

test('two tokens: each call forwards exactly its own token, one student cannot report as another',async()=>{
  const tokenA='a'.repeat(64),tokenB='b'.repeat(64);
  const seen=[];
  const fetchImpl=async(url,options)=>{
    const body=JSON.parse(options.body);
    seen.push(body.p_token);
    return {ok:true,json:async()=>body.p_token===tokenA};
  };
  const first=await callHandler({body:{token:tokenA,milestone:'app_live'},fetchImpl});
  const second=await callHandler({body:{token:tokenB,milestone:'app_live'},fetchImpl});
  assert.deepEqual(JSON.parse(first.body),{ok:true});
  assert.deepEqual(JSON.parse(second.body),{ok:false});
  assert.deepEqual(seen,[tokenA,tokenB]);
});

test('endpoint source uses only the anon key and never a privileged credential',async()=>{
  const source=await read('api/kit-callback.js');
  assert.match(source,/SUPABASE_ANON_KEY/);
  assert.doesNotMatch(source,/service/i);
  assert.doesNotMatch(source,/SECRET/);
});

// ---------------------------------------------------------------------------
// Front super-ai.js: mint do token + hash + fail-open (executado em vm)
// ---------------------------------------------------------------------------

async function superIaHarness({memberDb}={}){
  const source=await read('super-ai.js');
  const context={
    window:{memberDb,MEMBER_CONFIG:{supabaseUrl:'https://supabase.example.com',supabaseAnonKey:'anon',siteUrl:'https://login.example.com/'}},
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

test('front sha256 helper matches the known test vector',async()=>{
  const superIa=await superIaHarness();
  const digest=await superIa._test.sha256Hex('abc');
  assert.equal(digest,'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  assert.equal(digest,sha256('abc'));
});

test('armKitCallbacks mints a 64-hex token, stores only its hash for the signed-in student and resolves both placeholders',async()=>{
  const inserts=[];
  const superIa=await superIaHarness({memberDb:{
    session:{access_token:'access',user:{id:'member-1',email:'member@example.com'}},
    insert:async(table,rows)=>inserts.push({table,rows})
  }});
  const kitEntry=kitEntryFromSummary({});
  await superIa._test.armKitCallbacks(kitEntry);
  assert.ok(!kitEntry.entry_prompt.includes('{{CALLBACK'),'both placeholders are gone');
  const token=kitEntry.entry_prompt.match(/"token":"([0-9a-f]{64})"/)?.[1];
  assert.ok(token,'the curl example carries the minted 64-hex token');
  assert.ok(kitEntry.entry_prompt.includes(`O token deste\nprojeto é: ${token}`));
  assert.ok(kitEntry.entry_prompt.includes("https://login.example.com/api/kit-callback"),'the callback URL comes from MEMBER_CONFIG.siteUrl without a trailing slash');
  assert.equal(inserts.length,1);
  assert.equal(inserts[0].table,'member_kit_tokens');
  const [row]=inserts[0].rows;
  assert.equal(row.user_id,'member-1');
  assert.equal(row.token_hash,sha256(token),'the server side only ever sees the sha256 of the token');
  assert.match(row.label,/^super-ia /);
  assert.ok(!JSON.stringify(inserts).includes(token),'the raw token never reaches the database payload');
});

test('armKitCallbacks fail-open: insert failure or missing session degrades to TOKEN-INDISPONIVEL',async()=>{
  const failing=await superIaHarness({memberDb:{
    session:{access_token:'access',user:{id:'member-1'}},
    insert:async()=>{throw new Error('rls denied');}
  }});
  const broken=kitEntryFromSummary({});
  await failing._test.armKitCallbacks(broken);
  assert.ok(!broken.entry_prompt.includes('{{CALLBACK'));
  assert.ok(broken.entry_prompt.includes('TOKEN-INDISPONIVEL'));

  const inserts=[];
  const signedOut=await superIaHarness({memberDb:{session:null,insert:async(...call)=>inserts.push(call)}});
  const offline=kitEntryFromSummary({});
  await signedOut._test.armKitCallbacks(offline);
  assert.equal(inserts.length,0,'no session means no token row');
  assert.ok(offline.entry_prompt.includes('TOKEN-INDISPONIVEL'));
});

test('generateFinal arms the callbacks before persisting the package',async()=>{
  const client=await read('super-ai.js');
  assert.match(client,/if\(result\.kit_entry\) await armKitCallbacks\(result\.kit_entry\);/);
  assert.match(client,/member_kit_tokens/);
});

// ---------------------------------------------------------------------------
// Entry prompt: instrução de marcos com degradação honesta, determinismo
// ---------------------------------------------------------------------------

test('entry prompt instructs milestone callbacks with placeholders and honest offline degradation',()=>{
  const {entry_prompt}=kitEntryFromSummary({});
  assert.ok(entry_prompt.includes('{{CALLBACK_TOKEN}}'));
  assert.ok(entry_prompt.includes("curl -sS -X POST '{{CALLBACK_URL}}/api/kit-callback'"));
  for(const milestone of ['install_done','deploy_approved','app_live'])assert.ok(entry_prompt.includes(milestone));
  assert.ok(entry_prompt.includes('TOKEN-INDISPONIVEL'),'the entry explains the disarmed state to the agent');
  assert.ok(entry_prompt.includes('MILESTONES.md'),'offline milestones queue locally instead of blocking');
  assert.ok(entry_prompt.includes('Marcos pendentes nunca travam a instalação nem o deploy.'));
});

test('callback additions keep the entry deterministic and every new source free of em-dash',async()=>{
  const first=kitEntryFromSummary({});
  const second=kitEntryFromSummary({});
  assert.equal(first.entry_prompt,second.entry_prompt);
  for(const name of ['api/kit-callback.js','supabase/migrations/20260828230000_member_kit_tokens.sql']){
    assert.ok(!(await read(name)).includes('—'),`${name} has no em-dash`);
  }
});

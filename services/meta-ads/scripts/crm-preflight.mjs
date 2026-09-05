// Administrator preflight only: migration + synthetic permission grant live inside
// one transaction which always rolls back. No lead/contact records are printed.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const [host,owner,account]=process.argv.slice(2);
if(host!=='imersao-ia-vps'||! /^[a-f0-9-]{36}$/.test(owner||'')||!/^act_[0-9]+$/.test(account||''))throw Error('Usage: node scripts/crm-preflight.mjs imersao-ia-vps <verified owner UUID> <verified Meta account>');
const source=readFileSync(new URL('../migrations/001-commercial-snapshot.sql',import.meta.url),'utf8');
if((source.match(/^begin;$/gm)||[]).length!==1||(source.match(/^commit;$/gm)||[]).length!==1)throw Error('Migration transaction envelope changed; manual review required.');
const body=source.replace(/^begin;$/m,'').replace(/^commit;$/m,'');
const sql=`\\set ON_ERROR_STOP on
begin;
set local lock_timeout='2s';
set local statement_timeout='15s';
${body}
insert into sf_meta_private.crm_access(owner,account) values ('${owner}','${account}') on conflict(owner,account) do update set enabled=true;
select set_config('request.jwt.claim.sub','${owner}',true) is not null as identity_set;
set local role authenticated;
with report as materialized (select public.sf_meta_commercial_snapshot('${account}',(now() at time zone 'America/Sao_Paulo')::date-7,(now() at time zone 'America/Sao_Paulo')::date,'America/Sao_Paulo') as r)
select jsonb_build_object('authorized',r->'scope'->>'owner'='${owner}','account_matches',r->'scope'->>'account'='${account}','currency',r->'snapshot'->>'currency','complete',r->'snapshot'->'complete','leads',jsonb_array_length(r->'snapshot'->'leads'),'meetings',jsonb_array_length(r->'snapshot'->'meetings'),'payments',jsonb_array_length(r->'snapshot'->'payments'),'catalog_entries',jsonb_array_length(r->'catalog'),'response_bytes',octet_length(r::text)) from report;
reset role;
rollback;
`;
try{
  const out=execFileSync('ssh',['-o','BatchMode=yes','-o','ConnectTimeout=10',host,'docker exec -i supabase-db psql -X -q -U postgres -d postgres -At'],{input:sql,encoding:'utf8',timeout:60000,maxBuffer:1048576});
  const result=out.split('\n').find(line=>line.startsWith('{'));
  if(!result)throw Error('No aggregate verification returned.');
  const summary=JSON.parse(result);
  if(summary.authorized!==true||summary.account_matches!==true||summary.complete!==true||summary.currency!=='BRL'||!['leads','meetings','payments','catalog_entries','response_bytes'].every(key=>Number.isSafeInteger(summary[key])&&summary[key]>=0))throw Error('Invalid aggregate verification.');
  console.log(result);console.log('Preflight passed; transaction rolled back. No access grant or migration persisted.');
}catch(error){
  console.error('CRM preflight failed; connection closes and transaction rolls back.');
  // psql errors may include SQL internals. Keep output bounded; no token is used.
  if(error.stderr)console.error(String(error.stderr).split('\n').filter(line=>/ERROR:|DETAIL:|HINT:/.test(line)).slice(0,5).join('\n'));
  process.exitCode=1;
}

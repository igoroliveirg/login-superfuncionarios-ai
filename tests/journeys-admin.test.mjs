import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';

const execFileP=promisify(execFile);
const root=new URL('../',import.meta.url);
const scriptPath=new URL('scripts/journeys-admin.sh',root).pathname;
// Tests must never reach production even if the shell exports the flag.
const cleanEnv={...process.env};delete cleanEnv.CONFIRM_PRODUCTION;
const runScript=async(...args)=>{
  try{const {stdout,stderr}=await execFileP('bash',[scriptPath,...args],{env:cleanEnv});return {code:0,stdout,stderr};}
  catch(error){return {code:error.code,stdout:error.stdout??'',stderr:error.stderr??''};}
};
const sqlFor=async mode=>{
  const result=await runScript('sql',mode);
  assert.equal(result.code,0,`sql ${mode} prints locally without any confirmation: ${result.stderr}`);
  return result.stdout;
};
const refusal='Refusing to touch production. Re-run with CONFIRM_PRODUCTION=1 after explicit approval.';

test('journeys-admin.sh parses under bash -n',async()=>{
  await execFileP('bash',['-n',scriptPath]);
});

test('every database subcommand refuses to run without CONFIRM_PRODUCTION=1, using the house refusal phrase',async()=>{
  const attempts=[['list','aluno@example.com'],['show','0123456789abcdef'],['show','0123456789abcdef','--messages'],['export','aluno@example.com'],['delete','aluno@example.com'],['delete','aluno@example.com','--apply']];
  for(const args of attempts){
    const result=await runScript(...args);
    assert.equal(result.code,2,`${args.join(' ')} exits 2`);
    assert.ok(result.stderr.includes(refusal),`${args.join(' ')} prints the refusal phrase`);
    assert.equal(result.stdout,'',`${args.join(' ')} produces no output before the gate`);
  }
});

test('injection-shaped inputs are rejected by validation before the production gate',async()=>{
  const badEmails=["bob'; drop table x--@a.com",'a b@c.com','semarroba.com','a@b@c.com','x@y.z;rm -rf /'];
  for(const email of badEmails){
    for(const command of ['list','export','delete']){
      const result=await runScript(command,email);
      assert.equal(result.code,2);
      assert.match(result.stderr,/Invalid email/);
      assert.ok(!result.stderr.includes(refusal),'validation fails first, no production message');
    }
  }
  for(const thread of ["1234567'; delete from x--",'short','zzzzzzzzzz','12345678 or 1=1']){
    const result=await runScript('show',thread);
    assert.equal(result.code,2);
    assert.match(result.stderr,/Invalid thread id/);
  }
});

test('missing arguments and unknown subcommands print usage and fail',async()=>{
  for(const args of [[],['list'],['show'],['export'],['delete'],['journeys'],['sql','nope']]){
    const result=await runScript(...args);
    assert.equal(result.code,2,`${args.join(' ')||'(no args)'} exits 2`);
  }
  const help=await runScript('--help');
  assert.equal(help.code,0);
  assert.match(help.stdout,/CONFIRM_PRODUCTION=1/);
});

test('script follows the production script house pattern: host alias, psql flags, gate placed before any ssh',async()=>{
  const script=await readFile(scriptPath,'utf8');
  assert.match(script,/readonly HOST="imersao-ia-vps"/);
  assert.match(script,/docker exec -i supabase-db psql -X -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -At/);
  assert.match(script,/ssh -o BatchMode=yes "\$HOST"/);
  assert.match(script,/confirm_production\n\s+sql_list \| run_psql "email=\$email"/);
  assert.match(script,/confirm_production\n\s+sql_show "\$with_messages" \| run_psql "thread=\$thread"/);
  assert.match(script,/confirm_production\n\s+sql_export \| run_psql "email=\$email"/);
  assert.match(script,/confirm_production\n\s+if \[\[ "\$\{3:-\}" == "--apply" \]\]/,'delete gates before choosing dry run or apply');
  assert.match(script,/DRY_RUN=1 \(no rows deleted; export first, then re-run with --apply\)/);
  assert.doesNotMatch(script,/\u{2014}/u,'no em-dash anywhere in the script');
});

test('values reach SQL only through quoted psql variables, never raw interpolation',async()=>{
  const script=await readFile(scriptPath,'utf8');
  assert.match(script,/run_psql "email=\$email"/);
  assert.match(script,/run_psql "thread=\$thread"/);
  assert.doesNotMatch(script,/\$\{?email\}?[^)]*<<'SQL'/,'no shell expansion feeding a SQL heredoc');
  for(const mode of ['list','export','delete-dry-run','delete-apply']){
    const sql=await sqlFor(mode);
    assert.match(sql,/:'email'/,`${mode} uses the quoted psql variable`);
    assert.doesNotMatch(sql,/:email/,`${mode} never uses the unquoted variable`);
    assert.doesNotMatch(sql,/\$\{/,`${mode} contains no bash interpolation`);
  }
  for(const mode of ['show','show-messages']){
    const sql=await sqlFor(mode);
    assert.match(sql,/:'thread'/);
    assert.doesNotMatch(sql,/:thread\b/,`${mode} never uses the unquoted variable`);
    assert.doesNotMatch(sql,/\$\{/);
  }
});

test('list SQL returns one line per thread with short id, journey, stage, status, dates and message count',async()=>{
  const sql=await sqlFor('list');
  assert.match(sql,/'THREADS=' \|\| count\(\*\)/);
  assert.match(sql,/'THREAD=' \|\| left\(t\.id::text, 8\)/);
  for(const field of ['journey','stage','status'])assert.match(sql,new RegExp(`' ${field}=' \\|\\| t\\.${field}`));
  assert.match(sql,/' created=' \|\| to_char\(t\.created_at/);
  assert.match(sql,/' updated=' \|\| to_char\(t\.updated_at/);
  assert.match(sql,/' messages=' \|\| \(select count\(\*\) from public\.member_agent_messages m where m\.thread_id = t\.id\)/);
  assert.match(sql,/where lower\(t?\.?email\) = lower\(:'email'\)/);
  assert.match(sql,/order by t\.created_at desc/);
  assert.doesNotMatch(sql,/delete\s+from|insert\s+into|update\s+\S+\s+set|truncate/i,'list is read-only');
});

test('show SQL is private by default: summaries and timeline, never message content',async()=>{
  const sql=await sqlFor('show');
  assert.match(sql,/count\(\*\) = 1\) as thread_ok/);
  assert.match(sql,/\\gset/);
  assert.match(sql,/\\if :thread_ok/);
  assert.match(sql,/distinct on \(s\.stage\)[\s\S]*?'SUMMARY stage=' \|\| s\.stage/,'latest structured summary per stage');
  assert.match(sql,/order by s\.stage, s\.created_at desc/);
  assert.match(sql,/'TIMELINE stage=' \|\| m\.stage[\s\S]*?group by m\.stage/,'compact per-stage timeline');
  assert.match(sql,/' messages=' \|\| count\(\*\)/);
  assert.match(sql,/'CANDIDATE=' \|\| left\(id::text, 12\)/,'ambiguous prefix lists candidates instead of mixing threads');
  assert.match(sql,/\\else[\s\S]*\\endif/);
  assert.doesNotMatch(sql,/m\.content/,'student message content stays out of the default view');
  assert.doesNotMatch(sql,/delete\s+from|insert\s+into|update\s+\S+\s+set|truncate/i,'show is read-only');
});

test('show --messages is the only path that prints content, still behind the single-thread guard',async()=>{
  const sql=await sqlFor('show-messages');
  assert.match(sql,/\\if :thread_ok[\s\S]*'MESSAGE at='[\s\S]*\|\| m\.content[\s\S]*\\else/,'messages print inside the guarded branch');
  assert.match(sql,/' role=' \|\| m\.role/);
  assert.match(sql,/order by m\.created_at/);
  assert.doesNotMatch(sql,/delete\s+from|insert\s+into|update\s+\S+\s+set|truncate/i);
});

test('export SQL builds the full D7 JSON: threads with nested messages and summaries, events guarded by table existence',async()=>{
  const sql=await sqlFor('export');
  assert.match(sql,/jsonb_pretty\(jsonb_build_object\(/);
  for(const key of ['exported_at','email','threads','messages','stage_summaries'])assert.match(sql,new RegExp(`'${key}',`));
  assert.match(sql,/'content', m\.content/,'export includes full message content by design');
  assert.match(sql,/'summary', s\.summary/);
  assert.match(sql,/coalesce\(\([\s\S]*?\), '\[\]'::jsonb\)/,'missing data exports as empty arrays, not null');
  assert.match(sql,/to_regclass\('public\.member_events'\) is null/,'member_events only queried when the ticket 10 table exists');
  assert.match(sql,/format\(\$q\$[\s\S]*%L[\s\S]*\$q\$, :'email'\)/,'the generated events query embeds the email via %L, never raw');
  assert.match(sql,/\\gexec/);
  assert.doesNotMatch(sql,/delete\s+from|insert\s+into|update\s+\S+\s+set|truncate/i,'export is read-only');
});

test('delete dry run only counts: threads, messages, summaries, plus the member_events note',async()=>{
  const sql=await sqlFor('delete-dry-run');
  assert.match(sql,/'THREADS_TO_DELETE=' \|\| count\(\*\)/);
  assert.match(sql,/'MESSAGES_TO_DELETE=' \|\| count\(\*\)/);
  assert.match(sql,/'SUMMARIES_TO_DELETE=' \|\| count\(\*\)/);
  assert.match(sql,/'MEMBER_EVENTS_NOTE=' \|\|/);
  assert.doesNotMatch(sql,/delete\s+from/i,'dry run never deletes');
  assert.doesNotMatch(sql,/update|insert|truncate/i);
});

test('delete apply removes only through the threads table and reports counts',async()=>{
  const sql=await sqlFor('delete-apply');
  assert.match(sql,/delete from public\.member_agent_threads where id in \(select id from doomed\) returning id/);
  assert.equal((sql.match(/delete from/gi)||[]).length,1,'exactly one delete, cascade handles children');
  assert.doesNotMatch(sql,/delete from public\.member_agent_(messages|stage_summaries)/,'children go via on delete cascade');
  assert.doesNotMatch(sql,/member_events/,'ticket 10 data is never deleted here');
  assert.doesNotMatch(sql,/truncate/i);
  assert.match(sql,/'THREADS_DELETED=' \|\| \(select count\(\*\) from deleted\)/);
  assert.match(sql,/' MESSAGES_DELETED=' \|\| \(select c from message_count\)/);
  assert.match(sql,/' SUMMARIES_DELETED=' \|\| \(select c from summary_count\)/);
  assert.match(sql,/'THREADS_REMAINING=' \|\| count\(\*\)/,'post-delete sanity count');
  assert.match(sql,/lower\(email\) = lower\(:'email'\)/);
});

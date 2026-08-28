#!/usr/bin/env bash
set -euo pipefail

# Admin CLI for Super IA journeys (ticket 117-09). Operates on the
# member_agent_threads / member_agent_messages / member_agent_stage_summaries
# tables (migration 20260828170000_member_agent_threads.sql).
#
# Subcommands:
#   list <email>                threads of a student: short id, journey, stage,
#                               status, created/updated, message count
#   show <thread_id> [--messages]
#                               latest structured summary per stage plus a
#                               compact timeline. Message CONTENT is never
#                               printed unless --messages is passed (privacy).
#   export <email>              full JSON of the student's threads, messages
#                               and stage summaries (D7 access/export). Also
#                               dumps member_events when that table exists.
#   delete <email> [--apply]    D7 removal. Default is a dry run that only
#                               prints counts; --apply deletes. Run export
#                               first: delete is irreversible.
#   sql <mode>                  print the SQL a subcommand would run, without
#                               connecting anywhere (review + tests). Modes:
#                               list, show, show-messages, export,
#                               delete-dry-run, delete-apply.
#
# Everything except delete --apply is read-only. Every subcommand that talks
# to the database requires CONFIRM_PRODUCTION=1, same as the other production
# scripts. Values reach SQL only through psql variables (-v) quoted as
# :'email' / :'thread', never through raw interpolation.

readonly HOST="imersao-ia-vps"
readonly EMAIL_PATTERN='^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
readonly THREAD_PATTERN='^[0-9a-f][0-9a-f-]{7,35}$'

usage() {
  cat <<'USAGE'
Usage: scripts/journeys-admin.sh <subcommand> [args]

  list <email>                  threads of a student: short id, journey, stage,
                                status, created/updated, message count
  show <thread_id> [--messages] latest structured summary per stage plus a
                                compact timeline; message content only with
                                an explicit --messages (privacy default)
  export <email>                full JSON of the student's threads, messages
                                and stage summaries (D7 access/export)
  delete <email> [--apply]      D7 removal; dry run with counts by default,
                                --apply deletes (export first, irreversible)
  sql <mode>                    print the SQL only, no connection (review +
                                tests): list, show, show-messages, export,
                                delete-dry-run, delete-apply

Database subcommands require CONFIRM_PRODUCTION=1 after explicit approval.
USAGE
}

fail() {
  echo "$1" >&2
  exit 2
}

confirm_production() {
  if [[ "${CONFIRM_PRODUCTION:-}" != "1" ]]; then
    echo "Refusing to touch production. Re-run with CONFIRM_PRODUCTION=1 after explicit approval." >&2
    exit 2
  fi
}

validate_email() {
  [[ "$1" =~ $EMAIL_PATTERN ]] || fail "Invalid email: expected something like aluno@dominio.com"
}

validate_thread() {
  [[ "$1" =~ $THREAD_PATTERN ]] || fail "Invalid thread id: expected at least 8 hex characters of the uuid (lowercase)"
}

sql_list() {
  cat <<'SQL'
select 'THREADS=' || count(*)
from public.member_agent_threads
where lower(email) = lower(:'email');
select 'THREAD=' || left(t.id::text, 8)
    || ' journey=' || t.journey
    || ' stage=' || t.stage
    || ' status=' || t.status
    || ' created=' || to_char(t.created_at, 'YYYY-MM-DD HH24:MI')
    || ' updated=' || to_char(t.updated_at, 'YYYY-MM-DD HH24:MI')
    || ' messages=' || (select count(*) from public.member_agent_messages m where m.thread_id = t.id)
from public.member_agent_threads t
where lower(t.email) = lower(:'email')
order by t.created_at desc;
SQL
}

sql_show() {
  local with_messages="${1:-}"
  cat <<'SQL'
select (count(*) = 1) as thread_ok, count(*) as thread_matches
from public.member_agent_threads
where id::text like :'thread' || '%'
\gset
\if :thread_ok
select 'THREAD=' || t.id::text
    || ' email=' || t.email
    || ' journey=' || t.journey
    || ' stage=' || t.stage
    || ' status=' || t.status
    || ' created=' || to_char(t.created_at, 'YYYY-MM-DD HH24:MI')
    || ' updated=' || to_char(t.updated_at, 'YYYY-MM-DD HH24:MI')
from public.member_agent_threads t
where t.id::text like :'thread' || '%';
select distinct on (s.stage)
       'SUMMARY stage=' || s.stage
    || ' at=' || to_char(s.created_at, 'YYYY-MM-DD HH24:MI')
    || ' data=' || s.summary::text
from public.member_agent_stage_summaries s
join public.member_agent_threads t on t.id = s.thread_id
where t.id::text like :'thread' || '%'
order by s.stage, s.created_at desc;
select 'TIMELINE stage=' || m.stage
    || ' messages=' || count(*)
    || ' first=' || to_char(min(m.created_at), 'YYYY-MM-DD HH24:MI')
    || ' last=' || to_char(max(m.created_at), 'YYYY-MM-DD HH24:MI')
from public.member_agent_messages m
join public.member_agent_threads t on t.id = m.thread_id
where t.id::text like :'thread' || '%'
group by m.stage
order by min(m.created_at);
SQL
  if [[ "$with_messages" == "messages" ]]; then
    cat <<'SQL'
select 'MESSAGE at=' || to_char(m.created_at, 'YYYY-MM-DD HH24:MI:SS')
    || ' stage=' || m.stage
    || ' role=' || m.role
    || e'\n' || m.content
from public.member_agent_messages m
join public.member_agent_threads t on t.id = m.thread_id
where t.id::text like :'thread' || '%'
order by m.created_at;
SQL
  fi
  cat <<'SQL'
\else
\echo THREAD_MATCH=:thread_matches (need exactly one; pass more characters of the id)
select 'CANDIDATE=' || left(id::text, 12)
    || ' journey=' || journey
    || ' status=' || status
from public.member_agent_threads
where id::text like :'thread' || '%'
order by created_at desc;
\endif
SQL
}

sql_export() {
  cat <<'SQL'
select jsonb_pretty(jsonb_build_object(
  'exported_at', now(),
  'email', lower(:'email'),
  'threads', coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', t.id,
      'journey', t.journey,
      'stage', t.stage,
      'status', t.status,
      'created_at', t.created_at,
      'updated_at', t.updated_at,
      'messages', coalesce((
        select jsonb_agg(jsonb_build_object(
          'role', m.role,
          'stage', m.stage,
          'content', m.content,
          'created_at', m.created_at
        ) order by m.created_at)
        from public.member_agent_messages m
        where m.thread_id = t.id), '[]'::jsonb),
      'stage_summaries', coalesce((
        select jsonb_agg(jsonb_build_object(
          'stage', s.stage,
          'summary', s.summary,
          'created_at', s.created_at
        ) order by s.created_at)
        from public.member_agent_stage_summaries s
        where s.thread_id = t.id), '[]'::jsonb)
    ) order by t.created_at)
    from public.member_agent_threads t
    where lower(t.email) = lower(:'email')), '[]'::jsonb)
));
select case
  when to_regclass('public.member_events') is null
  then $q$select 'MEMBER_EVENTS=absent (ticket 10 table not applied)'$q$
  else format($q$select 'MEMBER_EVENTS=' || coalesce((
    select jsonb_agg(jsonb_build_object(
      'event_type', e.event_type,
      'target', e.target,
      'payload', e.payload,
      'created_at', e.created_at
    ) order by e.created_at)
    from public.member_events e
    join auth.users u on u.id = e.user_id
    where lower(u.email) = lower(%L)), '[]'::jsonb)::text$q$, :'email')
end
\gexec
SQL
}

sql_delete_dry_run() {
  cat <<'SQL'
select 'THREADS_TO_DELETE=' || count(*)
from public.member_agent_threads
where lower(email) = lower(:'email');
select 'MESSAGES_TO_DELETE=' || count(*)
from public.member_agent_messages m
join public.member_agent_threads t on t.id = m.thread_id
where lower(t.email) = lower(:'email');
select 'SUMMARIES_TO_DELETE=' || count(*)
from public.member_agent_stage_summaries s
join public.member_agent_threads t on t.id = s.thread_id
where lower(t.email) = lower(:'email');
select 'MEMBER_EVENTS_NOTE=' || case
  when to_regclass('public.member_events') is null then 'table absent'
  else 'kept (owned by ticket 10 tooling; delete them there)'
end;
SQL
}

sql_delete_apply() {
  cat <<'SQL'
with doomed as (
  select id from public.member_agent_threads where lower(email) = lower(:'email')
), message_count as (
  select count(*) as c from public.member_agent_messages where thread_id in (select id from doomed)
), summary_count as (
  select count(*) as c from public.member_agent_stage_summaries where thread_id in (select id from doomed)
), deleted as (
  delete from public.member_agent_threads where id in (select id from doomed) returning id
)
select 'THREADS_DELETED=' || (select count(*) from deleted)
    || ' MESSAGES_DELETED=' || (select c from message_count)
    || ' SUMMARIES_DELETED=' || (select c from summary_count);
select 'THREADS_REMAINING=' || count(*)
from public.member_agent_threads
where lower(email) = lower(:'email');
SQL
}

emit_sql() {
  case "${1:-}" in
    list) sql_list ;;
    show) sql_show ;;
    show-messages) sql_show messages ;;
    export) sql_export ;;
    delete-dry-run) sql_delete_dry_run ;;
    delete-apply) sql_delete_apply ;;
    *) fail "Unknown sql mode: expected list, show, show-messages, export, delete-dry-run or delete-apply" ;;
  esac
}

run_psql() {
  # Values were validated against strict character allowlists above, so they
  # are safe as a single ssh command word; quoting into SQL happens inside
  # psql via :'var'.
  local remote="docker exec -i supabase-db psql -X -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -At"
  local kv
  for kv in "$@"; do
    remote+=" -v $kv"
  done
  ssh -o BatchMode=yes "$HOST" "$remote"
}

main() {
  local command="${1:-}"
  case "$command" in
    sql)
      emit_sql "${2:-}"
      ;;
    list)
      local email="${2:-}"
      [[ -n "$email" ]] || { usage >&2; exit 2; }
      validate_email "$email"
      confirm_production
      sql_list | run_psql "email=$email"
      ;;
    show)
      local thread="${2:-}"
      [[ -n "$thread" ]] || { usage >&2; exit 2; }
      thread=$(printf '%s' "$thread" | tr '[:upper:]' '[:lower:]')
      validate_thread "$thread"
      local with_messages=""
      [[ "${3:-}" == "--messages" ]] && with_messages="messages"
      confirm_production
      sql_show "$with_messages" | run_psql "thread=$thread"
      ;;
    export)
      local email="${2:-}"
      [[ -n "$email" ]] || { usage >&2; exit 2; }
      validate_email "$email"
      confirm_production
      sql_export | run_psql "email=$email"
      ;;
    delete)
      local email="${2:-}"
      [[ -n "$email" ]] || { usage >&2; exit 2; }
      validate_email "$email"
      confirm_production
      if [[ "${3:-}" == "--apply" ]]; then
        sql_delete_apply | run_psql "email=$email"
      else
        sql_delete_dry_run | run_psql "email=$email"
        echo "DRY_RUN=1 (no rows deleted; export first, then re-run with --apply)"
      fi
      ;;
    -h|--help|help)
      usage
      ;;
    *)
      usage >&2
      exit 2
      ;;
  esac
}

main "$@"

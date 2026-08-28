#!/usr/bin/env bash
set -euo pipefail

# Compiles per-student dossiers into member_dossiers (ticket 117-11).
# Runs on the VPS next to Postgres (D4): this script is the manual entrypoint
# and the payload for the systemd timer/cron (scheduling itself is ticket 16).
# Default mode only prints counts (dry run). Pass --apply to extract each
# stale student's data, compile it with scripts/lib/dossier-compiler.mjs and
# upsert one row per student. Idempotent and resumable: only students whose
# dossier is missing or older than their newest data are recompiled, and each
# upsert is atomic, so a partial failure resumes by simply re-running.

readonly HOST="imersao-ia-vps"
MODE="dry-run"
[[ "${1:-}" == "--apply" ]] && MODE="apply"

if [[ "${CONFIRM_PRODUCTION:-}" != "1" ]]; then
  echo "Refusing to touch production. Re-run with CONFIRM_PRODUCTION=1 after explicit approval." >&2
  exit 2
fi

# The compiler module travels as base64 (single line: safe as an ssh argument).
COMPILER_B64="$(base64 < "$(dirname "$0")/lib/dossier-compiler.mjs" | tr -d '\n')"

ssh -o BatchMode=yes "$HOST" 'bash -s' -- "$MODE" "$COMPILER_B64" <<'REMOTE'
set -euo pipefail
mode="$1"
compiler_b64="$2"

run_sql() {
  docker exec -i supabase-db psql -X -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -At "$@"
}

# Stale = student has events/threads and no dossier, or a dossier older than
# the newest source row. Shared by the dry-run report and the apply loop.
stale_cte="
with source as (
  select user_id, max(ts) as max_ts from (
    select user_id, created_at as ts from public.member_events
    union all select user_id, created_at from public.member_agent_threads
    union all select user_id, updated_at from public.member_agent_threads
    union all select t.user_id, m.created_at from public.member_agent_messages m join public.member_agent_threads t on t.id = m.thread_id
    union all select t.user_id, s.created_at from public.member_agent_stage_summaries s join public.member_agent_threads t on t.id = s.thread_id
  ) x group by user_id
)
"

run_sql <<SQL
select 'MEMBER_DOSSIERS_TABLE=' || coalesce(to_regclass('public.member_dossiers')::text, 'MISSING');
${stale_cte}
select 'STUDENTS_WITH_DATA=' || count(*) from source;
select 'EXISTING_DOSSIERS=' || count(*) from public.member_dossiers;
${stale_cte}
select 'STALE_DOSSIERS=' || count(*)
from source s
left join public.member_dossiers d on d.user_id = s.user_id
where d.user_id is null or d.compiled_from is null or d.compiled_from < s.max_ts;
SQL

if [[ "$mode" != "apply" ]]; then
  echo "DRY_RUN=1 (no rows written; re-run with --apply to compile)"
  exit 0
fi

command -v node >/dev/null || { echo "node not found on host; the compiler needs it" >&2; exit 1; }

workdir="$(mktemp -d)"
trap 'rm -rf "$workdir"' EXIT
printf '%s' "$compiler_b64" | base64 -d > "$workdir/dossier-compiler.mjs"

run_sql <<SQL > "$workdir/stale-users.txt"
${stale_cte}
select s.user_id
from source s
left join public.member_dossiers d on d.user_id = s.user_id
where d.user_id is null or d.compiled_from is null or d.compiled_from < s.max_ts
order by s.user_id;
SQL

compiled=0
while IFS= read -r user_id; do
  [[ -n "$user_id" ]] || continue
  docker exec -i supabase-db psql -X -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -At -v uid="$user_id" <<'SQL' > "$workdir/input.json"
select json_build_object(
  'profile', (
    select json_build_object('user_id', u.id, 'email', u.email, 'full_name', u.raw_user_meta_data->>'full_name')
    from auth.users u where u.id = :'uid'::uuid
  ),
  'events', coalesce((
    select json_agg(json_build_object('event_type', e.event_type, 'target', e.target, 'payload', e.payload, 'created_at', e.created_at) order by e.created_at, e.id)
    from public.member_events e where e.user_id = :'uid'::uuid
  ), '[]'::json),
  'threads', coalesce((
    select json_agg(json_build_object(
      'id', t.id, 'journey', t.journey, 'stage', t.stage, 'status', t.status,
      'created_at', t.created_at, 'updated_at', t.updated_at,
      'messages', coalesce((
        select json_agg(json_build_object('role', m.role, 'content', m.content, 'stage', m.stage, 'created_at', m.created_at) order by m.created_at, m.id)
        from public.member_agent_messages m where m.thread_id = t.id
      ), '[]'::json),
      'summaries', coalesce((
        select json_agg(json_build_object('stage', s.stage, 'summary', s.summary, 'created_at', s.created_at) order by s.created_at, s.id)
        from public.member_agent_stage_summaries s where s.thread_id = t.id
      ), '[]'::json)
    ) order by t.created_at, t.id)
    from public.member_agent_threads t where t.user_id = :'uid'::uuid
  ), '[]'::json)
);
SQL
  node "$workdir/dossier-compiler.mjs" --sql < "$workdir/input.json" > "$workdir/upsert.sql"
  run_sql < "$workdir/upsert.sql" >/dev/null
  compiled=$((compiled + 1))
  echo "COMPILED=$user_id"
done < "$workdir/stale-users.txt"

echo "COMPILED_TOTAL=$compiled"
run_sql -c "select 'TOTAL_DOSSIERS=' || count(*) from public.member_dossiers;"
REMOTE

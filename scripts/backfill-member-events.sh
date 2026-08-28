#!/usr/bin/env bash
set -euo pipefail

# Converts completed lessons in member_learning_progress into retroactive
# lesson_completed rows in member_events. Idempotent: rows that already have a
# matching event (same user, type and lesson) are skipped on every run.
# Default mode only prints the counts (dry run). Pass --apply to write.

readonly HOST="imersao-ia-vps"
MODE="dry-run"
[[ "${1:-}" == "--apply" ]] && MODE="apply"

if [[ "${CONFIRM_PRODUCTION:-}" != "1" ]]; then
  echo "Refusing to touch production. Re-run with CONFIRM_PRODUCTION=1 after explicit approval." >&2
  exit 2
fi

ssh -o BatchMode=yes "$HOST" 'bash -s' -- "$MODE" <<'REMOTE'
set -euo pipefail
mode="$1"

docker exec -i supabase-db psql -X -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -At <<'SQL'
select 'MEMBER_EVENTS_TABLE=' || coalesce(to_regclass('public.member_events')::text, 'MISSING');
select 'COMPLETED_PROGRESS_ROWS=' || count(*) from public.member_learning_progress where completed_at is not null;
select 'EXISTING_COMPLETION_EVENTS=' || count(*) from public.member_events where event_type = 'lesson_completed';
select 'TO_INSERT=' || count(*)
from public.member_learning_progress p
where p.completed_at is not null
  and not exists (
    select 1 from public.member_events e
    where e.user_id = p.user_id and e.event_type = 'lesson_completed' and e.target = p.lesson_id
  );
SQL

if [[ "$mode" != "apply" ]]; then
  echo "DRY_RUN=1 (no rows written; re-run with --apply to backfill)"
  exit 0
fi

docker exec -i supabase-db psql -X -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -At <<'SQL'
insert into public.member_events (user_id, event_type, target, payload, created_at)
select p.user_id, 'lesson_completed', p.lesson_id,
       jsonb_build_object('source', 'backfill', 'position_seconds', p.position_seconds),
       p.completed_at
from public.member_learning_progress p
where p.completed_at is not null
  and not exists (
    select 1 from public.member_events e
    where e.user_id = p.user_id and e.event_type = 'lesson_completed' and e.target = p.lesson_id
  );
select 'TOTAL_COMPLETION_EVENTS=' || count(*) from public.member_events where event_type = 'lesson_completed';
SQL
REMOTE

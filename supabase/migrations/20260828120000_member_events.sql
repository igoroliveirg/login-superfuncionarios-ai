begin;

create table if not exists public.member_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null,
  target text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint member_events_type_slug check (event_type ~ '^[a-z][a-z0-9_]{1,63}$'),
  constraint member_events_target_size check (length(btrim(target)) between 1 and 200),
  constraint member_events_payload_object check (jsonb_typeof(payload) = 'object')
);

create index if not exists member_events_user_created_idx on public.member_events (user_id, created_at desc);

alter table public.member_events enable row level security;

drop policy if exists member_events_own_read on public.member_events;
create policy member_events_own_read on public.member_events
  for select to authenticated
  using (user_id = auth.uid() and public.member_has_access());

drop policy if exists member_events_own_insert on public.member_events;
create policy member_events_own_insert on public.member_events
  for insert to authenticated
  with check (user_id = auth.uid() and public.member_has_access());

revoke all on public.member_events from anon, authenticated;
grant select, insert on public.member_events to authenticated;

commit;

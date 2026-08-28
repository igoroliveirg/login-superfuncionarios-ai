begin;

-- Super IA journey persistence (ticket 117-08).
-- Threads are keyed by auth.uid() + email (D5 relaxed: the student<->lead link
-- becomes an additive column once D5 closes). Messages and stage summaries are
-- append-only: a student reset is an event (thread status -> 'reset'), never a
-- delete.

create table if not exists public.member_agent_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null default '',
  journey text not null default 'super-ia',
  stage text not null default 'diagnosis' check (stage in ('diagnosis','solution','wireframe','screens','frontend','backend','deploy')),
  status text not null default 'active' check (status in ('active','reset','completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.member_agent_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.member_agent_threads(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  stage text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.member_agent_stage_summaries (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.member_agent_threads(id) on delete cascade,
  stage text not null,
  summary jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists member_agent_threads_user_journey_idx on public.member_agent_threads (user_id, journey, status);
create index if not exists member_agent_messages_thread_idx on public.member_agent_messages (thread_id, created_at);
create index if not exists member_agent_stage_summaries_thread_idx on public.member_agent_stage_summaries (thread_id, created_at);

alter table public.member_agent_threads enable row level security;
alter table public.member_agent_messages enable row level security;
alter table public.member_agent_stage_summaries enable row level security;

drop policy if exists member_agent_threads_own_select on public.member_agent_threads;
create policy member_agent_threads_own_select on public.member_agent_threads
  for select to authenticated
  using (user_id = auth.uid() and public.member_has_access());

drop policy if exists member_agent_threads_own_insert on public.member_agent_threads;
create policy member_agent_threads_own_insert on public.member_agent_threads
  for insert to authenticated
  with check (user_id = auth.uid() and public.member_has_access());

drop policy if exists member_agent_threads_own_update on public.member_agent_threads;
create policy member_agent_threads_own_update on public.member_agent_threads
  for update to authenticated
  using (user_id = auth.uid() and public.member_has_access())
  with check (user_id = auth.uid() and public.member_has_access());

-- Append-only: select + insert only, ownership through the parent thread.
drop policy if exists member_agent_messages_own_select on public.member_agent_messages;
create policy member_agent_messages_own_select on public.member_agent_messages
  for select to authenticated
  using (
    public.member_has_access()
    and exists (
      select 1 from public.member_agent_threads t
      where t.id = thread_id and t.user_id = auth.uid()
    )
  );

drop policy if exists member_agent_messages_own_insert on public.member_agent_messages;
create policy member_agent_messages_own_insert on public.member_agent_messages
  for insert to authenticated
  with check (
    public.member_has_access()
    and exists (
      select 1 from public.member_agent_threads t
      where t.id = thread_id and t.user_id = auth.uid()
    )
  );

drop policy if exists member_agent_stage_summaries_own_select on public.member_agent_stage_summaries;
create policy member_agent_stage_summaries_own_select on public.member_agent_stage_summaries
  for select to authenticated
  using (
    public.member_has_access()
    and exists (
      select 1 from public.member_agent_threads t
      where t.id = thread_id and t.user_id = auth.uid()
    )
  );

drop policy if exists member_agent_stage_summaries_own_insert on public.member_agent_stage_summaries;
create policy member_agent_stage_summaries_own_insert on public.member_agent_stage_summaries
  for insert to authenticated
  with check (
    public.member_has_access()
    and exists (
      select 1 from public.member_agent_threads t
      where t.id = thread_id and t.user_id = auth.uid()
    )
  );

-- Minimal grants: RLS is the row filter, grants are the verb ceiling.
revoke all on public.member_agent_threads, public.member_agent_messages, public.member_agent_stage_summaries from anon, authenticated;
grant select, insert on public.member_agent_threads to authenticated;
grant update (stage, status, updated_at) on public.member_agent_threads to authenticated;
grant select, insert on public.member_agent_messages to authenticated;
grant select, insert on public.member_agent_stage_summaries to authenticated;

commit;

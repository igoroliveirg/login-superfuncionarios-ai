begin;

-- Compiled per-student dossier (ticket 117-11).
-- The ONLY writer is the dossier compiler, a local process on the VPS next to
-- Postgres (D4: systemd timer/cron via scripts/compile-dossiers.sh), connected
-- as supabase_admin outside PostgREST. That is deliberate: there is NO policy
-- and NO grant that lets authenticated users write here. Students can only
-- read their own compiled dossier.

create table if not exists public.member_dossiers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  markdown text not null,
  data jsonb not null default '{}'::jsonb,
  compiled_from timestamptz,
  updated_at timestamptz not null default now(),
  constraint member_dossiers_data_object check (jsonb_typeof(data) = 'object')
);

alter table public.member_dossiers enable row level security;

drop policy if exists member_dossiers_own_select on public.member_dossiers;
create policy member_dossiers_own_select on public.member_dossiers
  for select to authenticated
  using (user_id = auth.uid() and public.member_has_access());

-- Read-only surface for the app: select only, nothing else.
revoke all on public.member_dossiers from anon, authenticated;
grant select on public.member_dossiers to authenticated;

commit;

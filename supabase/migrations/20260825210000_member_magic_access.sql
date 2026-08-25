begin;

create table if not exists public.member_access (
  email text primary key,
  full_name text not null default '',
  source text not null default 'participant',
  source_ref text,
  active boolean not null default true,
  granted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint member_access_normalized_email check (email = lower(btrim(email)) and email like '%@%')
);

alter table public.member_access enable row level security;

create table if not exists public.member_learning_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  position_seconds integer not null default 0 check (position_seconds >= 0),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table if not exists public.member_learning_notes (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  body text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table if not exists public.member_case_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  case_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, case_id)
);

alter table public.member_learning_progress enable row level security;
alter table public.member_learning_notes enable row level security;
alter table public.member_case_favorites enable row level security;

create or replace function public.member_has_access() returns boolean
language sql stable security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.member_access access
    where access.email = lower(coalesce(auth.jwt()->>'email', ''))
      and access.active
  );
$$;

revoke all on function public.member_has_access() from public;
grant execute on function public.member_has_access() to authenticated;

drop policy if exists member_access_own_read on public.member_access;
create policy member_access_own_read on public.member_access
  for select to authenticated
  using (active and email = lower(coalesce(auth.jwt()->>'email', '')));

drop policy if exists member_learning_progress_own on public.member_learning_progress;
create policy member_learning_progress_own on public.member_learning_progress
  for all to authenticated
  using (user_id = auth.uid() and public.member_has_access())
  with check (user_id = auth.uid() and public.member_has_access());

drop policy if exists member_learning_notes_own on public.member_learning_notes;
create policy member_learning_notes_own on public.member_learning_notes
  for all to authenticated
  using (user_id = auth.uid() and public.member_has_access())
  with check (user_id = auth.uid() and public.member_has_access());

drop policy if exists member_case_favorites_own on public.member_case_favorites;
create policy member_case_favorites_own on public.member_case_favorites
  for all to authenticated
  using (user_id = auth.uid() and public.member_has_access())
  with check (user_id = auth.uid() and public.member_has_access());

drop policy if exists member_profiles_own on public.member_profiles;
drop policy if exists member_profiles_own_read on public.member_profiles;
drop policy if exists member_profiles_own_update on public.member_profiles;
create policy member_profiles_own_read on public.member_profiles
  for select to authenticated
  using (id = auth.uid() and public.member_has_access());
create policy member_profiles_own_update on public.member_profiles
  for update to authenticated
  using (id = auth.uid() and public.member_has_access())
  with check (id = auth.uid() and public.member_has_access());

drop policy if exists member_courses_read on public.member_courses;
create policy member_courses_read on public.member_courses
  for select to authenticated using (published and public.member_has_access());

drop policy if exists member_modules_read on public.member_modules;
create policy member_modules_read on public.member_modules
  for select to authenticated using (
    public.member_has_access()
    and exists (select 1 from public.member_courses c where c.id = course_id and c.published)
  );

drop policy if exists member_lessons_read on public.member_lessons;
create policy member_lessons_read on public.member_lessons
  for select to authenticated using (
    public.member_has_access()
    and published
    and exists (
      select 1 from public.member_enrollments e
      where e.course_id = member_lessons.course_id
        and e.user_id = auth.uid()
        and e.status = 'active'
        and (e.expires_at is null or e.expires_at > now())
    )
  );

drop policy if exists member_cases_read on public.member_cases;
create policy member_cases_read on public.member_cases
  for select to authenticated using (published and public.member_has_access());

drop policy if exists member_enrollments_own on public.member_enrollments;
create policy member_enrollments_own on public.member_enrollments
  for select to authenticated using (user_id = auth.uid() and public.member_has_access());

drop policy if exists member_progress_own on public.member_progress;
create policy member_progress_own on public.member_progress
  for all to authenticated
  using (user_id = auth.uid() and public.member_has_access())
  with check (user_id = auth.uid() and public.member_has_access());

drop policy if exists member_notes_own on public.member_notes;
create policy member_notes_own on public.member_notes
  for all to authenticated
  using (user_id = auth.uid() and public.member_has_access())
  with check (user_id = auth.uid() and public.member_has_access());

drop policy if exists member_favorites_own on public.member_favorites;
create policy member_favorites_own on public.member_favorites
  for all to authenticated
  using (user_id = auth.uid() and public.member_has_access())
  with check (user_id = auth.uid() and public.member_has_access());

create or replace function public.handle_new_member_user() returns trigger
language plpgsql security definer
set search_path = public
as $$
declare
  access_name text;
begin
  select full_name into access_name
  from public.member_access
  where email = lower(coalesce(new.email, '')) and active;

  insert into public.member_profiles (id, full_name)
  values (new.id, coalesce(nullif(access_name, ''), new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;

  if access_name is not null then
    insert into public.member_enrollments (user_id, course_id)
      select new.id, id from public.member_courses where published
      on conflict do nothing;
  end if;
  return new;
end;
$$;

delete from public.member_enrollments enrollment
where not exists (
  select 1
  from auth.users user_account
  join public.member_access access on access.email = lower(user_account.email) and access.active
  where user_account.id = enrollment.user_id
);

revoke all on public.member_access from anon, authenticated;
grant select on public.member_access to authenticated;
grant select, insert, update, delete on public.member_learning_progress, public.member_learning_notes, public.member_case_favorites to authenticated;
revoke update on public.member_profiles from authenticated;
grant select on public.member_profiles to authenticated;
grant update (full_name, company, weekly_goal, updated_at) on public.member_profiles to authenticated;

commit;

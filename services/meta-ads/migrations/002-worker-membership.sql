-- Administrator migration. Dedicated read-only eligibility role, no table grants.
begin;
do $$ begin
  if not exists(select 1 from pg_roles where rolname='sf_meta_worker') then
    create role sf_meta_worker nologin noinherit;
  end if;
  if exists(select 1 from pg_roles where rolname='sf_meta_worker' and (rolsuper or rolbypassrls or rolcanlogin or rolcreaterole or rolcreatedb or rolreplication or rolinherit)) or exists(select 1 from pg_auth_members where member=(select oid from pg_roles where rolname='sf_meta_worker')) then
    raise exception 'Existing worker role has unexpected privileges; review before migration';
  end if;
end $$;
grant sf_meta_worker to authenticator;
grant usage on schema public to sf_meta_worker;
create or replace function public.sf_meta_member_active(p_owner uuid)
returns boolean language sql stable security definer set search_path=pg_catalog
as $$
  select exists(select 1 from auth.users u join public.member_access m
    on m.email=u.email where u.id=p_owner and u.email_confirmed_at is not null and m.active is true);
$$;
revoke all on function public.sf_meta_member_active(uuid) from public,anon,authenticated;
grant execute on function public.sf_meta_member_active(uuid) to sf_meta_worker;
comment on function public.sf_meta_member_active(uuid) is 'Worker-only active member check. No contact data or table access. Never expose worker JWT to clients.';
commit;

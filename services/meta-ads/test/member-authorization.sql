insert into auth.users values ('00000000-0000-4000-8000-000000000001','member@example.test',now());
insert into public.member_access values ('member@example.test',true);
set role sf_meta_worker;
do $$ begin
  if public.sf_meta_member_active('00000000-0000-4000-8000-000000000001') is not true then raise exception 'active member denied'; end if;
  if public.sf_meta_member_active('00000000-0000-4000-8000-000000000002') is not false then raise exception 'unknown member allowed'; end if;
end $$;
do $$ begin perform 1 from public.member_access;raise exception 'worker table access expanded';exception when insufficient_privilege then null;end $$;
do $$ begin perform 1 from auth.users;raise exception 'worker auth access expanded';exception when insufficient_privilege then null;end $$;
reset role;
update public.member_access set active=false;
set role sf_meta_worker;
do $$ begin if public.sf_meta_member_active('00000000-0000-4000-8000-000000000001') then raise exception 'revocation ignored';end if;end $$;
reset role;
update public.member_access set active=true;
update auth.users set email_confirmed_at=null;
set role sf_meta_worker;
do $$ begin if public.sf_meta_member_active('00000000-0000-4000-8000-000000000001') then raise exception 'unverified member allowed';end if;end $$;
reset role;
do $$ begin
  if has_function_privilege('anon','public.sf_meta_member_active(uuid)','execute') or has_function_privilege('authenticated','public.sf_meta_member_active(uuid)','execute') then raise exception 'public eligibility leak';end if;
end $$;
select 'Worker membership assertions passed';

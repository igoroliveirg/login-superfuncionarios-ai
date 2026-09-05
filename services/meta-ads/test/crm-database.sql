-- Synthetic local database only. Run bootstrap, migration, then assertions.
\if :{?bootstrap}
create role anon;
create role authenticated;
create role authenticator noinherit;
create schema auth;
create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
create table public.member_access(email text primary key,active boolean);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
create table public.gdia_people(id uuid primary key,name text,email text);
create table public.gdia_leads(id uuid primary key,name text,email text,phone text,created_at timestamptz,archived_at timestamptz,qualification_status text,first_utm_source text,first_utm_campaign text,utm_source text,utm_campaign text);
create table public.gdia_meetings(id uuid primary key,lead_id uuid,status text,starts_at timestamptz);
create table public.gdia_payments(id uuid primary key,lead_id uuid,status text,amount integer,paid_at timestamptz,created_at timestamptz);
create table public.gdia_ad_metrics_daily(platform text,account_id text,campaign_id text,utm_campaign text,campaign_name text);
\else
insert into sf_meta_private.crm_access(owner,account) values ('00000000-0000-4000-8000-000000000001','act_1');
insert into public.gdia_people values ('00000000-0000-4000-8000-000000000020','Equipe Exemplo','equipe@example.test');
insert into public.gdia_leads values
('00000000-0000-4000-8000-000000000010','Maria Oliveira','maria@example.org','5511998765432',now()-interval '2 days',null,'qualified','facebook','123',null,null),
('00000000-0000-4000-8000-000000000011','Teste QA','qa@example.test','11111111111',now()-interval '2 days',null,'qualified','facebook','123',null,null),
('00000000-0000-4000-8000-000000000012','Equipe Exemplo','equipe@example.org','5511998765432',now()-interval '2 days',null,'qualified','facebook','123',null,null);
insert into public.gdia_ad_metrics_daily values ('meta','1','123','imersao','Campanha Meta oficial');
insert into public.gdia_meetings values ('00000000-0000-4000-8000-000000000030','00000000-0000-4000-8000-000000000010','showed',now()-interval '1 day');
insert into public.gdia_payments values
('00000000-0000-4000-8000-000000000040','00000000-0000-4000-8000-000000000010','paid',10000,now()-interval '1 day',now()-interval '1 day'),
('00000000-0000-4000-8000-000000000041','00000000-0000-4000-8000-000000000011','paid',90000,now()-interval '1 day',now()-interval '1 day');
do $$ begin
  if sf_meta_private.contact_is_junk('Maria Oliveira','maria@example.org','5511998765432','{}') then raise exception 'valid contact rejected'; end if;
  if not sf_meta_private.contact_is_junk('Tésté QA','normal@example.org',null,'{}') then raise exception 'accent/test filter failed'; end if;
  if not sf_meta_private.contact_is_junk('Equipe Exemplo',null,null,array['equipe exemplo']) then raise exception 'team filter failed'; end if;
  if not sf_meta_private.contact_is_junk('Maria Oliveira','qa.crm@example.org',null,'{}') then raise exception 'test email filter failed'; end if;
  if not sf_meta_private.contact_is_junk('asdfghjkl',null,null,'{}') then raise exception 'keyboard filter failed'; end if;
  if not sf_meta_private.contact_is_junk('Maria Oliveira',null,'11111111111','{}') then raise exception 'phone filter failed'; end if;
end $$;
set role anon;
do $$ begin
  perform public.sf_meta_commercial_snapshot('act_1',current_date-7,current_date,'America/Sao_Paulo');
  raise exception 'anonymous access succeeded';
exception when insufficient_privilege then null; end $$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
do $$ begin
  perform public.sf_meta_commercial_snapshot('act_1',current_date-7,current_date,'America/Sao_Paulo');
  raise exception 'ungranted owner succeeded';
exception when insufficient_privilege then null; end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
do $$ begin
  perform public.sf_meta_commercial_snapshot('act_2',current_date-7,current_date,'America/Sao_Paulo');
  raise exception 'other account succeeded';
exception when insufficient_privilege then null; end $$;
do $$ declare result jsonb; begin
  result:=public.sf_meta_commercial_snapshot('act_1',current_date-7,current_date,'America/Sao_Paulo');
  if jsonb_array_length(result->'snapshot'->'leads')<>1 then raise exception 'contact filtering failed'; end if;
  if jsonb_array_length(result->'snapshot'->'payments')<>1 then raise exception 'ignored payment leaked'; end if;
  if result->'snapshot'->'leads'->0 ?| array['name','email','phone'] then raise exception 'contact fields leaked'; end if;
  if result->'scope'->>'account'<>'act_1' then raise exception 'scope mismatch'; end if;
  if result->'catalog'->0->>'campaignId'<>'123' then raise exception 'registry missing'; end if;
  if not (result->'catalog'->0->'aliases' @> '["imersao","Campanha Meta oficial"]'::jsonb) then raise exception 'exact campaign name alias missing'; end if;
end $$;
do $$ begin
  perform 1 from public.gdia_leads;
  raise exception 'table access expanded';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into sf_meta_private.crm_access(owner,account) values('00000000-0000-4000-8000-000000000002','act_1');
  raise exception 'self grant succeeded';
exception when insufficient_privilege then null; end $$;
reset role;
update sf_meta_private.crm_access set enabled=false;
set role authenticated;
do $$ begin
  perform public.sf_meta_commercial_snapshot('act_1',current_date-7,current_date,'America/Sao_Paulo');
  raise exception 'revocation failed';
exception when insufficient_privilege then null; end $$;
reset role;
select 'CRM database assertions passed' as result;
\endif

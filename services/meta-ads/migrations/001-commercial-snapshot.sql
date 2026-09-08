-- Apply with the migration administrator, never with a browser/service-role token.
-- No access is enabled by this migration: an explicit owner/account grant is required.
begin;
create schema if not exists sf_meta_private;
revoke all on schema sf_meta_private from public, anon, authenticated;
create table if not exists sf_meta_private.crm_access (
  owner uuid not null,
  account text not null check (account ~ '^act_[0-9]+$'),
  enabled boolean not null default true,
  granted_at timestamptz not null default now(),
  primary key (owner,account)
);
revoke all on sf_meta_private.crm_access from public, anon, authenticated;

-- Same contact rules as the CRM contact-filter (names, team, test email, fake phone).
-- Only boolean classification leaves this helper. Contact values never leave the RPC.
create or replace function sf_meta_private.contact_is_junk(n text,e text,p text,team text[])
returns boolean language plpgsql immutable set search_path = pg_catalog as $$
declare
  normalized text := btrim(regexp_replace(lower(regexp_replace(normalize(coalesce(n,''),NFD), U&'[\0300-\036f]', '', 'g')), '\s+', ' ', 'g'));
  compact text; letters text; local_email text; domain_email text; email_letters text; digits text;
  keyboard text[] := array['qwertyuiop','poiuytrewq','asdfghjkl','lkjhgfdsa','zxcvbnm','mnbvcxz','1234567890','0987654321'];
  part text;
begin
  if normalized like '%teste%' or normalized ~ '(^| )(test[0-9]*|qa|testando|testes)( |$)' or (normalized <> '' and normalized = any(team)) then return true; end if;
  compact := regexp_replace(normalized,'\s','','g'); letters := regexp_replace(compact,'[^a-z]','','g');
  if (letters='' and length(compact)>=3) or compact ~ '([a-z])\1{3,}' then return true; end if;
  if length(letters)>=4 then
    if letters !~ '[aeiouy]' then return true; end if;
    foreach part in array keyboard loop if position(letters in part)>0 then return true; end if; end loop;
  end if;
  local_email := split_part(lower(btrim(coalesce(e,''))),'@',1);
  domain_email := split_part(lower(btrim(coalesce(e,''))),'@',2);
  if local_email<>'' and (local_email||' '||domain_email ~ '(teste|apagar|deletar|delete|fake|dummy|naousar|ignorar)' or local_email ~ '(^|[._+\-])(test[0-9]*|qa)([._+\-]|$)') then return true; end if;
  compact := regexp_replace(regexp_replace(local_email,'[._+\-]','','g'),'[0-9]+$','');
  email_letters := regexp_replace(compact,'[^a-z]','','g');
  if length(email_letters)>=7 then
    if compact ~ '([a-z])\1{3,}' or email_letters !~ '[aeiouy]' then return true; end if;
    foreach part in array keyboard loop if position(email_letters in part)>0 then return true; end if; end loop;
  end if;
  digits := regexp_replace(coalesce(p,''),'[^0-9]','','g');
  return length(digits)>=8 and (digits ~ '^([0-9])\1+$' or digits ~ '([0-9])\1{6,}');
end $$;
revoke all on function sf_meta_private.contact_is_junk(text,text,text,text[]) from public, anon, authenticated;

create or replace function public.sf_meta_commercial_snapshot(p_account text,p_start date,p_end_exclusive date,p_timezone text)
returns jsonb language plpgsql security definer
set search_path = pg_catalog
set statement_timeout = '10s'
as $$
declare
  viewer uuid := auth.uid();
  from_at timestamptz; until_at timestamptz; captured timestamptz := statement_timestamp();
  answer jsonb; team text[];
begin
  if viewer is null or not exists(select 1 from sf_meta_private.crm_access where owner=viewer and account=p_account and enabled) then
    raise exception using errcode='42501',message='CRM report access not granted for this account';
  end if;
  if p_start is null or p_end_exclusive is null or p_end_exclusive<=p_start or p_end_exclusive-p_start>366 or p_timezone is null or not exists(select 1 from pg_timezone_names where name=p_timezone) then
    raise exception using errcode='22023',message='Invalid report period';
  end if;
  from_at := p_start::timestamp at time zone p_timezone;
  until_at := p_end_exclusive::timestamp at time zone p_timezone;
  select coalesce(array_agg(btrim(regexp_replace(lower(regexp_replace(normalize(coalesce(name,''),NFD), U&'[\0300-\036f]', '', 'g')), '\s+', ' ', 'g'))),'{}') into team from public.gdia_people;
  with
  cohort as materialized (
    select id from public.gdia_leads where created_at>=from_at and created_at<until_at and created_at<=captured
  ),
  meetings as materialized (
    select id,lead_id,status,starts_at from public.gdia_meetings
    where status='showed' and starts_at<=captured and ((starts_at>=from_at and starts_at<until_at) or lead_id in (select id from cohort))
  ),
  payments as materialized (
    select id,lead_id,status,amount,paid_at,created_at from public.gdia_payments
    where status='paid' and coalesce(paid_at,created_at)<=captured and ((coalesce(paid_at,created_at)>=from_at and coalesce(paid_at,created_at)<until_at) or lead_id in (select id from cohort))
  ),
  needed as (select id from cohort union select lead_id from meetings union select lead_id from payments),
  contacts as materialized (
    select l.id,l.created_at,l.archived_at,l.qualification_status,l.first_utm_source,l.first_utm_campaign,l.utm_source,l.utm_campaign,
      sf_meta_private.contact_is_junk(l.name,l.email,l.phone,team) as ignored
    from public.gdia_leads l join needed on needed.id=l.id
  ),
  registry as (
    select 'act_'||regexp_replace(account_id,'^act_','') as account,campaign_id,
      coalesce(jsonb_agg(distinct btrim(alias.value)) filter(where nullif(btrim(alias.value),'') is not null),'[]') as aliases
    from public.gdia_ad_metrics_daily
    cross join lateral (values (utm_campaign),(campaign_name)) as alias(value)
    where platform='meta' and campaign_id ~ '^[0-9]+$' and regexp_replace(account_id,'^act_','') ~ '^[0-9]+$'
    group by account_id,campaign_id
  )
  select jsonb_build_object(
    'scope',jsonb_build_object('owner',viewer,'account',p_account),
    'window',jsonb_build_object('start',p_start,'endExclusive',p_end_exclusive,'timeZone',p_timezone),
    'asOf',captured,
    'catalog',coalesce((select jsonb_agg(jsonb_build_object('account',account,'campaignId',campaign_id,'aliases',aliases)) from registry),'[]'),
    'snapshot',jsonb_build_object('complete',true,'currency','BRL','contactFilterVersion','crm-contact-filter-v1',
      'leads',coalesce((select jsonb_agg(to_jsonb(c)-'ignored') from contacts c where not ignored),'[]'),
      'meetings',coalesce((select jsonb_agg(to_jsonb(m)) from meetings m where not exists(select 1 from contacts c where c.id=m.lead_id and c.ignored)),'[]'),
      'payments',coalesce((select jsonb_agg(to_jsonb(p)) from payments p where not exists(select 1 from contacts c where c.id=p.lead_id and c.ignored)),'[]'))
  ) into answer;
  if octet_length(answer::text)>8388608 then raise exception using errcode='54000',message='Report snapshot exceeds safe size'; end if;
  return answer;
end $$;
revoke all on function public.sf_meta_commercial_snapshot(text,date,date,text) from public, anon;
grant execute on function public.sf_meta_commercial_snapshot(text,date,date,text) to authenticated;
comment on function public.sf_meta_commercial_snapshot(text,date,date,text) is 'Read-only CRM report snapshot for explicitly authorized owner/account pairs. No contact fields returned. No implicit access for Meta account holders.';
commit;

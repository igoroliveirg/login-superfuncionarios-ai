begin;

-- Ticket 117-14: o agente de código do aluno roda no terminal, sem o JWT do
-- browser. A autenticação do marco é um token de capacidade: o front minta o
-- token, guarda aqui somente o hash sha256, e a RPC security definer resolve o
-- dono pelo hash. Token inválido, revogado ou estourado = false, sem vazar se
-- o token existe.

create extension if not exists pgcrypto;

create table if not exists public.member_kit_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  token_hash text not null unique,
  label text not null default '',
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  constraint member_kit_tokens_hash_shape check (token_hash ~ '^[0-9a-f]{64}$'),
  constraint member_kit_tokens_label_size check (length(label) <= 120)
);

create index if not exists member_kit_tokens_user_idx on public.member_kit_tokens (user_id, created_at desc);

alter table public.member_kit_tokens enable row level security;

drop policy if exists member_kit_tokens_own_read on public.member_kit_tokens;
create policy member_kit_tokens_own_read on public.member_kit_tokens
  for select to authenticated
  using (user_id = auth.uid() and public.member_has_access());

drop policy if exists member_kit_tokens_own_insert on public.member_kit_tokens;
create policy member_kit_tokens_own_insert on public.member_kit_tokens
  for insert to authenticated
  with check (user_id = auth.uid() and public.member_has_access());

revoke all on public.member_kit_tokens from anon, authenticated;
grant select, insert on public.member_kit_tokens to authenticated;

-- A RPC roda como anon (o terminal do aluno não tem JWT). security definer:
-- hasheia o token, acha o dono não-revogado e ainda ativo em member_access,
-- valida o marco com o mesmo regex de slug do check de member_events, aplica
-- rate limit de 60 marcos por token em 24h e insere o evento como o dono do
-- token. Qualquer caminho inválido devolve false sem detalhe.
create or replace function public.kit_report_milestone(p_token text, p_milestone text, p_payload jsonb default '{}'::jsonb)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
  v_token_id uuid;
  v_user_id uuid;
  v_payload jsonb;
  v_recent integer;
begin
  if p_token is null or length(p_token) < 32 or length(p_token) > 256 then
    return false;
  end if;
  if p_milestone is null or p_milestone !~ '^[a-z][a-z0-9_]{1,63}$' then
    return false;
  end if;
  v_hash := encode(digest(p_token, 'sha256'), 'hex');
  select id, user_id into v_token_id, v_user_id
    from public.member_kit_tokens
    where token_hash = v_hash and revoked_at is null;
  if v_user_id is null then
    return false;
  end if;
  if not exists (
    select 1
    from public.member_access access
    join auth.users user_account on lower(coalesce(user_account.email, '')) = access.email
    where user_account.id = v_user_id and access.active
  ) then
    return false;
  end if;
  select count(*) into v_recent
    from public.member_events
    where user_id = v_user_id
      and event_type = 'project_milestone'
      and payload->>'kit_token_id' = v_token_id::text
      and created_at > now() - interval '24 hours';
  if v_recent >= 60 then
    return false;
  end if;
  v_payload := case
    when jsonb_typeof(p_payload) = 'object' and pg_column_size(p_payload) <= 8192 then p_payload
    else '{}'::jsonb
  end;
  insert into public.member_events (user_id, event_type, target, payload)
    values (v_user_id, 'project_milestone', p_milestone, v_payload || jsonb_build_object('source', 'kit', 'kit_token_id', v_token_id::text));
  return true;
exception when others then
  return false;
end;
$$;

revoke all on function public.kit_report_milestone(text, text, jsonb) from public;
grant execute on function public.kit_report_milestone(text, text, jsonb) to anon;
grant execute on function public.kit_report_milestone(text, text, jsonb) to authenticated;

commit;

begin;

create table if not exists public.member_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  company text not null default '',
  role text not null default 'member' check (role in ('member','admin')),
  weekly_goal integer not null default 3 check (weekly_goal between 1 and 14),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.member_courses (
  id text primary key,
  title text not null,
  eyebrow text not null,
  description text not null,
  cover_path text not null,
  estimated_minutes integer not null check (estimated_minutes > 0),
  position integer not null unique,
  published boolean not null default false
);

create table if not exists public.member_modules (
  id text primary key,
  course_id text not null references public.member_courses(id) on delete cascade,
  title text not null,
  position integer not null,
  unique(course_id, position)
);

create table if not exists public.member_lessons (
  id text primary key,
  course_id text not null references public.member_courses(id) on delete cascade,
  module_id text not null references public.member_modules(id) on delete cascade,
  title text not null,
  summary text not null,
  content text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  video_url text,
  position integer not null,
  published boolean not null default false,
  unique(course_id, position)
);

create table if not exists public.member_cases (
  id text primary key,
  sector text not null,
  title text not null,
  summary text not null,
  content text not null,
  image_path text not null,
  published boolean not null default false
);

create table if not exists public.member_enrollments (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null references public.member_courses(id) on delete cascade,
  status text not null default 'active' check (status in ('active','paused','expired')),
  enrolled_at timestamptz not null default now(),
  expires_at timestamptz,
  primary key (user_id, course_id)
);

create table if not exists public.member_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null references public.member_lessons(id) on delete cascade,
  position_seconds integer not null default 0 check (position_seconds >= 0),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table if not exists public.member_notes (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null references public.member_lessons(id) on delete cascade,
  body text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table if not exists public.member_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  case_id text not null references public.member_cases(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, case_id)
);

alter table public.member_profiles enable row level security;
alter table public.member_courses enable row level security;
alter table public.member_modules enable row level security;
alter table public.member_lessons enable row level security;
alter table public.member_cases enable row level security;
alter table public.member_enrollments enable row level security;
alter table public.member_progress enable row level security;
alter table public.member_notes enable row level security;
alter table public.member_favorites enable row level security;

drop policy if exists member_profiles_own on public.member_profiles;
create policy member_profiles_own on public.member_profiles for all to authenticated using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists member_courses_read on public.member_courses;
create policy member_courses_read on public.member_courses for select to authenticated using (published);
drop policy if exists member_modules_read on public.member_modules;
create policy member_modules_read on public.member_modules for select to authenticated using (exists (select 1 from public.member_courses c where c.id = course_id and c.published));
drop policy if exists member_lessons_read on public.member_lessons;
create policy member_lessons_read on public.member_lessons for select to authenticated using (
  published and exists (
    select 1 from public.member_enrollments e
    where e.course_id = member_lessons.course_id and e.user_id = auth.uid() and e.status = 'active'
      and (e.expires_at is null or e.expires_at > now())
  )
);
drop policy if exists member_cases_read on public.member_cases;
create policy member_cases_read on public.member_cases for select to authenticated using (published);
drop policy if exists member_enrollments_own on public.member_enrollments;
create policy member_enrollments_own on public.member_enrollments for select to authenticated using (user_id = auth.uid());
drop policy if exists member_progress_own on public.member_progress;
create policy member_progress_own on public.member_progress for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists member_notes_own on public.member_notes;
create policy member_notes_own on public.member_notes for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists member_favorites_own on public.member_favorites;
create policy member_favorites_own on public.member_favorites for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

insert into public.member_courses (id,title,eyebrow,description,cover_path,estimated_minutes,position,published) values
('cosmovisao-ia','Cosmovisão da IA','Trilha 01','Enxergue a ruptura antes de decidir quais ferramentas usar.','assets/images/courses/course-cosmovisao-ia.png',126,1,true),
('lideranca-ia','Liderança na era da IA','Trilha 02','Lidere pessoas e decisões quando a inteligência se torna abundante.','assets/images/courses/course-lideranca-era-ia.png',114,2,true),
('ia-empresa','IA aplicada à empresa','Trilha 03','Escolha problemas reais e converta potencial em retorno.','assets/images/courses/course-ia-aplicada-empresa.png',146,3,true),
('sistemas-inteligentes','Sistemas inteligentes','Trilha 04','Desenhe processos que aprendem e trabalham em conjunto.','assets/images/courses/course-sistemas-inteligentes.png',168,4,true),
('agentes-automacao','Agentes & automação','Trilha 05','Crie superfuncionários para tarefas, decisões e rotinas.','assets/images/courses/course-agentes-automacao.png',192,5,true),
('operacoes-exponenciais','Operações exponenciais','Trilha 06','Transforme ganho de eficiência em uma vantagem impossível de ignorar.','assets/images/courses/course-operacoes-exponenciais.png',124,6,true)
on conflict (id) do update set title=excluded.title,eyebrow=excluded.eyebrow,description=excluded.description,cover_path=excluded.cover_path,estimated_minutes=excluded.estimated_minutes,position=excluded.position,published=excluded.published;

insert into public.member_modules (id,course_id,title,position) values
('cosmovisao-ruptura','cosmovisao-ia','A ruptura',1),('cosmovisao-visao','cosmovisao-ia','A nova visão',2),
('lideranca-papel','lideranca-ia','O novo papel do líder',1),('lideranca-times','lideranca-ia','Times ampliados',2),
('empresa-prioridade','ia-empresa','Escolher o problema',1),('empresa-retorno','ia-empresa','Provar retorno',2),
('sistemas-arquitetura','sistemas-inteligentes','Arquitetura',1),('sistemas-aprendizado','sistemas-inteligentes','Operação que aprende',2),
('agentes-fundacao','agentes-automacao','Fundação dos agentes',1),('agentes-orquestracao','agentes-automacao','Orquestração',2),
('operacoes-medida','operacoes-exponenciais','Medir o que importa',1),('operacoes-escala','operacoes-exponenciais','Escalar sem caos',2)
on conflict (id) do update set title=excluded.title,position=excluded.position;

insert into public.member_lessons (id,course_id,module_id,title,summary,content,duration_minutes,position,published) values
('cosmovisao-01','cosmovisao-ia','cosmovisao-ruptura','O mundo mudou silenciosamente','Reconheça os sinais de uma mudança que já aconteceu.','A inteligência deixou de ser um recurso restrito. O primeiro passo é observar onde decisões, criação e execução já mudaram dentro do seu mercado.',12,1,true),
('cosmovisao-02','cosmovisao-ia','cosmovisao-ruptura','Inteligência deixou de ser escassa','Entenda a nova economia da inteligência abundante.','Quando inteligência fica barata, velocidade deixa de ser vantagem suficiente. O diferencial passa a ser a qualidade dos problemas escolhidos.',16,2,true),
('cosmovisao-03','cosmovisao-ia','cosmovisao-ruptura','O fim do trabalho como conhecemos','Mude o trabalho de execução para construção de sistemas.','O trabalho não desaparece. Ele muda de lugar: da execução repetitiva para o desenho de sistemas que ampliam julgamento, criatividade e relacionamento.',18,3,true),
('cosmovisao-04','cosmovisao-ia','cosmovisao-visao','A empresa que aprende','Veja a empresa como um sistema que melhora a cada ciclo.','Uma empresa inteligente registra contexto, mede decisões e transforma cada interação em aprendizado reutilizável.',14,4,true),
('lideranca-01','lideranca-ia','lideranca-papel','Do controle ao contexto','Liderar é construir contexto para decisões melhores.','O líder deixa de distribuir tarefas e passa a definir princípios, limites e resultados para pessoas e agentes.',15,1,true),
('lideranca-02','lideranca-ia','lideranca-papel','Decisões ampliadas','Use IA sem terceirizar responsabilidade.','A IA oferece alternativas e evidências. A responsabilidade pelo julgamento continua humana e precisa de critérios explícitos.',16,2,true),
('lideranca-03','lideranca-ia','lideranca-times','Times humanos e digitais','Organize capacidades, não apenas cargos.','O novo organograma combina pessoas, modelos e automações em torno de resultados verificáveis.',18,3,true),
('lideranca-04','lideranca-ia','lideranca-times','Cultura de experimentação','Troque opinião por pequenos testes seguros.','Ritmo de aprendizado nasce de hipóteses curtas, métricas claras e revisões sem culpa.',14,4,true),
('empresa-01','ia-empresa','empresa-prioridade','O mapa de oportunidades','Encontre onde a inteligência gera valor real.','Liste decisões frequentes, atrasos, retrabalho e conhecimento preso em poucas pessoas.',18,1,true),
('empresa-02','ia-empresa','empresa-prioridade','Prioridade antes da ferramenta','Escolha pelo impacto e pela proximidade.','A melhor oportunidade combina dor relevante, dados disponíveis, dono claro e ciclo curto de validação.',17,2,true),
('empresa-03','ia-empresa','empresa-retorno','Desenhe o primeiro piloto','Reduza risco sem reduzir ambição.','Um piloto deve provar uma hipótese de negócio em dias, com entrada, saída e critério de sucesso explícitos.',20,3,true),
('empresa-04','ia-empresa','empresa-retorno','Do piloto ao resultado','Converta ganho técnico em retorno financeiro.','Meça tempo recuperado, erros evitados, receita criada e velocidade de decisão antes de escalar.',16,4,true),
('sistemas-01','sistemas-inteligentes','sistemas-arquitetura','Pense em entradas e saídas','Torne o processo observável antes de automatizar.','Todo sistema começa com gatilho, contexto, decisão, ação e registro do resultado.',19,1,true),
('sistemas-02','sistemas-inteligentes','sistemas-arquitetura','Memória operacional','Faça o sistema lembrar o que a equipe aprende.','Documentos, exemplos e decisões formam uma memória que reduz reinvenção e inconsistência.',18,2,true),
('sistemas-03','sistemas-inteligentes','sistemas-aprendizado','Feedback que melhora','Feche o ciclo entre ação e resultado.','Sem feedback, automação apenas repete. Com feedback, o sistema encontra padrões e melhora critérios.',17,3,true),
('sistemas-04','sistemas-inteligentes','sistemas-aprendizado','Confiabilidade por design','Crie limites, revisão e rastreabilidade.','Sistemas confiáveis sabem quando agir, quando perguntar e como explicar o que fizeram.',16,4,true),
('agentes-01','agentes-automacao','agentes-fundacao','O que é um agente','Diferencie conversa, automação e autonomia.','Um agente recebe um objetivo, observa contexto, escolhe ferramentas e verifica seu próprio resultado.',18,1,true),
('agentes-02','agentes-automacao','agentes-fundacao','Ferramentas e permissões','Dê capacidade sem perder controle.','Cada ferramenta deve ter escopo mínimo, validação de entrada e confirmação para ações irreversíveis.',20,2,true),
('agentes-03','agentes-automacao','agentes-orquestracao','Múltiplos agentes','Divida trabalho por responsabilidade real.','Delegue apenas tarefas independentes e consolide decisões críticas em um único responsável.',22,3,true),
('agentes-04','agentes-automacao','agentes-orquestracao','O superfuncionário em produção','Opere com métricas, logs e revisão humana.','Autonomia só gera valor quando existe observabilidade, critérios de parada e um caminho claro de escalada.',19,4,true),
('operacoes-01','operacoes-exponenciais','operacoes-medida','A métrica da liberdade','Meça capacidade devolvida à equipe.','Eficiência importa quando libera pessoas para decisões, relacionamento e criação de novas vantagens.',15,1,true),
('operacoes-02','operacoes-exponenciais','operacoes-medida','Gargalos em movimento','Reavalie a restrição depois de cada melhoria.','Toda otimização muda o sistema. O novo gargalo precisa ser encontrado antes do próximo investimento.',17,2,true),
('operacoes-03','operacoes-exponenciais','operacoes-escala','Padrões que multiplicam','Transforme acertos em componentes reutilizáveis.','Escala saudável nasce de padrões pequenos, claros e adaptáveis — não de processos gigantes.',18,3,true),
('operacoes-04','operacoes-exponenciais','operacoes-escala','A empresa exponencial','Conecte visão, sistemas e cadência.','Uma operação exponencial aprende mais rápido do que cresce e transforma aprendizado em capacidade.',16,4,true)
on conflict (id) do update set title=excluded.title,summary=excluded.summary,content=excluded.content,duration_minutes=excluded.duration_minutes,position=excluded.position,published=excluded.published;

insert into public.member_cases (id,sector,title,summary,content,image_path,published) values
('industria-superfuncionarios','Indústria','Três superfuncionários que nunca param','Da inspeção de qualidade ao planejamento de manutenção.','A operação conectou visão computacional, memória técnica e planejamento. Pessoas passaram a atuar nas exceções e decisões de maior impacto.','assets/images/cases/case-industria.png',true),
('servicos-proposta','Serviços','Da reunião à proposta em 11 minutos','Uma operação comercial que aprende a cada conversa.','Transcrição, diagnóstico e proposta passaram a compartilhar o mesmo contexto. O time recuperou tempo sem perder personalização.','assets/images/cases/case-servicos.png',true),
('varejo-previsao','Varejo','Um negócio que prevê antes de reagir','Demanda, estoque e experiência conectados.','Sinais de demanda alimentam decisões de estoque e comunicação. A equipe atua antes que a ruptura chegue ao cliente.','assets/images/cases/case-varejo.png',true)
on conflict (id) do update set sector=excluded.sector,title=excluded.title,summary=excluded.summary,content=excluded.content,image_path=excluded.image_path,published=excluded.published;

create or replace function public.handle_new_member_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.member_profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name','')) on conflict do nothing;
  insert into public.member_enrollments (user_id, course_id)
    select new.id, id from public.member_courses where published
    on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_member on auth.users;
create trigger on_auth_user_created_member after insert on auth.users for each row execute procedure public.handle_new_member_user();

insert into public.member_profiles (id, full_name)
select id, coalesce(raw_user_meta_data->>'full_name','') from auth.users on conflict do nothing;
insert into public.member_enrollments (user_id, course_id)
select u.id, c.id from auth.users u cross join public.member_courses c where c.published on conflict do nothing;

grant select on public.member_courses, public.member_modules, public.member_lessons, public.member_cases to authenticated;
grant select, update on public.member_profiles to authenticated;
grant select on public.member_enrollments to authenticated;
grant select, insert, update, delete on public.member_progress, public.member_notes, public.member_favorites to authenticated;

commit;

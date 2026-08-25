# Design state

## Princípios

- A próxima ação deve dominar a tela.
- Progresso deve contar uma história, não apenas exibir métricas.
- Uma única cor de ação; superfícies silenciosas e hierarquia forte.
- Profundidade por bordas e mudança de superfície, com sombra mínima.

## Decisões

- Pessoa: líder ocupado que precisa retomar rapidamente.
- Tarefa principal: continuar a próxima aula em um clique.
- Sensação: premium, estratégica, calma e voltada ao futuro.
- Vocabulário: jornada, trilha, evolução, prática, sistemas e escala.
- Paleta: azul-noite, dourado-amanhecer, creme, azul-aço e ciano de status.
- Assinatura: trilha luminosa no hero, Mapa da Virada e linha do tempo de evolução.
- Tipografia: serifada editorial em títulos e sans-serif do sistema na interface.
- Ritmo: base de 8 px; raios de 12, 20 e 28 px.

## Padrões evitados

- Grade genérica de cursos: substituída por próxima ação dominante e trilhas.
- Cards idênticos de métricas: substituídos por narrativa e marcos.
- Dashboard excessivamente colorido: substituído por dourado de ação e superfícies sóbrias.

## Dívida conhecida

- DD-001 resolvida: autenticação real conectada ao Supabase Auth, com sessão renovável e recuperação de senha.
- DD-002 resolvida: catálogo, matrículas, progresso, notas, favoritos e perfil persistem no Supabase com RLS.
- DD-003: os 24 conteúdos funcionam como aulas em leitura até que URLs dos vídeos oficiais sejam fornecidas.

## Integrações futuras

- Plataforma de vídeo e URLs das aulas oficiais.
- Automação de matrícula após compra; hoje novos usuários autorizados recebem as trilhas publicadas.
- CMS administrativo para edição de catálogo; a operação atual usa o banco e a migração versionada.

## Arquitetura entregue

- Frontend estático em Vercel, sem dependências de runtime.
- Supabase Auth para login, renovação de sessão e recuperação de senha.
- PostgREST com nove tabelas `member_*`, políticas RLS e trigger de perfil/matrícula.
- Catálogo inicial: 6 cursos, 12 módulos, 24 aulas e 3 casos.
- Progresso, posição do vídeo, notas, favoritos, meta semanal e perfil sincronizados por aluno.

# Design state

## Princípios

- A próxima ação deve dominar a tela.
- Progresso deve contar uma história, não apenas exibir métricas.
- Uma única cor de ação; superfícies silenciosas e hierarquia forte.
- Profundidade por bordas e mudança de superfície, com sombra mínima.
- Cada rota principal possui uma cena reconhecível, mas todas compartilham a mesma trajetória orbital.

## Decisões

- Pessoa: líder ocupado que precisa retomar rapidamente.
- Tarefa principal: continuar a próxima aula em um clique.
- Sensação: premium, estratégica, calma e voltada ao futuro.
- Vocabulário: jornada, trilha, evolução, prática, sistemas e escala.
- Paleta: azul-noite, dourado-amanhecer, creme, azul-aço e ciano de status.
- Assinatura: trilha luminosa no hero, Mapa da Virada e linha do tempo de evolução.
- Tipografia: serifada editorial em títulos e sans-serif do sistema na interface.
- Ritmo: base de 8 px; raios de 12, 20 e 28 px.
- Refinamento 10x: linguagem de “observatório estratégico”, com vidro azul-noite, luz orbital, dourado menos saturado e stardust ambiental lento.
- Movimento: entrada apenas nos marcos principais, deriva ambiente de baixa amplitude e respiração sutil das imagens; tudo neutralizado em `prefers-reduced-motion`.
- Mobile: CTA principal e primeira linha de métricas permanecem acima da navegação fixa na primeira dobra.
- Assets autorais: 4 medalhões de marcos, 6 emblemas de trilhas e 1 núcleo do Copiloto gerados por GPT Image, com mestres PNG e derivados WebP leves.
- Ícones funcionais continuam vetoriais; emblemas rasterizados ficam restritos a identidade, conquista e narrativa para preservar clareza.
- Direção aprovada em 25/08/2026: “Observatório Operacional”. Home é portal, Explorar é galeria assimétrica, Progresso é instrumento orbital e Perfil é passaporte digital.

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

## Auditoria visual e de experiência — 24/08/2026

- Brief inferido: líder ocupado; tarefa principal é retomar a próxima aula; padrão flagship; sensação premium, estratégica, calma e futurista.
- Cobertura verificada: login, início, cursos, curso, aula, explorar, caso, progresso, perfil, busca e Copiloto; desktop 1440 px, mobile 390/360 px e reflow 320 px.
- Resolvido: alinhamento óptico dos marcos com tiles consistentes; contraste e estado textual dos marcos; busca global no desktop; ícone correto de Progresso; alvos móveis de 44 px; respiro dos links de retorno; CTA do hero e ação do perfil acima da navegação móvel; diálogo com rolagem segura; duração calculada pelas aulas; aba reiniciada entre aulas; busca preservada ao favoritar; conclusão reversível; semântica de filtros, tabs, status, diálogo e aula atual.
- Risco funcional fora do escopo visual: a demonstração usa uma conta compartilhada. A interface agora informa isso explicitamente e não deve receber dados pessoais; isolamento por visitante exige uma estratégia própria de sandbox.
- Dependência editorial: casos reais precisam de métricas, antes/depois e arquitetura do sistema para atingir a profundidade flagship sem inventar prova.

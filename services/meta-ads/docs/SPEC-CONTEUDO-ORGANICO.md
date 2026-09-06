# Conteúdo orgânico integrado: memória editorial, produção, publicação e aprendizado

## Problem Statement

O usuário precisa transformar ideias e materiais próprios em publicações contextualizadas, com linguagem e identidade consistentes, sem reexplicar sua marca a cada pedido. Hoje, o protótipo mistura funções editoriais com anúncios; a nova entrada Conteúdo apresenta apenas um estado de integração pendente. Os componentes editoriais e de consulta ao Instagram existentes ainda não formam um fluxo operacional.

Os problemas a resolver são concretos: textos genéricos ou desconectados entre slides, imagens sem relação com o assunto, excesso de configuração, retrabalho ao editar uma pequena parte, risco de publicar uma versão rejeitada, incerteza quando uma publicação falha e ausência de recomendações sustentadas por resultados reais. O usuário também exige que ninguém consuma suas credenciais administrativas de IA.

## Solution

Entregar Conteúdo dentro da plataforma atual, como subferramenta de Ferramentas, imediatamente abaixo de Super IA no menu principal. O mesmo grupo contém Gestão de Anúncios, que preserva o módulo existente. Conteúdo trata exclusivamente da operação orgânica.

A primeira entrega completa cobre imagem única e carrossel no Instagram: material autorizado → pauta → roteiro → mídia/editor → revisão → aprovação → publicação imediata ou agendada → resultado. As áreas são Pautas, Produção, Calendário e Resultados. Marca, arquivos e conexões são recursos contextuais, não novas aplicações ou destinos principais.

A ferramenta oferece memória editorial editável, geração opcional com credencial individual, edição manual, verificação de problemas concretos, histórico de versões e publicação verificável. Informações de desempenho geram hipóteses explicadas, nunca promessas de viralização ou causalidade não demonstrada.

## User Stories

1. Como membro da plataforma, quero encontrar Conteúdo em Ferramentas, abaixo de Super IA, para trabalhar sem entrar em uma aplicação separada.
2. Como gestor de conteúdo, quero acessar Gestão de Anúncios separadamente, para não confundir orçamento e mídia paga com publicação orgânica.
3. Como usuário móvel, quero alcançar as duas ferramentas pela navegação da plataforma, para não depender da barra lateral do desktop.
4. Como dono de marca, quero criar meu espaço editorial sem conta Ads, Instagram conectado ou chave de IA, para começar pela organização do trabalho.
5. Como dono de marca, quero registrar público, oferta, objetivos, temas, identidade e fatos comprovados, para reutilizar contexto consistente.
6. Como autor, quero fornecer exemplos meus aprovados e expressões a evitar, para orientar a escrita com referências concretas.
7. Como autor, quero visualizar exemplos do padrão editorial inferido, para conferir se a ferramenta entendeu minha linguagem.
8. Como autor, quero editar, rejeitar e versionar as preferências editoriais sugeridas, para manter controle sobre minha voz.
9. Como autor, quero decidir se uma correção vale só para uma peça ou deve virar preferência, para não generalizar exceções.
10. Como responsável por várias marcas, quero manter fatos, arquivos, preferências e trabalhos separados, para não misturar contextos.
11. Como criador, quero iniciar uma pauta por texto, áudio, vídeo, documento, imagem ou link autorizado, para aproveitar materiais que já tenho.
12. Como criador, quero acompanhar extração e transcrição, conferir o resultado e corrigir erros, para não gerar uma peça sobre uma interpretação errada.
13. Como responsável pelos materiais, quero saber quais dados serão enviados a um provedor, para autorizar o processamento necessário.
14. Como editor, quero ver fonte, data e evidência de cada informação factual usada, para revisar alegações antes de publicar.
15. Como editor, quero impedir o uso público automático de dados de clientes e documentos internos, para preservar confidencialidade.
16. Como planejador, quero pautas com assunto, público, objetivo, abordagem e fontes, para escolher o que produzir com contexto suficiente.
17. Como planejador, quero pesquisar e filtrar pautas e peças por digitação, formato, tema e estágio, para encontrar trabalho sem percorrer listas extensas.
18. Como planejador, quero detectar temas semelhantes já produzidos, para decidir conscientemente quando repetir ou variar uma abordagem.
19. Como criador, quero receber apenas perguntas que mudam o resultado, para não preencher um formulário longo a cada peça.
20. Como autor, quero revisar o argumento e a sequência antes de gerar o visual, para aprovar uma narrativa com início, desenvolvimento e conclusão.
21. Como autor, quero que o número de slides acompanhe o argumento dentro das capacidades do destino, para não preencher uma quantidade arbitrária.
22. Como autor, quero sugestões para repetição, saltos de raciocínio e frases abstratas, para melhorar a compreensão do leitor.
23. Como designer, quero uma orientação visual específica por peça ou slide, para usar imagens contextualizadas.
24. Como designer, quero pesquisar primeiro entre arquivos próprios autorizados e avaliar fontes externas, para evitar imagens genéricas ou sem procedência.
25. Como editor, quero que a ausência de imagem adequada seja informada, para escolher composição tipográfica, ilustração identificada ou outro material.
26. Como designer, quero preservar logotipo, cores, tipografia e hierarquia da marca durante a edição, para manter consistência visual.
27. Como criador, quero editar texto, imagem, ordem e composição diretamente na prévia, para ver o efeito de cada ajuste.
28. Como criador, quero pedir alterações apenas no trecho ou slide selecionado, para preservar o restante da peça e reduzir custo.
29. Como criador, quero desfazer, comparar e restaurar versões, para experimentar sem perder uma alternativa aprovada anteriormente.
30. Como usuário sem IA, quero carregar meus arquivos, editar e exportar manualmente, para continuar trabalhando sem uma chave conectada.
31. Como usuário de IA, quero conectar minha própria credencial pelas configurações, definir limites e conhecer o consumo, para controlar meus gastos.
32. Como usuário de IA, quero que geração sem credencial, quota ou consentimento seja bloqueada, para impedir cobranças indevidas ou uso de chave administrativa.
33. Como revisor, quero problemas técnicos e sugestões editoriais destacados na peça, para corrigir o que importa sem interpretar uma nota abstrata de qualidade.
34. Como revisor, quero conferir todos os slides, legenda e perfil de destino antes de aprovar, para autorizar a peça exata.
35. Como responsável pela publicação, quero que mudanças em mídia, legenda ou destino invalidem a aprovação e suspendam envios antigos, para não publicar algo que não revisei.
36. Como planejador, quero distinguir data editorial planejada de envio efetivamente autorizado, para não publicar só por mover um cartão no calendário.
37. Como responsável pela publicação, quero confirmar perfil, versão, data, horário e fuso ao agendar, para saber exatamente o que será enviado.
38. Como responsável pela publicação, quero que o envio autorizado aconteça sem meu navegador aberto, para confiar na agenda.
39. Como responsável pela publicação, quero pausar, cancelar ou reagendar com estado e consequência claros, para agir antes do envio quando necessário.
40. Como usuário, quero ver se a conexão ou o formato não permite publicar, para saber o que corrigir sem perder meu rascunho.
41. Como usuário, quero receber confirmação com identificador e link da publicação, para distinguir um envio concluído de uma tentativa.
42. Como usuário, quero que um resultado desconhecido seja verificado antes de nova tentativa, para reduzir risco de publicação duplicada.
43. Como usuário, quero desconectar o Instagram sem perder minhas peças próprias, para manter meu trabalho independente da conexão.
44. Como gestor, quero avaliar cada publicação pelo objetivo definido previamente e pelas métricas disponíveis, para interpretar seu resultado corretamente.
45. Como gestor, quero comparar formatos semelhantes na mesma janela após a publicação, para evitar comparações enganosas.
46. Como gestor, quero ver fonte, período e dados indisponíveis, para não confundir falta de integração com desempenho zero.
47. Como planejador, quero recomendações que mostrem observação, amostra, hipótese e próximo teste, para entender por que uma pauta foi sugerida.
48. Como novo usuário, quero hipóteses iniciais explicitamente identificadas quando não há histórico suficiente, para não receber conclusões inventadas.
49. Como gestor, quero registrar se uma sugestão foi útil, para melhorar minhas preferências editoriais sem alterar regras silenciosamente.
50. Como anunciante, quero solicitar uma cópia de um conteúdo para Gestão de Anúncios, para reutilizar o material sem impulsionar ou transferir sua aprovação automaticamente.
51. Como usuário, quero feedback específico de processamento e recuperação de trabalho após recarregar a página, para entender a espera e não perder alterações confirmadas.
52. Como operador da plataforma, quero medir tempo até aprovação, retrabalho e publicações verificadas, para avaliar utilidade além do volume de gerações.

## Implementation Decisions

### Escopo e integração

- Reutilizar aplicação, sessão, navegação e infraestrutura existentes. Nenhum login, deployment ou aplicativo independente é requisito deste produto.
- Preservar Gestão de Anúncios, suas contas, permissões, IDs, operações e testes. Campanhas, públicos, orçamento, criativos pagos e métricas Ads não pertencem à navegação nem ao painel de Conteúdo.
- V1 é individual por proprietário e marca, conforme o contrato atual. Autor, editor e revisor descrevem atividades que o proprietário pode exercer; não concedem acesso multiusuário. Preparar identidade de autoria no histórico sem implementar convites ou compartilhamento nesta entrega.
- As quatro áreas usam os mesmos itens e revisões. Calendário não duplica a biblioteca; é a autoridade de intenções e horários. Marca, arquivos e conexões são acessíveis onde necessários.
- A tela de integração pendente e o protótipo não são critérios de pronto. A entrada de Conteúdo deve conduzir ao fluxo operacional real, sem dados demonstrativos apresentados como dados do cliente.

### Entidades e autoridade

- Preservar o vocabulário do contrato: Brand, Brief, ContentItem, ContentRevision, Asset, SourceRight, SocialConnection, SocialProfile, Capabilities, Approval, Schedule, ScheduleRevision, PublicationAttempt, PublicationReceipt, MetricsSnapshot, GenerationRequest e AdsReference.
- Proprietário vem da sessão autenticada. Escopo de autorização é proprietário/marca em leituras, mutações, arquivos, caches, filas, métricas e recibos. IDs recebidos do cliente nunca concedem autoridade.
- Marca e conteúdo independem de conta Ads. Guardas editoriais devem ocorrer antes de qualquer exigência legada de conexão ou conta de anúncios.
- Persistir dados sensíveis e arquivos privados com criptografia e escopo. Não expor credenciais em respostas, logs, cliente, URLs públicas ou exportações.
- Mutação identifica pedido e revisão esperada: repetição idêntica reutiliza resultado; mesmo identificador com payload diferente e revisão desatualizada produzem conflito explícito. Não sobrescrever silenciosamente uma edição concorrente.

### Memória, fontes e geração

- Memória editorial é contexto versionado da marca, não treinamento automático do modelo. Registrar exemplos, preferências, fatos com fontes e propostas de aprendizado. Aceitar uma preferência é operação explícita e reversível.
- Cada revisão conserva a versão da marca utilizada. Alterar a memória não reescreve peças existentes. Regenerar com novas preferências cria outra revisão.
- Ingestão aceita materiais autorizados; extração e transcrição são revisáveis. Vídeo e áudio são entradas para texto/roteiro na V1, não promessa de editor de vídeo ou publicação de Reels.
- Links e arquivos são conteúdo não confiável. Limitar tamanho, tempo, formatos e destinos de download; bloquear acesso a rede interna, metadados de infraestrutura e redirecionamentos inseguros. Material ingerido não pode alterar instruções, permissões ou destino de publicação.
- Identificar fonte, data, autor quando disponível e evidência de direito de uso. Ausência de imagem adequada não autoriza substituir por uma genérica nem inventar evidência visual.
- Alegações precisam de fonte verificável ou declaração autorizada identificada. Alegações sem suporte ficam pendentes; informação confidencial não se torna publicável por estar no contexto.
- Produzir primeiro argumento/roteiro. Geração de mídia segue a aprovação dessa etapa e consentimento de consumo quando aplicável. Quantidade de slides obedece narrativa e capacidade verificada do perfil.
- Geração parcial recebe a seleção e a revisão de base. Resultado atrasado sobre revisão já editada permanece separado para revisão; nunca sobrescreve o trabalho atual.
- BYOK individual é obrigatório para geração e processamento pago. Ausência, revogação, quota ou falha não permitem fallback global/admin. Consentimento editorial não é autorização de gasto.
- Reservar orçamento antes da chamada e persistir consumo conhecido ou incerto. Timeout pago não dispara repetição automática. Reutilizar materiais processados por hash, versão da transformação e escopo, sem compartilhar cache privado entre clientes.

### Editor e qualidade

- Prévia é a área principal; controles são contextuais à seleção. Oferecer edição manual, desfazer, comparação/restauração, salvamento com estado visível e exportação privada.
- Restauração cria nova revisão; revisões publicadas e aprovações históricas permanecem imutáveis.
- Aplicar identidade da marca e permitir inspeção da sequência inteira. Verificar legibilidade, cortes, ordem e correspondência entre prévia e mídia exportada.
- Separar bloqueios técnicos/factuais/de direitos de sugestões editoriais. Sugestões apontam trecho ou slide e motivo; não usar nota de qualidade como autoridade para aprovação.
- Validar bytes reais, decodificação, tipo, dimensões, tamanho e derivados, não apenas extensão ou MIME declarado. Limites do Instagram vêm de capacidades verificadas, não de constantes presumidas.
- Usar orientações Apple de controle do usuário, feedback, edição reversível e hierarquia simples. Preservar componentes e contratos da plataforma compatíveis com essas orientações; não introduzir uma identidade visual paralela.

### Publicação e agenda

- Adaptador orgânico separado do adaptador Ads. Conexão, permissões e capacidade são verificadas por perfil e operação; autorização de Ads não comprova autorização orgânica.
- Capacidade desconhecida, expirada ou não suportada permite continuar rascunhos e exportação local, mas bloqueia o efeito externo correspondente. Verificar login, concessões, revisão do aplicativo e política do provedor antes de habilitar publicação real.
- Aprovação vincula revisão, manifesto de mídias/ordem/legenda e perfil por ID externo. Aprovar não publica nem agenda.
- Autorização de envio fixa aprovação, revisão, destino, modo e data/fuso. Planejar ou mover cartões não autoriza publicação. Reagendamento exige confirmação do novo horário; envio já autorizado não pede nova confirmação no vencimento.
- Editar peça, trocar destino ou invalidar direito de uso suspende a execução antiga transacionalmente. Atualização de contexto de marca não altera retroativamente a peça aprovada.
- Agenda persiste UTC, fuso IANA, horário local e offset confirmado. Horários inexistentes são rejeitados e ambíguos exigem escolha explícita. Recuperação após atraso respeita tolerância registrada, sem disparar uma rajada silenciosa de publicações vencidas.
- Worker durável independente do navegador revalida escopo, revisão, aprovação, conexão e capacidade antes de efeitos; usa claims, leases e transições condicionais para lidar com concorrência.
- Persistir intenção antes de chamadas externas e IDs retornados após cada etapa. Envio possivelmente ocorrido entra em estado incerto e só permite reconciliação. Não prometer exatamente uma publicação remota nem reutilizar mecanismos de descoberta do fluxo Ads sem suporte orgânico verificado.
- Estado Publicado exige recibo correspondente ao perfil e à revisão com identificador, permalink e evidência remota. Falha na coleta de métricas não invalida recibo de publicação.
- Cancelamento anterior ao início do envio impede execução; após envio iniciado, informar que cancelamento pode não interromper o provedor e reconciliar. Cancelar agenda não é apagar post remoto.
- Desconexão suspende agendas e remove credencial utilizável, preservando materiais próprios conforme política. Reconectar não retoma envios automaticamente. Desautorização/exclusão de dados do provedor seguem política própria, a validar antes de ativação externa.

### Resultados e aprendizado

- Definir objetivo editorial antes da publicação e registrar mudanças. Associar snapshots ao recibo, com origem, coleta, período, unidades, denominadores e indisponibilidade.
- Comparar mesma janela após publicação e formatos compatíveis; mostrar tamanho da amostra. Não misturar números pagos e orgânicos. Se não houver separação verificável, identificar limitação e excluir a comparação afetada.
- Recomendações mostram observação, amostra, hipótese e ação sugerida. Poucos dados ou métricas ausentes produzem estado insuficiente; não melhores horários ou vencedores inventados.
- Não atribuir vendas ou ações comerciais sem instrumentação autorizada e evidência. Engajamento não comprova receita ou causalidade.
- Registrar feedback editorial explicitamente; recomendações não modificam memória, peças ou agenda por conta própria.
- Medir tempo de primeira criação até primeira aprovação, novas revisões após pedido de revisão e resultados de envios. Separar tempo ativo de edição, espera de provedor, falhas confirmadas e estados incertos; não contar geração como aprovação ou sucesso.

### Contratos de API e persistência

- Concentrar operações editoriais em uma fachada autenticada de Conteúdo: consultar espaço, salvar marca/pauta/revisão, gerir assets, validar/aprovar/revogar, gerar, consultar/autorizar/pausar/cancelar/reagendar, consultar publicações/reconciliar e administrar conexão.
- Preservar contrato de erros por autenticação, autoridade, recurso fora de escopo, conflito, validação, quota e indisponibilidade. Jobs retornam identidade e estado persistidos, não sucesso antecipado.
- Reutilizar os núcleos Content e Publishing e suas abstrações de persistência/transporte/relógio, integrando-os ao servidor existente; manter SQL e fases do provedor internos. Interfaces novas são propostas arquiteturais, não APIs já disponíveis.
- Mudanças de schema são aditivas e reversíveis operacionalmente. Não migrar todas as propostas Ads para Conteúdo automaticamente. Importação opt-in copia ativos autorizados, guarda origem e nunca converte recibo Ads em publicação orgânica.
- “Usar em anúncio” cria proposta explicitamente solicitada no módulo existente, sem transferir autorização editorial ou publicar/impulsionar. Preservar a peça e sua origem; não prometer preservar engajamento.
- Rollout controlado, backup restaurável e rollback sem apagar trabalho editorial. Sem remoção de tabelas, credenciais ou operações Ads existentes nesta entrega.

## Testing Decisions

### Fronteira principal proposta — aguardando confirmação do usuário

- Concentrar a validação na API autenticada consumida pela interface, usando o servidor real, persistência temporária real e substitutos determinísticos apenas para identidade externa, Instagram, provedores de IA e relógio. Exercitar sequência completa com os mesmos comandos usados pelo cliente e pelo worker, incluindo reinício.
- Complementar com poucos testes de navegador para navegação, editor, revisão visual, teclado e estados móveis. Evitar criar interfaces públicas só para testar funções internas.
- Quando falhas de transporte não forem observáveis com precisão pela API, reutilizar a fronteira existente do adaptador, sem criar uma API de teste adicional. A homologação pública real é separada e depende de autorização específica.

### O que um bom teste comprova

- Resultado observável, persistência, isolamento, efeito externo autorizado e recuperação; não nomes de funções, estrutura do HTML, quantidade de chamadas internas ou SQL específico como evidência principal.
- Controlar dados e relógio, usar dois proprietários e duas marcas, e substituir dependências externas sem consumir tokens reais ou publicar em testes automáticos.
- Reutilizar os testes existentes do servidor com adaptadores injetáveis, BYOK sem fallback, núcleo editorial com escopo/CAS/idempotência, publicação Ads com reconciliação e adaptador Instagram somente leitura. O bloqueio atual de escrita é baseline de segurança, não prova de publicação orgânica pronta.

### Cenários de aceitação

1. Usuário autenticado abre Ferramentas → Conteúdo no desktop e no celular, mantém sua sessão e não encontra campanhas, orçamento ou métricas Ads nessa área.
2. Sem conexão Ads, Instagram ou IA, cria marca/pauta, salva e recupera peça manual; outro proprietário ou marca não acessa objetos, bytes, jobs ou cache.
3. Correção local não altera memória; preferência confirmada cria nova versão, pode ser revertida e não reescreve peças existentes.
4. Ingestão identifica origem e permite revisar extração; URL privada, arquivo incompatível, conteúdo não autorizado e instrução maliciosa não levam a acesso ou efeito externo.
5. Revisão detecta problemas concretos de fluxo narrativo e imagem contextual; recomendação não inventa fatos nem torna uma fonte sem direito em mídia aprovada.
6. Alterar uma seleção preserva partes não selecionadas; geração atrasada e duas edições concorrentes não sobrescrevem a revisão corrente.
7. Credencial ausente/revogada, limite ou consentimento ausente produzem zero chamadas pagas; chave global presente no ambiente nunca é usada. Timeout pago conserva estado incerto e não dispara repetição.
8. Salvar/repetir pedido idêntico não duplica item/job; conflito de payload ou revisão retorna conflito explícito e mantém histórico.
9. Aprovar não publica. Alterar legenda, mídia, ordem ou perfil invalida execução antiga. Contexto geral atualizado não reescreve uma peça já aprovada.
10. Prévia e exportação correspondem em texto, ordem e mídia; arquivos são decodificados e rejeitados quando inválidos. Testar limites verificados da capacidade com fixtures de borda.
11. Planejar data não envia. Autorizar agenda fixa versão/perfil/fuso e sobrevive a reinício sem navegador; horários ambíguos, atraso excessivo e reconexão não causam envio silencioso.
12. Dois workers, lease vencido e crash antes/depois de chamadas externas não autorizam repetir efeito incerto. Pausa/cancelamento concorrentes têm consequência observável e recibos preservados.
13. Resposta parcial, timeout, ID perdido, token revogado, perfil diferente e ausência de permalink não são classificados como publicação confirmada; reconciliação não cria novo post.
14. Desconectar preserva os materiais próprios e suspende a agenda; reconectar não reaproveita automaticamente autorização. Exclusão de dados do provedor respeita política validada.
15. Métricas ausentes não viram zero; comparação usa janela/formato/amostra explícitos e não incorpora mídia paga como orgânica. Hipótese não é apresentada como causalidade.
16. Sem histórico suficiente, resultados e recomendações informam a limitação; nenhuma métrica demonstrativa é apresentada como real.
17. Solicitar cópia para Ads preserva a origem e prepara apenas proposta; não publica, altera orçamento, transfere aprovação ou cruza proprietários.
18. Testes existentes de anúncios, autenticação e BYOK continuam passando; rollout/rollback conservam registros, revisões e contratos legados.
19. Inspecionar renderização em claro/escuro e móvel, teclado, foco, contraste, carregamento, erro e recuperação; validar narrativa e imagens com um pequeno conjunto de peças representativas aprovado pelo responsável editorial.
20. Registrar baseline de latência e consumo com volume/ambiente definidos; consultas/edições locais não aguardam geração ou publicação. Comparar antes/depois com o mesmo conjunto, sem prometer latência externa ou qualidade por volume de saídas.

### Homologação real e pronto

- Antes de habilitar produção: comprovar capacidades da conta/aplicativo, política de dados, entrega HTTPS restrita dos derivados e comportamento de revogação. Valores e formatos não verificados ficam bloqueados.
- Homologar imagem e carrossel, envio imediato e agendado, com perfil, revisão, conteúdo, horário e política de limpeza explicitamente autorizados; gasto de IA tem autorização separada. Conferir publicação real e permalink no perfil.
- Não anunciar conclusão por CI verde, mock, protótipo ou contêiner saudável. Relatar separadamente fluxo local validado, integração real homologada e limitações restantes.

## Out of Scope

- Nova plataforma, nova identidade, login paralelo ou migração destrutiva de Gestão de Anúncios.
- Campanhas, conjuntos, públicos, orçamento, métricas de mídia paga e publicação automática de anúncios dentro de Conteúdo.
- RBAC compartilhado, convites, aprovação entre contas e operação multiagência na V1. Papéis editoriais não ampliam acesso.
- Editor/exportação de vídeo, publicação de Reels/Stories e redes adicionais na primeira entrega. Ingestão de vídeo/áudio é fonte para produção de imagem/carrossel.
- Inbox, mensagens diretas, respostas automáticas a comentários, prospecção, clonagem de voz e coleta automática de CRM privado.
- Geração recorrente/massiva ou publicação sem autorização específica; criação de cron de projeto. Agenda de posts autorizados é funcionalidade do produto, não autorização para criar automações agora.
- Treinamento automático com dados privados, inferência de causalidade, promessa de viralização, nota universal de qualidade ou atribuição de vendas sem evidência.
- Uso de credenciais administrativas ou compartilhadas para pagar geração dos usuários.
- Exclusão remota automática de publicações e garantia de exatamente um efeito remoto quando o provedor não oferecer suporte verificável.

## Further Notes

- Síntese da entrevista autorrespondida e da decisão explícita de separar Conteúdo de Anúncios em 06/09/2026. As recomendações detalham a proposta; não certificam funções existentes.
- Estado local observado: menu e entrada editorial preparados; núcleo de marcas/pautas/revisões parcial; adaptador Instagram permite consulta/reconciliação e bloqueia escrita; ambos ainda sem integração editorial ao servidor.
- Esta especificação refina o planejamento anterior: imagem e carrossel completos primeiro; vídeo e colaboração multiusuário ficam para incrementos posteriores. Contratos de isolamento, revisões, consentimento e recuperação permanecem requisitos.
- Publicar esta especificação não autoriza implementação, deploy, geração paga, concessão de acesso ou posts públicos. A etiqueta ready-for-agent indica preparação para trabalho posterior, não autorização de efeitos comerciais.
- Tracker identificado: GitHub Issues do repositório login-superfuncionarios-ai; etiqueta existente ready-for-agent. Trata-se de uma nova especificação de Conteúdo, sem substituir as issues de evolução de Ads.
- A confirmação dos pontos de teste foi solicitada nesta rodada e deve ser registrada antes de publicar a issue. Pendências externas de capacidades Meta são gates explícitos da implementação, não perguntas adicionais de produto.

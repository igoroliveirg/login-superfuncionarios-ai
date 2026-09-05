# Gestão de anúncios: auditoria e proposta de evolução

Data: 05/09/2026. Entrega de pesquisa e análise, sem alteração funcional ou publicação nesta etapa.

## Conclusão

O produto precisa conduzir uma decisão completa: descobrir um problema, explicar a evidência, preparar uma ação, permitir revisão e verificar o resultado. Hoje ele expõe dados e recursos isolados. A quantidade de menus não é uma boa medida de inteligência.

Recorte: gestão de anúncios com IA e creative intelligence. Sales engagement (Apollo e Outreach) entra como referência de fila operacional, responsabilidade e próxima ação. Não é uma proposta de transformar este módulo em ferramenta de prospecção.

## Evidência do nosso produto

Inspeção do Chrome autenticado em `https://login.superfuncionarios.ai/integracoes/meta/`, conta Imersão Super Funcionários. A aba tinha consulta às 07:35; os números exibidos não foram usados como métricas comerciais atuais nesta auditoria.

- Navegação principal: Hoje, Campanhas, Criativos; Configurações como botão separado.
- Hoje exibe investimento, mas o resultado depende de escolher um objetivo em Configurações. Dois cartões mostram traços e a página pede referências antes de produzir recomendações. O início não ensina o usuário a completar esse trabalho.
- Resultados no CRM exibe erro técnico de JSON/HTML. Há botão de tentar novamente, mas nenhuma orientação operacional. Não foi diagnosticada a causa de transporte nesta pesquisa; o erro visível é fato, a causa ainda não.
- O gráfico principal acompanha investimento por dia. Sozinho, não responde se o investimento melhorou o resultado.
- O código já contém recomendações determinísticas, propostas de orçamento, simulação, contexto de marca e geração. Portanto, “não existe nada” seria incorreto. O problema é cobertura limitada, dependências pouco explicadas e descoberta ruim.
- `renderToday` limita a fila a três recomendações; `analyzeCampaigns` depende de objetivo, referência e amostra. A simulação está dentro de Configurações e explicitamente não agenda ações.
- A geração por chave própria foi publicada no release anterior. Ela resolve credenciais/cobrança, não produz automaticamente análise estratégica de campanhas.

Referências locais: `public/index.html`, `public/app.js:renderToday`, `workspace.mjs:analyzeCampaigns`, `commercial-analysis.mjs`, `BYOK.md`. Esta leitura não alterou as fontes.

## O que copiar das referências — comportamento, não aparência

Levantamento documental completo em [COMPETITOR-UI-RESEARCH.md](COMPETITOR-UI-RESEARCH.md). Não é ranking de participação de mercado.

| Referência | Padrão útil | Aplicação no nosso produto |
|---|---|---|
| Madgicx | Lista de recomendações com evidência e revisão | Hoje começa pelas decisões pendentes, com motivo e ação concreta |
| Motion | Comparação de grupos e criativo ao lado do resultado | Descobrir quais formatos/ângulos merecem nova versão |
| Bïrch | Regras com escopo, condições, preview e frequência | Mostrar impacto antes de ativar; logs depois |
| AdCreative.ai | Marca e briefing reutilizáveis | Gerar a partir da oferta e dos materiais autorizados |
| Smartly | Produção, revisão e resultado conectados | Manter versões e aprovações ligadas ao anúncio publicado |
| Outreach/Apollo | Próxima ação, responsável e contexto | Dar destino às recomendações e acompanhar conclusão |

Fontes oficiais: [Madgicx](https://academy.madgicx.com/lessons/how-to-use-ai-marketer), [Motion](https://help.motionapp.com/en/articles/7090459-building-your-first-report-in-motion), [Bïrch](https://help.bir.ch/en/articles/1526011-creating-automated-rules), [AdCreative.ai](https://help.adcreative.ai/en/articles/8120531-what-is-an-ad-package-and-how-to-use-it), [Smartly](https://www.smartly.io/creative-suite), [Outreach](https://support.outreach.io/support/solutions/articles/159000425783-how-to-manage-outreach-tasks), [Apollo](https://knowledge.apollo.io/hc/en-us/articles/30893173191309-Configure-the-AI-Context-Center-to-Optimize-Apollo-AI).

## Interface proposta

Quatro destinos principais: **Hoje · Campanhas · Criativos · Resultados**. Marca, fontes de dados, chave própria e permissões ficam em Configurações. Automações ficam acessíveis na fila e na campanha; uma área exclusiva só se o volume justificar.

### Hoje: uma reunião de cinco minutos com o gestor

1. Objetivo do negócio e período no topo; configuração inicial guiada quando faltar contexto. Objetivos da Meta podem ser sugeridos, mas não confundidos com objetivo comercial.
2. Resumo de resultado com comparação ao período anterior equivalente; separar fontes e janelas de atribuição.
3. Até três prioridades destacadas e acesso à fila completa. Estados: pendente, em revisão, executada, acompanhando resultado, descartada ou bloqueada.
4. Cada prioridade mostra: o que mudou, dados, amostra, hipótese, limitações e próximo passo.
5. Um painel lateral mantém o contexto ao revisar. Mostra alteração exata antes/depois e permissões, sem navegar entre vários formulários.

Exemplo fictício de cartão, não recomendação para uma campanha real: “A campanha X gerou 18 qualificados com R$ 1.800: R$ 100 por qualificado. Sua referência é R$ 70. Dois anúncios concentram o custo. Compare os dois antes de mudar o orçamento.” Botão: “Ver os dois anúncios”. Não inventar economia prevista ou certeza causal.

### Campanhas: investigar sem perder o contexto

- Visualizações salvas: ativas, em teste, custo acima da referência, aguardando dados.
- Busca digitada, filtros combináveis, colunas úteis e comparação de períodos.
- Ao selecionar uma campanha: painel lateral com objetivo, tendência, criativos e funil comercial.
- Indicadores de situação sempre explicáveis; nada de nota opaca de IA.
- Histórico de mudanças ao lado do gráfico; mudanças anteriores são contexto, não prova de causa.

### Criativos: laboratório ligado ao resultado

- Galeria com previews grandes e três métricas relevantes, não uma lista de arquivos.
- Mesma peça usada em vários anúncios pode ser agrupada sem perder o detalhamento por público/posicionamento.
- Comparação por formato, ângulo, promessa, abertura e oferta. Tags sugeridas pela IA são revisáveis.
- Fluxo: evidência → hipótese de teste → conceitos → escolha → geração → edição → aprovação → publicação → medição.
- “Criar variação” reaproveita a marca e o conceito. O usuário não precisa redigitar o briefing.
- Objetivos e dados de retenção precisam existir antes de declarar criativo vencedor, fadiga ou qualidade de hook. Imagem estática não recebe métrica de retenção de vídeo.
- Amostra insuficiente aparece como “Ainda em teste”, não como fracasso.

### Resultados: marketing até venda

- Investimento, leads, qualificados, reuniões realizadas e vendas com definições e fontes clicáveis.
- Conversão entre etapas com denominador explícito; análise por coorte para não dividir vendas antigas por leads recém-chegados.
- CPL qualificado, custo por reunião realizada e CAC, quando os dados permitirem.
- ROAS Meta, receita atribuída e receita geral claramente separados. ROAS geral pode ser uma visão própria, conforme preferência do usuário, sem fingir atribuição por campanha.
- Calendário comercial e maturação antes de atribuir ausência de reuniões ao marketing. Final de semana não vira alerta automático de falta de agendamento.

## O motor de inteligência necessário

1. **Dados confiáveis:** snapshots por conta, atualização incremental, origem e horário. Erro não vira zero.
2. **Detecção determinística:** custo, tendência, distribuição do orçamento, amostra e limites. Não gastar tokens para calcular somas.
3. **Interpretação contextual:** IA explica os achados com os dados, oferta, público e histórico. Cada afirmação deve apontar evidência; hipótese deve ser rotulada.
4. **Ação controlada:** rascunho, revisão, escopo, teto, idempotência, confirmação e resultado real da API.
5. **Acompanhamento:** registrar hipótese, mudança, resultado observado e próximas perguntas. Aprender com decisões registradas sem alegar causalidade a partir de antes/depois isolado.

Análise com IA usa a chave própria do usuário. Auditorias automáticas devem ser opt-in, com frequência, quota e consumo claros. Sem chave, continuam disponíveis relatórios e regras determinísticas; o sistema explica o limite sem recorrer à chave do administrador. Não executar LLM a cada renderização da página.

## Ordem de entrega e critérios de pronto

| Prioridade | Entrega | Prova necessária |
|---|---|---|
| P0 | Recuperar dados do CRM e estado inicial guiado | Consulta real, erro compreensível, dados ausentes separados de zero, objetivos preservados |
| P1 | Hoje com fila acionável e revisão lateral | Usuário chega à evidência e à proposta em até dois passos; descarte/conclusão persistem |
| P1 | Galeria analítica | Preview e métricas ligados aos anúncios reais; filtros e agrupamento verificáveis |
| P2 | Contexto/briefing e variações | Marca reaproveitada, edição sem recomeçar, chave própria e custo visíveis |
| P2 | Testes e acompanhamento | Hipótese, versão e resultado rastreáveis; insuficiência de amostra explícita |
| P3 | Automação recorrente | Simulação, limites, agenda, consentimento e logs reais; pausa de emergência |

A identidade Stardust deve permanecer consistente com a plataforma principal: logo, tipografia, espaçamento, cores semânticas, posição do tema e estados claro/escuro. A identidade do anunciante pertence às peças, não muda o shell do aplicativo.

Não fazer agora: multiplicar dashboards vazios, adicionar chat genérico como solução central, prometer melhoria financeira, chamar simulação de automação ativa ou liberar alterações de orçamento sem revisão.

## Instalação e limites da análise de vídeo

Instalados `watch` em `/Users/igor/.codex/skills/watch` e motor `watch-skill` 1.2.0 via uv isolado. A skill será descoberta automaticamente no próximo turno. A análise atual usou o CLI. Comparada também a alternativa [TomGranot/watch-video](https://github.com/TomGranot/watch-video), mais focada em arquivos/legendas/contact sheets e sem transcrição de fala. O [Watch Skill](https://github.com/oxbshw/watch-skill) foi escolhido pelo índice e reutilização; não foi demonstrado superior em benchmark.

Doctor passou com recursos opcionais ausentes, atualizou yt-dlp e não encontrou chaves de IA em nuvem. OCR e Whisper não foram usados; texto falado veio de legendas quando disponíveis. Houve lock do SQLite ao indexar em paralelo: análise recuperada com cache e `--no-index`. Um clipe Motion foi indexado. Portanto, não declarar que todo o acervo ficou pesquisável. Nenhum cookie, chave pessoal ou vídeo privado foi usado; nenhuma geração paga foi feita.

O exame visual foi por quadros amostrados e segmentos, não reprodução integral de todos os vídeos. Demonstrações antigas sustentam padrões de interação, não comprovam a interface atual de cada produto. Evidência detalhada de quadros e timestamps acompanha esta nota em `VIDEO-UI-EVIDENCE.md`.

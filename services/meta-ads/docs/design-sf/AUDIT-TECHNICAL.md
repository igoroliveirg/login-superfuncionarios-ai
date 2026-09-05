# Auditoria técnica independente — Freeze 1

Data: 2026-09-05. Decisão: **REPROVADO**, por requisitos obrigatórios localizados ainda abertos. Não é avaliação de produção nem certificação WCAG.

## Versão e método

Auditor técnico isolado do implementador e do parecer visual. Skill `design-sf`, referências `CONTRATO-DESIGN.md` e `LEIA-ME.md`, brief do projeto e manual oficial lidos. Manual renderizado e DOM inspecionado no CUA em `http://127.0.0.1:4190/manual-stardust.html`. SHA-256 oficial confirmado: `4fcdddd43570e672e5541a2f80327838567b286ed2c65d68a9f521134fc95edc`.

Todos os 15 arquivos de `FREEZE-1.sha256` conferidos duas vezes, sem divergência. A auditoria não editou código. Ambiente: navegador interno do Codex, macOS, DPR 2. Preview sintético em `http://127.0.0.1:4191/integracoes/meta/`; medições de desktop em 1280 × 720 e mobile em 320 × 800. A API CUA superficial recusou screenshots por visibilidade em subagente; a superfície documentada `browser.tabs`/`playwright`/`screenshot` funcionou. Medidas abaixo vêm do DOM renderizado e interações reais no preview. Não houve geração, upload, OAuth, publicação, execução ou alteração na Meta.

## Achados abertos

### SF-T01 — P1 — Páginas legais internas sem seletor de tema e marca oficial

- Regra: decisões obrigatórias do brief sobre temas e variantes oficiais; SF-BRAND-01 e cobertura de rotas do fluxo.
- Local: `public/privacy.html:4`, `public/deletion.html:4`; rotas `/integracoes/meta/privacidade/` e `/integracoes/meta/exclusao/`.
- Reprodução: abrir qualquer uma das rotas diretamente. DOM contém `<header><a class="brand">SuperFuncionários</a></header>`, nenhum `[data-theme-toggle]` e nenhuma `.brand img`.
- Observado: a preferência de tema é aplicada pelo script, mas a seleção acessível não está disponível nessas páginas e os assets oficiais estão ausentes. As duas páginas Bússola usam o cabeçalho completo em código; a aplicação ficou inconsistente entre páginas legais.
- Impacto: o usuário que chega diretamente à página não consegue selecionar o outro tema; parte do escopo não recebeu a implementação prevista.
- Correção mínima: reutilizar o cabeçalho legal com logos oficiais e seletor, mais classes/estilos legais previstos, preservando o conteúdo.
- Reteste: abrir as duas rotas diretamente, alternar claro/escuro por teclado, conferir nome/estado, logos, contraste e 320 px.

### SF-T02 — P1 — Nome acessível do tema não contém o rótulo visível no escuro

- Regra: SF-A11Y-02/SF-A11Y-06; objetivo WCAG 2.2 AA declarado no manual, em especial coerência de rótulo visível/nome (2.5.3).
- Local: `public/theme.js:16` e `public/theme.js:19`; todos os seletores que usam esse script.
- Reprodução: alternar para escuro. Evidência DOM: `{theme:'dark', name:'Tema claro', pressed:'false', text:'Tema escuro'}`.
- Observado: quem vê “Tema escuro” encontra um controle chamado “Tema claro” na árvore acessível. O estado `aria-pressed=false` é coerente com a intenção de toggle estável, mas não resolve a divergência do texto visível.
- Impacto: dificuldade para acionamento por comando de voz usando o texto da interface; experiência divergente entre visual e tecnologia assistiva.
- Correção mínima: usar rótulo estável e idêntico visual/acessível, com estado separado, ou nome de ação que inclua o texto visível e semântica correspondente. Evitar apenas trocar aria-label mantendo `aria-pressed` com significado ambíguo.
- Reteste: os dois temas, nome contendo texto visível e estado coerente, ativação pelo teclado.

### SF-T03 — P1 — Link de retorno com alvo menor que o mínimo do manual

- Regra: SF-A11Y-03, alvo operacional de 44 × 44 CSS px.
- Local: `public/privacy.html:20`, link isolado “Voltar”.
- Reprodução: rota de privacidade interna em 320 × 800. Medida `getBoundingClientRect()`: 43,80 × 19,50 CSS px.
- Impacto: alvo de navegação menor que o mínimo obrigatório, especialmente em toque.
- Correção mínima: aplicar classe de ação/link com caixa mínima 44 × 44. Links em frases legais precisam de avaliação contextual; este achado se restringe ao retorno isolado.
- Reteste: medir a caixa interativa de “Voltar” nos dois temas/320 px, conferir foco e retorno correto.

## Cobertura comprovada

| Área | Evidência e resultado |
|---|---|
| Tokens | Primitivos de página/painel/tinta/ouro/ciano e stacks do manual presentes em `stardust.css`; aliases de estados claros definidos. Inspeção CSS, sem mudar manual. |
| Tipografia | Computados: título 40 px no desktop, stack editorial oficial; corpo 16 px, stack sans oficial e `tabular-nums`. Fonte efetiva do sistema não identificada: nome do stack não prova qual fonte renderizou. |
| Contraste | Medição DOM de textos com fundo opaco em Hoje, claro e escuro: nenhum par medido abaixo de 4,5:1. Menor claro 4,65:1 (“Meta conectada”, ciano sobre painel); menor escuro 8,63:1 nos cabeçalhos. Gradientes excluídos desse scanner; extremos oficiais dos botões calculados separadamente. Sem alegação de contraste global de todos os estados. |
| Temas | Alternância real claro/escuro no dashboard; estado e metatag previstos no script. Persistência e falha de localStorage inspecionadas no código, não injetadas em runtime. |
| Controles/labels | Dashboard, configurações expandidas, Criativos, editor de proposta, mídia e revisão: campos visíveis examinados têm labels associados; botões/summary medidos >=44 px. Checkboxes têm glifo 20 × 20 e labels de calendário 80 × 44; consentimentos têm labels >=44 px. |
| Diálogo | “Revisar ajuste” abriu diálogo com nome da campanha via `aria-labelledby`, foco inicial em Fechar. Shift+Tab permaneceu no diálogo; Escape fechou e devolveu foco a “Revisar ajuste”. Foco computado: ciano sólido 3 px, offset 3 px. Não equivale a varrer todo ciclo de foco de todas as variantes. |
| Reflow | 320 px em Configurações expandidas, Criativos, editor expandido, publicação e tabela Campanhas/Conjuntos/Anúncios: documento com `scrollWidth=320`, sem overflow externo nos painéis examinados. Tabela tem contêiner interno 254 px/scrollWidth 890 px, `tabindex=0`, `role=region` e nome “Resultados de anúncios”. Privacidade/exclusão internas também sem overflow externo em 320. |
| Estados | Carregamento inicial de contas, disabled da geração/publicação, status ativo/pausado, dado ausente “—”, propostas existentes, miniatura indisponível e histórico sem publicações observados. Textos distinguem origem Meta/CRM e período. |
| Movimento | Código usa 180 ms para transições e regra `prefers-reduced-motion:reduce` que remove animação/transição. Sem emulação/registro temporal executado. |
| Funcionalidade | Navegação Hoje/Configurações/Criativos/Campanhas/Conjuntos/Anúncios, abertura de proposta e formulários sem submissão. Testes Node (80) foram informados pelo orquestrador; não reexecutados pelo auditor. |

## Limitações e confirmação necessária

Sem cobertura própria de 1440/390, zoom 200%, leitor de tela, fonte efetiva, reduced-motion emulado, falha real de imagem, texto artificialmente longo, erro/vazio completo/slow/disconnected nos fixtures adicionais, navegação integral do simulador ou submissões de formulários. Páginas Bússola examinadas em código; não renderizadas por este auditor. Essas lacunas não são aprovação nem falhas comprovadas. Progresso educacional, emblemas e órbitas não se aplicam ao brief.

A decisão se sustenta nos achados reproduzidos, independentemente dessas lacunas. Após o lote único de correções, confirmar os três achados na versão novamente congelada e declarar separadamente a cobertura ainda não executada. Nenhum parecer visual de outro auditor foi consultado.

## Confirmação única — Freeze 2

Data: 2026-09-05. Os 15 hashes de `FREEZE-2.sha256` foram conferidos antes e depois do reteste: todos OK. Manual e brief permanecem os mesmos. Nenhum código foi editado pelo auditor. O IAB anterior ficou indisponível nesta retomada; o reteste usou nova aba isolada do Chrome por CUA, sem acessar contas externas. Viewports 320 × 800 e 1440 × 1000; override removido ao terminar.

**Os três achados técnicos foram resolvidos e confirmados.** Aprovação do lote de correções no escopo retestado, sem P0/P1 técnico conhecido aberto. A decisão sobre conformidade técnica integral com toda a matriz continua **INCONCLUSIVO** pelas lacunas expressas abaixo; isso não significa nova falha encontrada ou pedido de outro ciclo.

| Achado | Reteste e estado |
|---|---|
| SF-T01 | **Resolvido.** Privacidade e exclusão internas exibem logos oficiais carregados e botão de tema. Abertura direta, claro/escuro e reflow 320 confirmados. Logo visível alterna de arquivo corretamente; no mobile mede 88 × 41,97 px. |
| SF-T02 | **Resolvido.** Nos dois temas, texto e `aria-label` coincidem: “Ativar tema claro” ou “Ativar tema escuro”. `aria-pressed` ausente. Ativação por Enter altera o tema; foco visível medido em 3 px. O fundamento do achado original é o requisito de nome conter o rótulo visível, descrito na [explicação oficial W3C do critério 2.5.3](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html). Não foi executado software de controle por voz. |
| SF-T03 | **Resolvido.** Link “Voltar” agora mede 80,78 × 46 px em 320 px, como ação secundária, acima do mínimo do manual. |

Regressões e cobertura complementar desta confirmação:

- Métricas em Hoje/mobile 320: valor monetário a 21 px e `white-space:nowrap`; documento `scrollWidth=320`. Valores examinados não excedem a caixa. Campanhas/desktop 1440: caixas de valores de aproximadamente 361 px, tamanho 32 px, documento sem overflow externo. Esta é verificação técnica da mudança de grid, sem substituir o parecer visual independente.
- Fixture 4192, Campanhas: falha explícita em região de status, instrução de atualizar, exportação desabilitada e “Dados não carregados”. Documento sem overflow externo em 320. Pares reais do erro: escuro `#ffb4b8` sobre `#321b24`; claro `#922e37` sobre `#fce8e9`; ambos acima de 4,5:1 no cálculo dos valores computados.
- Fixture 4193, Campanhas: “Sem atividade”, “0 de 0 registros”, “Nenhum resultado para estes filtros” e exportação desabilitada. Reflow 320 confirmado. O texto distingue ausência de atividade de erro de integração.
- 81/81 testes foram reportados pelo orquestrador; o auditor não os reexecutou. A revisão continuou sem submissões, publicação, geração de mídia ou efeito real.

Continuam não verificados por este auditor: zoom 200%, leitor de tela, fonte efetiva, emulação de movimento reduzido e duração temporal, conteúdo artificialmente longo, fixtures slow/disconnected completos e matriz de todos os estados/rotas/temas. Nenhuma ausência foi convertida em conformidade. Para a decisão editorial, utilizar as evidências complementares de outros responsáveis com autoria explícita; não chamar este parecer de certificação WCAG ou prova de produção. O ciclo técnico de inspeção, correção e confirmação está encerrado.

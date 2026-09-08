# Auditoria visual independente — Stardust / módulo Meta Ads

Data: 2026-09-05. Auditor: identidade e acabamento (`meta_publication_docs`). Implementação somente leitura. **Resultado final: SF-V001 RESOLVIDO em FREEZE-2; aprovação integral INCONCLUSIVA pelas lacunas de cobertura explicitadas.** A correção visual delimitada foi confirmada, sem defeito visual aberto nesta amostra. A avaliação inicial de FREEZE-1 e suas evidências são preservadas abaixo; o reteste final encerra este documento.

## Versão, fonte e independência

- Implementação: `FREEZE-1.sha256`; os 15 arquivos passaram na conferência SHA-256 antes e depois da inspeção. Nenhum arquivo da implementação foi editado.
- Manual: SHA-256 `4fcdddd43570e672e5541a2f80327838567b286ed2c65d68a9f521134fc95edc`. Foram lidos skill, contrato, LEIA-ME, prompts e brief; referências renderizadas `evidence/manual-light-1440.png` e `evidence/manual-dark-1440.png` foram inspecionadas. A referência clara fornecida tem a área principal visualmente esmaecida; tokens escritos e referência escura foram usados para não transformar essa captura em uma regra de contraste.
- Alvo renderizado: `http://127.0.0.1:4191/integracoes/meta/`, fixture sintética. Chrome no macOS, CUA, abas próprias. Viewports 1440×1000, 390×844 e 320×844; DPR observado 1. Dimensões dos PNGs confirmadas; capturas full-page têm altura maior que o viewport.
- Sem acesso à defesa estética do implementador ou ao parecer técnico. Coordenação com o outro auditor limitou-se ao uso do browser/viewport. Não houve chamada Meta, OAuth, consumo de IA, geração, salvamento de formulário, exclusão ou deploy.
- Estilo computado de H1: 40px e stack `Iowan Old Style, Baskerville, Palatino Linotype, Palatino, Georgia, serif`. Métricas: stack `SF Pro Text, Inter, Avenir Next, Segoe UI, system-ui, sans-serif`. A família efetivamente usada pelo rasterizador não foi identificada; não confundir stack declarado com fonte efetiva comprovada.

## Pontos fortes

1. **Identidade reconhecível sem depender apenas do logo.** Fundo mineral escuro ou marfim claro, títulos serif editoriais, dados em sans e dourado nos pontos de ação compõem uma aplicação coerente de Stardust. Não há órbitas/progresso decorativo indevido no contexto operacional.
2. **Marca e ação têm papéis separados.** As variantes clara e escura do SF aparecem legíveis, sem distorção visual, com respiro. No mobile, marca, navegação e controles se reorganizam sem sobreposição nas capturas observadas. O dourado dá direção a “Revisar ajuste” e “Salvar configurações”.
3. **Estados preservam informação textual.** “Ativo”, “Pausado”, “Amostra insuficiente”, “Miniatura não disponibilizada” e botão de geração desabilitado aparecem com texto; ausência de imagem não é disfarçada como thumbnail real. As páginas legais mantêm serif/sans e largura de leitura adequada na amostra.

## Achado

### SF-V001 — investimento fragmentado em duas linhas

| Campo | Evidência |
|---|---|
| Auditor / versão | identidade / FREEZE-1 |
| Regras | SF-ID-01, SF-ID-03 e SF-TYPE-01; clareza da informação e qualidade de composição do brief |
| Origem / prioridade / status | manual e brief / **P1** na rodada inicial / **resolvido em FREEZE-2**, conforme reteste final |
| Local | Campanhas → Resumo do período → Investimento (`#summary`, primeiro `dd`) |
| Cenário | Conta sintética em BRL, últimos 7 dias; valor `R$ 1.580,20`; claro e escuro; desktop 1440×1000 e limite mobile 320×844 |
| Esperado | Valor monetário percebido como uma unidade; se o espaço não comporta o dado, reorganizar as colunas ou a métrica sem separar dígitos/centavos. |
| Observado | Em 1440px, o último `0` desce sozinho; em 320px, `,20` desce para outra linha. O mesmo valor aparece íntegro em Hoje 390px. A área de resumo desktop tem 1132px disponíveis, mas a célula do investimento mede apenas 168,66px. |
| Medição DOM | Desktop `dd`: 168,66×76,80px; vizinhos 168,66×38,40px. Mobile `dd`: 136×76,80px, fonte 32px; o vizinho Cliques tem 136×38,40px. |
| Evidência | [Desktop escuro](evidence/visual-campaigns-dark-1440.png): caixa x276–445, y348–425. [Mobile escuro](evidence/visual-campaigns-dark-320.png): x16–152, y703–780 aproximadamente. [Mobile claro full-page](evidence/visual-campaigns-light-320.png). Claro desktop também foi inspecionado em captura inline durante a rodada. |
| Impacto | Um dos indicadores principais exige reconstrução visual; a casa decimal isolada parece conteúdo separado. A quebra também desestabiliza o alinhamento dos indicadores. |
| Correção mínima | Ajustar a distribuição das métricas visíveis ao espaço disponível e impedir quebra interna do número. Em largura estreita, empilhar rótulo/valor ou usar layout que comporte a moeda; não truncar nem ocultar centavos. |
| Reteste | Mesma fixture em Campanhas, Conjuntos e Anúncios, claro/escuro, 1440/390/320; confirmar valor inteiro, ausência de overflow e alinhamento. Conferir também Hoje após a mudança compartilhada. |

Não foram elevados a defeitos preferências pessoais de densidade, ausência de efeitos ou layout diferente da página do manual.

## Rubrica visual

Escala 0–4 e pesos conforme LEIA-ME. A pontuação é editorial e provisória para a amostra observada; não é certificação.

| Dimensão | Peso | Nota | Justificativa |
|---|---:|---:|---|
| Fidelidade à identidade | 25 | 4 | Papéis de cor e tipografia, marca e profundidade muito coerentes na amostra claro/escuro. |
| Hierarquia e clareza | 25 | 3 | Tarefa, contexto e ação distinguíveis; a quebra do indicador prejudica a leitura de Campanhas. |
| Tipografia e composição | 20 | 2 | Serif/sans corretas visualmente, mas valor monetário fragmentado em duas larguras relevantes. |
| Imagens e iconografia | 15 | 3 | Logo e ícones funcionais íntegros; fixtures sem miniaturas reais limitam avaliação de recortes. |
| Estados e movimento | 15 | 3 | Estados textuais e disabled observados; temporização, reduced-motion e estados de falha completos não verificados. |

Resultado: **76,25/100**, calculado por `Σ(peso × nota / 4)`. Todas as dimensões permanecem no cálculo. Faltas de cobertura não foram marcadas como N/A para aumentar a nota. Meta do fluxo: 90/100, nenhuma dimensão abaixo de 3 e gates atendidos; não atingida nesta versão.

## Cobertura real

A rodada foi delimitada pelo orquestrador a superfícies/temas representativos e legais; não foram repetidas combinações apenas para preencher a matriz.

| Superfície / estado | Claro | Escuro | Viewport / evidência | Limite |
|---|---|---|---|---|
| Hoje / dados, recomendações e logo | Observado | Observado | 1440×1000 e 390×844; `visual-today-{light,dark}-{1440,390}.png` | Captura full-page não significa interação completa em todas as linhas do CRM. |
| Campanhas / tabela e resumo | Observado | Observado | 1440×1000 e 320×844; `visual-campaigns-*.png` | Conjuntos/Anúncios não navegados nesta rodada. |
| Detalhes de campanha | Não verificado | Observado | 1440×1000, `visual-detail-dark-1440.png` | Formulário e CTA observados, sem salvar proposta ou abrir Meta. |
| Criativos / formulário vazio e disabled | Observado | Observado | 1440×1000, `visual-creatives-{light,dark}-1440.png` | Sem gerar texto/imagem nem executar fluxo de publicação. |
| Criativos / miniatura ausente | Texto/estrutura observados | Texto/estrutura observados | DOM e trecho renderizado | Recortes com mídia real e versão final aprovada não verificados. |
| Configurações / formulário | Observado | Não verificado | 1440×1000, `visual-settings-light-1440.png` | Conexão, contexto expandido e simulador não exercitados. |
| Privacidade da conexão | Observado | Não verificado | 320×844 e visão desktop inicial; `visual-privacy-light-320.png` | Auditoria de conteúdo jurídico fora deste parecer. |
| Exclusão da conexão / página informativa | Observado | Observado | 320×844, `visual-deletion-{light,dark}-320.png` | Somente leitura; não executada remoção. |
| Foco visível | Observado em controles clicados | Observado em controles clicados | Bordas de tema/nav/fechar em capturas | Percurso completo por teclado, leitor de tela e foco modal não testados por este auditor. |
| Carregamento | Texto transitório CRM observado | Texto transitório CRM observado | Snapshot inicial | Sem avaliação temporal reproduzível. |
| Erro, vazio total e sucesso de operação | Não verificados | Não verificados | — | Não provocados por mutação/falha de rede. |

Limitações adicionais: não houve medição de contraste, zoom 200%, emulação de reduced-motion, verificação 600/601 ou 900/901, teste de fontes ausentes, ou textos artificialmente longos. As páginas legais do aplicativo Bússola, distintas das páginas da conexão, não foram renderizadas nesta rodada. Essas verificações não estão aprovadas por este parecer. Emblemas e progresso educacional são N/A por ausência no escopo, conforme brief.

## Gate e encaminhamento

**REPROVADO na versão FREEZE-1:** SF-V001 precisa de correção. Sem exceção humana registrada. O parecer não declara defeito nas áreas não testadas, nem as considera aprovadas. Após o único lote de correção autorizado, a confirmação visual deve se concentrar na integridade dos números e coerência dos layouts afetados; não iniciar novo ciclo de redesign. Nenhuma publicação é autorizada por este relatório.

## Confirmação única — FREEZE-2

Executada em 2026-09-05, aproximadamente 07:12–07:14 no relógio exibido pela fixture. Foi aberta uma aba própria nova do mesmo preview, carregando a versão atual. `FREEZE-2.sha256` conferido antes/depois, 15 arquivos íntegros. Não foram lidos pareceres técnicos novos; a informação do orquestrador sobre 81 testes não é apresentada como teste executado por este auditor.

**SF-V001 resolvido.** O valor `R$ 1.580,20` permanece inteiro; centavos não são removidos, truncados ou deslocados para outra linha. Os dados se distribuem em três colunas no desktop e em uma coluna no relatório mobile. O resumo de Hoje preserva o alinhamento entre rótulo e valor nas larguras observadas.

| Matriz de reteste | Claro | Escuro | Evidência observada |
|---|---|---|---|
| Campanhas, Conjuntos e Anúncios — 1440×1000 | Confirmado | Confirmado | Os três níveis foram acionados e medidos nos dois temas; investimento com caixa de 361,33×38,40px e `white-space: nowrap`, sem a antiga segunda linha. Inspeção renderizada representativa e capturas de resumo. |
| Campanhas, Conjuntos e Anúncios — 320×844 | Confirmado | Confirmado | Os três níveis acionados/medidos: investimento com 288×25,20px, fonte 21px, `nowrap`; sem overflow ou separação dos centavos na amostra. Capturas representativas de Campanhas e full-page dos níveis escuros. |
| Hoje — 1440×1000 | Confirmado | Confirmado | Valores íntegros e hierarquia preservada, capturas `final-today-{light,dark}-1440.png`. |
| Hoje — 320×844 | Confirmado | Confirmado | Investimento e custo/resultado íntegros, sem sobreposição com os rótulos, capturas `final-today-{light,dark}-320.png`. |

Combinações repetitivas foram agrupadas porque usam o mesmo resumo; os botões de cada nível foram realmente acionados. A fixture mantém o mesmo investimento do resumo nos três níveis, portanto o reteste demonstra composição e não valida a semântica contábil do indicador. Alguns recortes imediatos durante a troca mostraram o intervalo de carregamento vazio; a conclusão usa os dados carregados, medições e capturas representativas subsequentes. Não se usou screenshot vazio como aprovação.

Evidências finais principais:

- [Hoje claro desktop](evidence/final-today-light-1440.png) e [Hoje escuro desktop](evidence/final-today-dark-1440.png).
- [Campanhas claro 320](evidence/final-campaigns-light-320.png) e [Campanhas escuro 320](evidence/final-campaigns-dark-320.png).
- [Campanhas claro desktop](evidence/final-campaigns-light-1440.png), [Hoje claro 320](evidence/final-today-light-320.png) e [Hoje escuro 320](evidence/final-today-dark-320.png).

Rubrica final da amostra, sem excluir dimensões com cobertura incompleta:

| Dimensão | Peso | Nota final | Justificativa do reteste |
|---|---:|---:|---|
| Fidelidade à identidade | 25 | 4 | Mantida a coerência observada em FREEZE-1; logo, superfícies, serif/sans e papéis do dourado preservados. |
| Hierarquia e clareza | 25 | 4 | A fragmentação que prejudicava a leitura do indicador foi removida; rótulos, valores e próxima ação continuam distintos em desktop/mobile. |
| Tipografia e composição | 20 | 4 | Na amostra corrigida, moeda íntegra, colunas bem distribuídas e ajuste a 21px/uma coluna a 320px resolvem o defeito sem sacrificar o dado. |
| Imagens e iconografia | 15 | 3 | Mantida a nota e o limite inicial: logo/ícones observados; recortes de imagens reais não verificados. |
| Estados e movimento | 15 | 3 | Mantida a nota e o limite inicial: estados observados coerentes; cobertura temporal e de erros permanece parcial. |

**92,50/100 na amostra visual avaliada.** A melhora resulta da correção comprovada, sem uma nova rodada estética. Atingir a pontuação editorial não supre cobertura ausente.

**Decisão final: INCONCLUSIVO para aprovação integral do módulo; correção SF-V001 confirmada e encerrada.** Não há P0/P1 visual conhecido aberto nesta amostra, nem nova correção visual solicitada. As lacunas da matriz inicial permanecem explícitas e não recebem aprovação automática. O reteste foi delimitado a métricas e Hoje; header legal, alvos de links, contraste, teclado e outros ajustes técnicos não foram reauditados por este auditor visual. A consolidação técnica e de cobertura cabe ao editor. O ciclo inicial → lote único → confirmação foi encerrado; não publicar nem iniciar outra rodada estética com base neste parecer.

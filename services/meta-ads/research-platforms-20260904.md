# Referências de interface para gestão Meta Ads

Pesquisa: 04/09/2026. Escopo: padrões de produto de quatro plataformas, usando somente fontes oficiais públicas. Nenhuma conta foi acessada, criada ou conectada; nenhuma campanha foi alterada. A pesquisa usa a skill `research`, executada como subtarefa delegada.

## Qualidade da evidência

- **Visual confirmado:** screenshot de produto ou demonstração oficial inspecionada no navegador nesta pesquisa. Isso não comprova funcionamento no aplicativo autenticado nem que a captura representa a versão mais recente.
- **Documentado:** comportamento descrito na documentação oficial consultada hoje, sem execução autenticada.
- **Marketing:** ilustração, texto ou descrição de imagem na página comercial; não é validação operacional.

## Matriz de referências

| Produto | Tela e fonte oficial | Estrutura observada/documentada | Aplicação no nosso produto |
|---|---|---|---|
| Madgicx | [AI Marketer — tutorial com capturas](https://academy.madgicx.com/lessons/how-to-use-ai-marketer) | **Visual confirmado:** recomendação expandida com título no topo e três colunas: justificativa à esquerda; tabela de públicos com seleção e KPI no centro; parâmetros do conjunto à direita. Rodapé com edição das configurações e CTA. **Documentado:** filas de recomendações concluídas/descartadas; reabrir descartadas; KPI principal e alvo editáveis. | Cada recomendação precisa mostrar evidência, objetos afetados e proposta concreta antes da execução. A lista deve ter estados e permitir recusa com motivo. |
| Bïrch, anteriormente Revealbot | [Criar regras — documentação com capturas](https://help.bir.ch/en/articles/1526011-creating-automated-rules) | **Visual confirmado:** tarefa com ação, frequência, botão para conferir anúncios correspondentes; linhas de condição com métrica, período, operador e valor; trilhos coloridos indicando grupos AND/OR; adicionar condição/grupo/tarefa e preview. **Documentado:** conta e nível da regra, filtros, agenda, fuso, atribuição. | Editor de automações organizado por escopo → condição → ação → limites → agenda. Exibir quantos objetos seriam afetados antes de ativar. |
| AdCreative.ai | [Creative Insights — demonstração comercial](https://www.adcreative.ai/creative-insights) | **Visual confirmado de marketing:** seletor ilustrado de marca, plataforma e período ligado ao painel de análise; preview dos criativos. **Marketing/documentado na página:** cards relacionam fadiga, motivo, recomendação e oportunidade; score comparativo e compartilhamento. Não foi observada a navegação autenticada do produto. | Biblioteca de criativos deve ligar cada thumbnail aos seus resultados e sinais de desgaste. Distinguir diagnóstico observado, hipótese e projeção; não adotar score opaco como KPI principal. |
| Smartly | [Performance Teams](https://www.smartly.io/solutions/performance-teams), [catálogo oficial](https://www.smartly.io/all-features) | **Marketing, sem inspeção visual ampliada:** descrição acessível de imagem apresenta tabela de regras com toggle, status da execução, tipo de ação e nível (campanha/conjunto). Outra descreve campanhas com indicadores de fadiga. Catálogo separa Creative, Media e Intelligence e declara relatórios integrados à gestão. | Tratar regras como registros operacionais: estado, última execução, alvo, resultado e erro. Criativos precisam de estado legível de desgaste na tabela, sustentado por dados. |

## Padrões mais fortes por superfície

### 1. Gestor de campanhas: tabela como área principal de trabalho

A [documentação do Ads Manager 2.0](https://academy.madgicx.com/lessons/how-to-use-ads-manager-2-0) descreve campanha, conjunto e anúncio em árvore expansível, além de abas por nível. Há período global, busca/filtros, métricas configuráveis, ordenação, seleção múltipla e total agregado. Tendência por ativo, últimas ações e automações ativas aparecem perto das métricas. A seleção permite gestão em lote; visualização do criativo e link para o gerenciador Meta mantêm o contexto.

**Proposta:** cabeçalho com conta, período e atualização; abaixo, abas Campanhas / Conjuntos / Anúncios. Nome fixo à esquerda; objetivo e status explícitos; gasto, resultados, custo por resultado, CTR, CPM, frequência e tendência. Selecionar linhas revela ações em lote. Clicar no nome abre detalhe lateral, preservando filtros. Fonte, definição da conversão e janela de atribuição devem acompanhar os resultados. São decisões de design para o nosso produto, não comportamento testado no fornecedor.

### 2. Criativos: comparação que desemboca em uma decisão

A [documentação de Creative Insights Madgicx](https://academy.madgicx.com/lessons/creative-insights) descreve matriz de receita versus gasto, regiões para escalar e excesso de gasto, thumbnails ligados aos pontos, comparação por formato, tendências e etiquetas de componentes visuais. O gráfico pode ser filtrado por campanha/conjunto/anúncio e as miniaturas ordenadas por KPI. Essa superfície foi lida, mas sua imagem não foi ampliada nesta pesquisa.

**Proposta:** começar por grade/tabela com imagem, formato, gasto, resultado, CPA, frequência e tendência. Usar os mesmos filtros do gestor. Uma seleção abre comparação de criativos com números e textos reais. Exibir “Possível fadiga” junto dos sinais usados; não declarar uma regra universal de 14 dias. A matriz gráfica pode vir depois, se houver volume e métricas comparáveis. Sem receita confiável, usar custo por resultado e volume, explicitando a mudança de semântica.

### 3. Automações: explicar por que agiu ou por que não agiu

Os [logs documentados da Bïrch](https://help.bir.ch/en/articles/3493728-how-to-read-rules-logs) distinguem itens verificados e itens afetados, permitem examinar valores coletados e condições satisfeitas/não satisfeitas. A página [Bïrch AI](https://bir.ch/ai) declara que uma solicitação em linguagem natural pode gerar uma regra rascunhada no workspace com explicação. Essa capacidade não foi executada nem sua precisão testada.

**Proposta:** IA monta rascunho editável; motor determinístico executa uma regra versionada. Log deve incluir horário/fuso, alvo, valores avaliados, condições, ação proposta/executada, antes/depois e resposta da API. “Nenhum item elegível” é resultado válido; falha de sincronização é outro estado. Guardar aprovação, limite financeiro e identidade do executor. UI pronta sem motor real deve dizer “Simulação” e não mostrar sucesso de execução.

## Ordem de implementação recomendada

1. **P0 — contexto e verdade dos dados:** conta, moeda, período, atribuição, horário da última sincronização; carregamento, vazio, erro e dados desatualizados separados. Não transformar ausência de integração em zero.
2. **P0 — tabela operacional:** filtros efetivos, hierarquia de ativos, seleção, detalhe lateral e totais que respeitem o filtro. Toda ação deve exibir seu alcance.
3. **P0 — fila de recomendações:** motivo → evidência → alteração proposta → revisão. Cada card identifica ativo, período e dado que sustenta a decisão. Sem inventar economia potencial.
4. **P1 — criativos ligados a performance:** preview, filtros e comparação; estados de aprendizagem/fadiga só quando sustentados por dados e regra explícita.
5. **P1 — automações e histórico:** construtor legível, prévia dos objetos correspondentes, agenda/fuso, proteção contra repetição e logs detalhados.
6. **P2 — geração e inteligência avançadas:** briefing a partir dos criativos selecionados, etiquetas, matriz e chat que prepara rascunhos. Só expor capacidades disponíveis; mock deve ser identificado.

## Limites e uso das referências

A revisão visual confirmou capturas públicas de Madgicx e Bïrch e uma demonstração comercial de AdCreative.ai. Smartly ficou restrita às descrições acessíveis e conteúdo oficial: a tentativa de abrir uma imagem diretamente no CDN foi bloqueada pela política de segurança do navegador; não houve tentativa de contornar o bloqueio. Portanto, não afirmar que o produto Smartly foi testado visualmente ou que qualquer fluxo autenticado destes fornecedores foi validado.

Referências orientam a arquitetura da informação e os comportamentos. Implementar identidade própria: não copiar logos, assets, textos extensos, ilustrações ou composição proprietária de telas. Acesso público às imagens não concede licença de reutilização. Não usar capturas de terceiros como elementos do aplicativo entregue.

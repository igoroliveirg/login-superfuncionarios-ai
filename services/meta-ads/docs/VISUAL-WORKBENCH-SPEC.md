# Gestão de anúncios — descrição visual e estado da implementação

05/09/2026. Referência de implementação: estado posterior ao commit `9702dff`.

## O que foi realmente observado

Foram inspecionados quadros de demonstrações públicas oficiais, não contas autenticadas nem todas as telas privadas desses produtos. O inventário complementar está em [FEATURE-PARITY-INVENTORY.md](FEATURE-PARITY-INVENTORY.md). Observações visuais e decisões do nosso produto estão separadas abaixo. Não é uma alegação de paridade integral.

| Referência | Composição observada | Padrão aproveitado |
|---|---|---|
| [Madgicx](https://academy.madgicx.com/lessons/how-to-use-ai-marketer), vídeo 00:33 e 01:06 | Fila central, estados de recomendações, parâmetros de revisão à direita e janela de descarte com feedback | Decisões com evidência, revisão separada da execução, descarte e reabertura |
| [Motion](https://help.motionapp.com/en/articles/7090459-building-your-first-report-in-motion), vídeo 02:18, 07:10 e 09:00 | Navegação de relatórios à esquerda; filtros acima; miniaturas próximas das métricas; comparação e detalhe lateral | Galeria analítica, seleção de peças, comparação com métricas alinhadas e filtros salvos |
| [Birch](https://help.bir.ch/en/articles/1526011-creating-automated-rules), vídeo 00:33 e 01:39 | Biblioteca de modelos em painel lateral; construtor com escopo, condição, tarefa e agenda | Modelos por intenção e condição editável. Simulação local é uma decisão nossa; o teste oficial Birch usa notificação e logs |
| [AdCreative.ai](https://help.adcreative.ai/en/articles/8684076-what-is-the-creative-studio-editor-and-how-to-use-it), screenshot público do editor | Ferramentas à esquerda, peça no centro, camadas à direita e exportação acima | Estúdio separado da análise, com contexto, proposta, preview e revisão. Nosso formulário não equivale ao canvas de camadas |

Os sete quadros de vídeo estão em `video-evidence/{madgicx,motion,birch}`; os timestamps estão em [VIDEO-UI-EVIDENCE.md](VIDEO-UI-EVIDENCE.md). A imagem pública do AdCreative foi inspecionada parcialmente; a parte inferior não foi usada como evidência. Funcionalidades somente descritas em documentação não foram tratadas como telas visualmente verificadas.

## Estrutura comum

Sidebar Stardust com seis destinos: Hoje, Campanhas, Criativos, Resultados, Estúdio e Automações. Configurações continuam acessíveis no cabeçalho. Conta e período ficam na barra superior. Logo, tipografia, cores e seletor claro/escuro pertencem à plataforma, sem copiar marcas dos concorrentes.

Cada tela tem uma pergunta operacional e uma ação seguinte. Os totais distinguem Meta de CRM; métricas ausentes aparecem como ausentes. A demonstração local usa dados sintéticos identificados no seletor de conta. Não representa a conta de produção.

## 1. Hoje — Central de decisões

**Layout:** resumo de investimento, resultados Meta e custo no topo. Bloco de fila com três contadores: para revisar, descartadas e ajustes preparados. Abaixo, até três cartões prioritários com campanha, motivo e botão de evidência. A lista completa vem depois, com busca textual e alternância Pendentes / Descartadas / Revisões.

**Cartão da fila:** esquerda identifica a campanha e a recomendação; centro mostra valor observado, referência, amostra e período; direita contém revisão e descarte. O detalhe abre os dados existentes, sem executar a recomendação. Recomendações comerciais precedem as da Meta; duplicatas da mesma entidade são evitadas. A regra é determinística, não uma inferência de IA.

**Descarte:** diálogo com motivo opcional. Persiste criptografado por usuário e conta, com controle de revisão para evitar sobrescrita concorrente. Descartadas permitem reabrir. Mudança dos valores da evidência pode gerar uma nova recomendação. Preparar um ajuste não o marca como executado.

**Estados:** carregando, sem referências, amostra insuficiente, nenhuma pendência, busca vazia, fonte indisponível, conflito de revisão. Se a fonte falha, não inventar contagens nem recomendações.

**Entregue localmente:** fila completa, prioridades, busca, descarte, motivo, reabertura e persistência. Não há aprendizado automático com feedback nem previsão de ganho financeiro.

## 2. Campanhas — Gerenciar campanhas

**Layout:** faixa de visões de trabalho com atalhos salvos e formulário para nomear os filtros atuais. Controles de nível Campanha / Conjunto / Anúncio, busca, status e ordenação precedem a tabela. Resumo e evolução de investimento permanecem neste contexto operacional.

**Tabela:** nome e status à esquerda; métricas numéricas alinhadas à direita. Abrir uma linha mostra o detalhe da mesma entidade. Busca e ordenação não disparam alterações comerciais.

**Visão salva:** persiste nome, busca, nível, status e ordenação. O período continua explícito na barra global e não é congelado pela visão. Salvar com o mesmo nome substitui essa visão. Visões são privadas do usuário/conta, não relatórios compartilhados com uma equipe.

**Estados:** sem campanhas, nenhum resultado para os filtros, falha da Meta, carregamento e falha ao salvar preferências. Tabelas largas têm rolagem interna no celular.

**Entregue localmente:** filtros salvos/reaplicáveis após recarga, tabela, detalhe e navegação por nível. Colunas personalizáveis, gráficos por múltiplas dimensões e compartilhamento de relatórios ainda não foram implementados.

## 3. Criativos — Análise de criativos

**Layout:** cabeçalho com botão Criar anúncio; alternância Galeria / Comparação; ordenação por investimento, custo ou resultados. Busca textual e filtros de objetivo e revisão. Grade de três colunas no desktop, duas em largura intermediária e uma no celular.

**Cartão:** seleção para comparar acima da mídia quadrada; status, nome, diagnóstico por referência, texto e três métricas abaixo. Botão Ver anúncio abre o detalhe. Mídia não fornecida pela Meta tem um estado textual; não é substituída por imagem genérica de banco.

**Comparação:** duas a quatro colunas com a mesma sequência: mídia, nome, objetivo, investimento, resultados, custo, CTR, frequência e análise. A seleção é limpa ao mudar conta ou período. Objetivos diferentes não são ranqueados como se seus custos fossem equivalentes. No celular, a comparação pode rolar horizontalmente dentro da área.

**Próxima ação:** Preparar variação abre o Estúdio com identificação e texto da peça e uma hipótese editável. Não chama IA e não autoriza consumo. O checkbox de consentimento permanece desmarcado.

**Entregue localmente:** galeria, filtros, comparação e transição contextual. Agrupamento por creative ID/objetivo permite abrir cada uso. Tags de formato, oferta, abordagem e abertura têm edição, origem, versão e sugestão de IA textual. Detalhe mostra público configurado do conjunto, marcos de vídeo e entrega por plataforma/posicionamento, com falhas independentes. Público aparece em grade de atributos, grupos detalhados separados e configuração original expansível. A configuração é atual e não comprova demografia alcançada, segmentação histórica ou efeito causal. Dados reais ainda precisam de validação.

## 4. Resultados — Resultados comerciais

**Layout:** quatro cartões para leads da coorte, qualificados, pessoas com reunião e compradores. A porcentagem em cada estágio usa o total da coorte como denominador, informado na própria tela. Abaixo, totais de atividade do período, tabela de atribuição e definições.

**Semântica:** atividade realizada no período não é o mesmo que conversão dos leads capturados no período. Compradores não precisam ter reunião registrada; por isso o visual não promete um funil sequencial estrito. Não confundir compra atribuída pela Meta com pagamento no CRM.

**Estados:** CRM atualizado, configuração necessária, falta de permissão, sessão expirada, resposta inválida e indisponibilidade. Botão de nova consulta funciona sem depender de a Meta ter respondido.

**Entregue localmente:** área própria, cartões de coorte e relatórios já existentes reorganizados. A conexão de produção ao RPC do CRM continua pendente de instalação/visibilidade e permissão verificadas. Os números locais são sintéticos.

## 5. Estúdio — Estúdio de anúncios

**Layout:** trilha visual Contexto → Texto → Imagem → Revisão. Bloco da marca com atalho para revisar contexto. No desktop, briefing e histórico de propostas ocupam colunas; editor e preview usam a largura abaixo. No celular, os blocos empilham.

**Fluxo:** revisar contexto versionado; escolher demonstração, problema, objeção ou conceito próprio em cartões de seleção exclusiva; editar nome, abordagem, abertura e direção visual; preencher hipótese ou receber contexto de uma peça; gerar usando a chave do usuário; editar proposta; solicitar imagem; revisar preview e publicação. Escolher conceito não consome IA. A proposta exibe conceito e origem salvos, mesmo após recarga. Gerações de QA usam provedor sintético, não produção.

**Segurança:** preparação não gera consumo. Chave individual e consentimento continuam obrigatórios para os caminhos de IA. A geração não utiliza a chave pessoal do administrador como fallback. Mudança de conta durante navegação descarta preenchimento atrasado.

**Editor de composição:** ferramentas de formato/enquadramento à esquerda, canvas ao centro e propriedades da camada à direita. Celular empilha as regiões. Imagem inteira ou preenchimento com recorte, posição e zoom; até oito camadas de texto com arraste, setas, ordem, largura e estilo. Três formatos fixos; PNG exportado vira nova versão privada, com receita reeditável e histórico restaurável. Texto embutido na foto não pode ser separado. Sem stock, remoção de fundo, vídeo ou equivalência integral ao Creative Studio do concorrente. Preview não garante áreas seguras de todos os posicionamentos da Meta.

## 6. Automações — Modelos e simulação

**Layout:** biblioteca com três cartões: concentração de verba, custo por lead e repetição de entrega. Selecionar um cartão preenche métrica/operador e foca o limiar. Condição e resultados da simulação ficam abaixo.

**Comportamento:** o usuário define sua referência. CPL pode aproveitar a referência já salva; outros valores não são presumidos. Simular lista campanhas correspondentes ao snapshot atual, sem alterar a Meta. Frequência elevada, isoladamente, não é prova de fadiga.

**Entregue localmente:** modelos, simulação e scheduler durável com monitoramento, orçamento limitado e auditoria recorrente BYOK. Formulário separa escopo, condição, ação, frequência e tetos; rotina nasce suspensa. Ativação tem revisão explícita, edição exige reativação. Histórico mostra ocorrências, confirmação e incerteza. Não há AND/OR composto, notificações externas ou rollback automático. QA é sintética; nenhuma rotina real ativada. Detalhes em COMPLETE-DELIVERY-AUDIT.md.

## Verificação e limites de paridade

Fluxos automatizados verificam os seis destinos, persistência de filtros e decisões, comparação, passagem ao briefing sem consentimento automático, cartões comerciais e simulação. Testes HTTP exercitam isolamento entre usuários/contas, revisão concorrente, exclusão das preferências ao desconectar e separação do limite de leitura/escrita.

Esta entrega torna a navegação e os fluxos visivelmente diferentes da versão de três áreas. É uma implementação parcial dos melhores padrões observados, não uma cópia completa dos produtos. As lacunas acima precisam de implementação e validação próprias; uma tela ou botão não substitui motor de automação, atribuição, análise de vídeo ou editor gráfico.

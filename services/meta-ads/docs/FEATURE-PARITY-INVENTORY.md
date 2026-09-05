# Inventário de capacidades e telas de referência

Verificação documental: 05/09/2026. Fontes oficiais públicas consultadas nesta rodada. Este arquivo é uma especificação de referência, não prova de paridade implementada. Não houve login, cadastro, compra nem operação nas contas dos concorrentes. Nenhuma nova imagem foi inspecionada nesta rodada; os timestamps abaixo apontam para evidências já registradas em [VIDEO-UI-EVIDENCE.md](VIDEO-UI-EVIDENCE.md), que devem ser abertas ao avaliar composição visual.

## 1. Motion — galeria, comparação e relatório

**Documentado:** criação de relatório Top Performing com período, filtros de nome/desempenho e agrupamento por creative ID, anúncio, texto, título ou URL. Tabela tem métricas reordenáveis e presets. Modos: linha, barras e tiles com até seis métricas. Relatório salvo fica disponível à equipe; compartilhamento externo gera snapshot. Detalhe inclui retenção, placement e demografia. Tags incluem formato, público, ângulo e hook; análise do relatório pode gerar recomendações. Fonte: [Building your first report, atualizado em 03/02/2026](https://help.motionapp.com/en/articles/7090459-building-your-first-report-in-motion).

**Referência visual disponível:** [vídeo oficial](https://www.youtube.com/watch?v=119AlIIHirU): 02:18 comparação de grupos, 02:56 troca da métrica, 05:08 definição de grupos, 07:10 miniaturas + desempenho + preview, 09:00 comparação com tags. [Frame 07:10](video-evidence/motion/frame_0007.jpg). Novo walkthrough embutido na documentação: [Top Performing Report Walkthrough](https://www.loom.com/embed/60ddf96f91a0469b97b23b582ee1bde5), localizado, não assistido nesta rodada.

**Aplicação proposta e verificável no módulo:**

| Tela | Controle | Resultado que deve ser observável |
|---|---|---|
| Criativos / galeria | Buscar, período, formato, ordenar por métrica | Conjunto e contagem mudam; filtro vazio oferece limpar filtros |
| Criativos / cartão | Thumbnail, métricas e selecionar | Seleção mantém a galeria e habilita comparação |
| Criativos / detalhe | Abrir peça | Preview e dados da mesma peça; ausências explícitas |
| Criativos / comparar | Escolher duas ou mais peças | Mesmas métricas, período e fonte lado a lado; proporções não são somadas |
| Resultados / relatório | Métricas, filtros, salvar visão | A configuração reaparece; nenhuma falsa afirmação de compartilhamento remoto |

Agrupamento deve somar numeradores/denominadores e recalcular CTR/CPC/CPL; media de razões não equivale à razão agregada. Requisito de implementação, não afirmação sobre algoritmo interno do Motion. Ausência de dados, erro de mídia e amostra insuficiente são estados distintos. Não inferir vencedor causal a partir de maior ROAS observado.

## 2. Madgicx — fila de decisão até revisão

**Documentado:** KPI principal e meta editáveis. Recomendação contém justificativa, dados e detalhes editáveis, configurações e resumo antes de lançar. Descartar pede feedback; descartadas podem ser reabertas. Concluídas permitem avaliação. Algumas ações têm estrutura diferente. Fonte: [How to use AI Marketer](https://academy.madgicx.com/lessons/how-to-use-ai-marketer).

**Referência visual disponível:** [vídeo oficial](https://www.youtube.com/watch?v=5PoQtKRo72k): 00:33 revisão com evidência e parâmetros; 01:06 descarte com feedback; 01:10 fila. [Frame da revisão](video-evidence/madgicx/frame_0001.jpg). A página oficial também contém screenshots identificados como “AI Marketer dashboard”, “AI Marketer recommendation with each component highlighted” e “Editable ad set settings popup”; são pontos precisos para inspeção pública, não telas autenticadas verificadas hoje.

**Aplicação proposta:** Hoje mostra ações ordenadas, KPI/meta, evidência e próximo passo. Abrir uma ação revela antes/depois e parâmetros. Descartar coleta motivo e mantém histórico; reabrir restaura a fila. “Preparada para revisão” é diferente de “Executada”. Uma recomendação local pode ser determinística e deve identificar regra, dados e período; não se chamar IA sem modelo executado. Sem dados suficientes, explicar o requisito faltante. Se execução real não existe, a ação pode preparar um rascunho, mas nunca exibir sucesso de publicação.

## 3. Bïrch — templates, condições e auditoria

**Documentado:** criar do zero ou de templates organizados por ação/categoria; nome/descrição; conta; nível e filtros; tarefa; condições AND/OR e grupos; limite de frequência por entidade; agenda de checagem; preview textual. Frequência da tarefa e agenda são controles distintos. Fonte: [Creating automated rules](https://help.bir.ch/en/articles/1526011-creating-automated-rules).

**Correção importante:** o [tutorial oficial de teste](https://help.bir.ch/en/articles/8858419-can-i-do-a-test-run-of-the-automated-rule) recomenda colocar no ar uma regra com tarefa Notify e consultar logs após a primeira checagem. Isso não comprova simulador offline. [Logs](https://help.bir.ch/en/articles/8858410-my-rule-doesn-t-seem-to-work-where-can-i-see-the-reason) mostram checagens, condições atendidas/não atendidas e valores retornados pela API.

**Referência visual disponível:** [vídeo oficial](https://www.youtube.com/watch?v=D16UlDr2ywE): 00:33 biblioteca de templates; 01:39 escopo estimado, tarefa, condição, preview e agenda; 02:21 orçamento e frequência. [Frame do construtor](video-evidence/birch/frame_0001.jpg).

**Aplicação proposta:** biblioteca com templates de proteção de gasto, alerta de CPL e identificação de criativo a revisar; cada template preenche condições editáveis. “Simular” avalia somente o snapshot disponível e lista correspondências, exclusões e ausência de dados. Mostrar hora/fonte do snapshot e a expressão avaliada. Preview textual acompanha mudanças. Salvar rascunho não ativa scheduler; exibir estado inequívoco. Agendamento e aplicação real exigem mecanismo implementado e limites, não apenas toggle. A simulação local é decisão de produto própria, inspirada pela transparência das regras.

## 4. AdCreative.ai — marca e edição após geração

**Documentado:** criar marca a partir de URL, revisar nome/logo/descrição, fazer upload do logo e extrair cores. Fonte: [How to add a brand, 09/12/2024](https://help.adcreative.ai/en/articles/5713533-how-to-add-a-brand).

**Documentado:** editor acessível após geração; elementos à esquerda e camadas à direita. Texto, formas, imagens próprias/stock; edição de tamanho, opacidade, fonte, cor e posição; salvar e baixar. Fonte: [Creative Studio Editor, 11/12/2024](https://help.adcreative.ai/en/articles/8684076-what-is-the-creative-studio-editor-and-how-to-use-it). Estas são descrições documentais; não foi validada a interface autenticada atual nem identificados timestamps visuais confiáveis nesta rodada.

**Aplicação proposta:** configuração de marca persistente e corrigível; oferta/público/voz conectados ao briefing. Editor da peça começa por campos realmente suportados: título, texto, CTA e imagem; preview muda antes de salvar. “Salvar versão” preserva vínculo à peça original. Só chamar de editor de camadas se camadas realmente forem editáveis; trocar campos num formulário não é paridade com canvas. Identidade do aplicativo e identidade da marca anunciante permanecem distintas.

## Hierarquia de entrega e critérios de aceite

Prioridade abaixo é julgamento de produto, não ranking de mercado:

1. **Criativos:** galeria com previews reais, filtros funcionais, detalhe e comparação. Aceite: mesma peça mantém ID/dados entre galeria, detalhe e comparação; seleção e filtros sobrevivem ao fechar detalhe.
2. **Hoje:** fila com evidência, revisão, descarte e reabertura. Aceite: estados persistem no escopo prometido e nenhum rascunho vira execução fictícia.
3. **Resultados:** vistas por período e configuração salva. Aceite: números reconciliam com a mesma fonte da galeria; receita/CPL sem denominador ficam ausentes, não zero.
4. **Automações:** templates, construtor e simulação explicada. Aceite: alterar limiar muda correspondências de forma determinística; dado desconhecido não passa como zero; salvar não ativa execução.
5. **Marca e edição:** briefing reutilizável e revisão da peça. Aceite: editar preview e salvar reabre a mesma versão; exportar entrega o formato anunciado.

Rotular cada entrega como funcional local, conectada à fonte real, ou dependente de integração. Não declarar paridade integral com produtos que incluem motores de atribuição, análise de vídeo, geração, execução e colaboração ainda não presentes no módulo.

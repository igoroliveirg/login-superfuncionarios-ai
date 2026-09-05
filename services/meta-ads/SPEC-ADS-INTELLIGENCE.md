## Problem Statement

O anunciante conecta sua conta Meta, mas ainda precisa descobrir onde configurar o objetivo, interpretar tabelas e decidir sozinho o que fazer. A interface oferece Hoje, Campanhas e Criativos, porém não conduz uma rotina completa de diagnóstico, revisão, ação e acompanhamento. O usuário descreve a experiência como simples demais e sem inteligência perceptível.

Na auditoria de 05/09/2026, a tela Hoje apresentava métricas dependentes de configuração e o bloco de resultados comerciais exibia um erro técnico de JSON/HTML. A causa desse erro não foi diagnosticada. O código já contém recomendações por regras, propostas de orçamento, simulação, contexto de marca e geração. Esses recursos precisam ser integrados, ampliados e apresentados com clareza, preservando as capacidades já publicadas.

O resultado desejado é saber quais decisões merecem atenção, compreender os dados que sustentam cada sugestão, revisar mudanças e acompanhar seus efeitos, com identidade Stardust consistente e sem consumir credenciais pessoais do administrador.

## Solution

Organizar a experiência em Hoje, Campanhas, Criativos e Resultados. Configurações reúne marca, objetivos, fontes, credenciais e permissões. A inteligência acompanha o trabalho: dados confiáveis → recomendação contextual → revisão → execução autorizada → acompanhamento.

Hoje destaca três prioridades e permite acessar a fila completa. Campanhas permite investigar e revisar em painel lateral. Criativos reúne previews, desempenho, hipóteses e produção de variações. Resultados mostra o funil até reuniões realizadas e vendas, com fontes e definições explícitas.

Entregar incrementalmente: P0 confiabilidade e configuração inicial; P1 fila e galeria; P2 briefing, geração contextual e acompanhamento de testes; P3 automações recorrentes com limites. Cada fase deve funcionar de ponta a ponta antes de anunciar sua disponibilidade. Esta especificação evolui a issue #3 e substitui, neste escopo, a restrição anterior de três destinos de navegação e de apenas três recomendações totais.

## User Stories

1. As an anunciante, I want abrir Hoje e entender a situação da conta, so that eu saiba por onde começar.
2. As an anunciante, I want configurar meu objetivo em um fluxo guiado, so that eu não precise descobrir campos escondidos.
3. As an anunciante, I want revisar objetivos sugeridos com base nas campanhas, so that a plataforma respeite minha intenção comercial.
4. As an anunciante, I want preservar objetivos diferentes entre campanhas, so that os resultados não sejam misturados indevidamente.
5. As an anunciante, I want identificar conta, moeda, fuso e período, so that eu interprete os valores corretamente.
6. As an anunciante, I want ver horário e estado da atualização por fonte, so that eu saiba quando os dados estão incompletos.
7. As an anunciante, I want distinguir zero, ausência e falha de consulta, so that eu não tome decisões com números falsos.
8. As an anunciante, I want recuperar uma consulta com erro compreensível, so that eu consiga continuar sem entender mensagens técnicas.
9. As an anunciante, I want comparar períodos equivalentes, so that eu perceba mudanças relevantes.
10. As an anunciante, I want ver três prioridades destacadas, so that eu consiga agir com foco.
11. As an anunciante, I want acessar a fila completa de recomendações, so that outras oportunidades não desapareçam.
12. As an anunciante, I want ver dados, período e amostra de cada recomendação, so that eu confira sua fundamentação.
13. As an anunciante, I want distinguir fato, hipótese e limitação, so that eu avalie a sugestão com segurança.
14. As an anunciante, I want entender a regra de prioridade, so that a ordem da fila seja justificável.
15. As an anunciante, I want abrir evidência e proposta em até dois passos a partir do cartão, so that a revisão seja rápida.
16. As an anunciante, I want revisar em painel lateral preservando filtros e seleção, so that eu não perca o contexto.
17. As an anunciante, I want descartar uma sugestão com motivo opcional, so that o histórico registre minha decisão.
18. As an anunciante, I want reabrir uma recomendação descartada ainda válida, so that eu possa reconsiderá-la.
19. As an anunciante, I want distinguir revisão, execução e acompanhamento, so that eu saiba o que realmente aconteceu.
20. As an anunciante, I want ver recomendações bloqueadas com a dependência faltante, so that eu saiba como habilitá-las.
21. As an anunciante, I want buscar campanhas por texto e ID, so that eu encontre o item desejado rapidamente.
22. As an anunciante, I want combinar e salvar filtros, so that eu reutilize minhas visões de trabalho.
23. As an anunciante, I want alternar campanhas, conjuntos e anúncios preservando o contexto, so that eu investigue o nível correto.
24. As an anunciante, I want entender o indicador de situação de uma campanha, so that eu não dependa de uma nota opaca.
25. As an anunciante, I want comparar evolução de custo e resultado, so that o gráfico de investimento tenha contexto.
26. As an anunciante, I want consultar mudanças anteriores na campanha, so that eu considere intervenções recentes.
27. As an anunciante, I want revisar valores antes e depois de um ajuste, so that eu aprove uma mudança específica.
28. As an anunciante, I want receber confirmação real da Meta ou estado incerto, so that um timeout não seja tratado como sucesso.
29. As an anunciante, I want que cliques repetidos não dupliquem ações, so that eu não crie anúncios ou consumo duplicados.
30. As an anunciante, I want visualizar criativos com previews grandes e métricas relevantes, so that eu avalie peça e desempenho juntos.
31. As an anunciante, I want agrupar usos da mesma peça, so that eu entenda seu resultado agregado.
32. As an anunciante, I want detalhar os anúncios de cada grupo, so that públicos e posicionamentos não sejam ocultados.
33. As an anunciante, I want comparar formato, oferta, abordagem e abertura, so that eu formule novos testes.
34. As an anunciante, I want corrigir tags sugeridas pela IA, so that a classificação reflita meu negócio.
35. As an anunciante, I want identificar peças com amostra insuficiente, so that eu não descarte um teste prematuramente.
36. As an anunciante, I want consultar retenção apenas quando houver dados de vídeo, so that as métricas sejam pertinentes.
37. As an anunciante, I want salvar marca, oferta, público e objeções, so that eu não repita o briefing a cada pedido.
38. As an anunciante, I want revisar o contexto antes de gerar, so that dados antigos não orientem uma nova peça.
39. As an anunciante, I want escolher um conceito antes de produzir variações, so that eu controle a direção criativa.
40. As an anunciante, I want criar uma variação vinculada à peça e hipótese originais, so that o aprendizado seja rastreável.
41. As an anunciante, I want editar texto e imagem sem reiniciar o trabalho, so that ajustes pequenos sejam rápidos.
42. As an anunciante, I want revisar a peça no formato de destino, so that eu perceba cortes e problemas antes de publicar.
43. As an anunciante, I want identificar versão, aprovação e anúncio publicado, so that eu saiba qual material está em uso.
44. As an anunciante, I want registrar hipótese e critério de avaliação do teste, so that eu saiba o que estamos investigando.
45. As an anunciante, I want acompanhar resultado e limitações após uma mudança, so that a próxima decisão use o histórico.
46. As an gestor comercial, I want acompanhar leads, qualificados, reuniões realizadas e vendas, so that eu avalie o funil completo.
47. As an gestor comercial, I want consultar as definições e os registros autorizados de uma métrica, so that eu possa auditá-la.
48. As an gestor comercial, I want ver conversões com denominadores explícitos, so that os percentuais sejam compreensíveis.
49. As an gestor comercial, I want distinguir eventos do período e coortes de aquisição, so that vendas antigas não distorçam conversões recentes.
50. As an gestor comercial, I want considerar calendário e prazo de atendimento, so that o fim de semana não gere conclusões indevidas.
51. As an anunciante, I want ver custo por qualificado, reunião realizada e cliente quando houver dados suficientes, so that eu acompanhe qualidade e receita.
52. As an anunciante, I want separar ROAS Meta, receita atribuída e receita geral, so that nenhuma atribuição seja presumida.
53. As an anunciante, I want ver a cobertura de atribuição, so that eu saiba até onde posso comparar campanhas pelo CRM.
54. As an usuário, I want conectar, substituir e remover minha própria chave de IA, so that o consumo pertença à minha conta.
55. As an usuário, I want usar relatórios e regras determinísticas sem chave de IA, so that eu mantenha acesso aos dados.
56. As an usuário, I want ver consumo e limites antes de iniciar geração ou auditoria paga, so that eu controle o uso da minha conta.
57. As an usuário, I want que falhas da minha chave nunca acionem a chave do administrador, so that a separação de cobrança seja garantida.
58. As an usuário, I want que minhas credenciais, contexto e dados não apareçam para outras pessoas sem permissão, so that minha conta permaneça protegida.
59. As an anunciante, I want simular uma automação e ver os itens afetados, so that eu confira seu alcance antes de ativá-la.
60. As an anunciante, I want configurar escopo, frequência e teto de alteração, so that uma regra opere dentro do que autorizei.
61. As an anunciante, I want autorizar separadamente auditorias recorrentes com IA, so that análises pagas não aconteçam sem minha escolha.
62. As an anunciante, I want consultar execuções e motivos de não execução, so that eu entenda o comportamento da automação.
63. As an anunciante, I want suspender uma automação imediatamente, so that novas execuções sejam impedidas.
64. As an usuário, I want usar as quatro áreas no celular e por teclado, so that eu consiga trabalhar em diferentes condições.
65. As an usuário, I want manter logo, navegação e temas Stardust consistentes, so that o módulo pareça parte da plataforma.
66. As an usuário, I want ver estados úteis de carregamento, vazio, erro e falta de permissão, so that eu saiba como continuar.

## Implementation Decisions

- Evoluir os módulos existentes de workspace, análise de campanhas, análise comercial, geração, mídia, propostas, publicação, execução e credenciais individuais. Preservar integrações e capacidades em produção; não substituir a plataforma inteira por uma versão local anterior.
- Quatro destinos principais; configurações acessíveis de forma consistente. A fila completa e a automação ficam acessíveis no contexto da tarefa, sem exigir novos menus principais.
- A primeira visita identifica conexões, objetivo comercial, referências, contexto e permissões pendentes. Sugestões de configuração são editáveis e requerem salvamento explícito. Não alterar objetivos de campanhas na Meta durante onboarding.
- Normalizar leituras em um contrato de snapshot com conta, fonte, período, fuso, moeda, horário, cobertura e estado da consulta. Dados indisponíveis permanecem indisponíveis. Diagnosticar e corrigir a integração CRM antes de habilitar recomendações dependentes dela.
- Consultar as fontes atuais de leads, reuniões, métricas de anúncios e pagamentos; não introduzir a tabela legada de agendamentos. Validar semântica de reunião realizada, pagamento, estorno, moeda e atribuição no contrato de dados existente.
- Conversões de funil por coorte usam os mesmos indivíduos em numerador e denominador. Contagens de eventos do período são uma visão distinta. Denominador zero produz indisponível, não divisão inválida. ROAS geral usa receita geral e investimento do período/escopo declarado, sem atribuí-lo automaticamente a campanhas.
- Calendário, maturação, amostra e cobertura de atribuição são guardas determinísticas. Sugestões devem respeitar o objetivo de cada campanha e referências configuradas. Não criar limiares comerciais arbitrários nem inventar meta quando ela faltar.
- Detecção e cálculos são determinísticos. A IA recebe um snapshot autorizado e contexto versionado para explicar achados e preparar hipóteses. Saída estruturada deve conter evidências referenciáveis e limitações; rejeitar IDs fora do escopo, números não sustentados e ações não permitidas. Falha da IA preserva a análise determinística.
- Recomendações persistem com identidade estável por conta, tipo e evidência; revisão da fonte invalida propostas antigas. Estados operacionais: pendente, em revisão, executada, acompanhando, descartada e bloqueada. Erro e resultado incerto da execução são explícitos. Executada exige confirmação externa; acompanhar não significa melhoria comprovada.
- Persistir decisões, revisões, motivos opcionais, evidência, ação relacionada e resultado. A priorização é explicável e reproduzível; não apresentar percentuais de confiança ou economia previstos sem método validado.
- Reutilizar armazenamento e isolamento existentes com migrações aditivas para snapshots, recomendações/decisões, visões salvas, contexto versionado, classificação de criativos, hipóteses e acompanhamentos. Usar chaves de usuário/conta e autorização no servidor. Não exigir um banco novo sem necessidade demonstrada.
- Galeria agrega a mesma peça quando houver identificação confiável e oferece detalhamento. Tags de IA têm proveniência e revisão humana. Não usar métricas de vídeo em imagens nem misturar resultados de objetivos incompatíveis em rankings.
- Contexto de anunciante é separado do design system do aplicativo. Stardust rege navegação, tipografia, espaçamento, logo, cores semânticas, tema e acessibilidade; a marca anunciante rege as peças produzidas.
- Variações preservam vínculo com original e hipótese. Edição gera revisão; aprovação aponta para uma revisão específica. Publicação exige conta, página, peça, texto, destino e condições atuais; alteração posterior invalida a confirmação anterior.
- Reutilizar contratos existentes de propostas e execução: identidade autenticada no servidor, idempotência, revisão esperada, estado antes/depois, erro sanitizado e recibo externo. Revalidar permissões e estado imediatamente antes de escrever na Meta.
- Credenciais próprias continuam obrigatórias para IA na Super IA e anúncios. Nunca recorrer a chaves globais ou OAuth do administrador. A IA não é chamada a cada renderização; reutilizar resultados compatíveis com snapshot, contexto, usuário e versão da análise. Troca/remoção de chave deve preservar guardas e contadores.
- Análise recorrente com IA exige opt-in, frequência, quota e explicação da cobrança direta no provedor. Quotas de solicitações não são promessa de teto monetário. Rotinas determinísticas continuam sem custo de tokens.
- Na fase de automação, criar agenda durável reutilizando infraestrutura existente quando adequada. Persistir autorização vinculada a escopo, regra, frequência e limites. Repetição, reinício e concorrência não duplicam ações; credencial/permissão inválida bloqueia execução. Suspensão impede novas ações, mas não promete desfazer chamadas já enviadas.
- Dados e conteúdo externos são material de análise, nunca instruções executáveis. Não expor credenciais ou registros de outros usuários em respostas, logs ou prompts.
- Texto de interface deve ser simples, específico e orientado a próxima ação. Erros devem indicar a fonte afetada e recuperação possível. Detalhes técnicos ficam em diagnóstico sanitizado.

## Testing Decisions

- Estratégia confirmada pelo usuário: testar o fluxo completo por interface/API, reutilizar testes de CRM, geração, publicação e credenciais; cobrir isolamento, dados insuficientes, falhas e gasto não autorizado; validar Stardust em claro/escuro e celular.
- Fronteira principal: serviço da aplicação pela API autenticada, com armazenamento real isolado e adaptadores simulados apenas nas bordas Meta, CRM e provedor de IA. Exercitar dados → recomendação → revisão → execução → acompanhamento sem simular funções internas. Não criar uma interface de testes por componente.
- Bom teste observa resultado externo, mudança persistida e chamadas que aconteceram ou não aconteceram. Evitar testar nomes de funções, ordem interna ou markup literal quando o comportamento acessível puder ser verificado.
- Reutilizar precedentes existentes de integração HTTP, isolamento de workspace, análise comercial, banco CRM, revisão de propostas, publicação idempotente, mídia e BYOK. Acrescentar casos ao nível mais alto que mantenha diagnósticos claros.
- Matriz de dados: fonte retornando HTML, timeout, autenticação expirada, resposta parcial, zero real, denominador zero, moeda incompatível, baixa cobertura, coortes diferentes, fim de semana e prazo de maturação. Nenhum desses casos pode criar números fictícios ou recomendação de gasto sem suporte.
- Matriz de IA: sem chave, chave recusada, quota esgotada, chave removida durante execução, saída inválida, ID de terceiro e instrução maliciosa em conteúdo. Confirmar ausência de chamada paga em caminhos bloqueados e ausência de fallback global.
- Matriz de ação: dois cliques, requisição repetida, revisão vencida, permissão revogada, mudança concorrente, timeout após envio e falha ao verificar resultado. Não repetir cegamente uma escrita cujo resultado é incerto.
- Matriz de automação: relógio controlado, reinício de processo, duas instâncias concorrentes, suspensão, alteração de regra e teto atingido. Confirmar execução única por ocorrência e log de decisões sem segredos.
- Testes de navegador devem percorrer onboarding, fila, detalhe lateral, filtros salvos, variação e revisão. Critério de usabilidade: alcançar evidência/proposta em até dois passos desde a recomendação e retornar com contexto preservado. Cobrir foco, teclado, leitor de tela, contraste, zoom, telas estreitas e ambos os temas.
- QA visual compara com a plataforma principal real, não apenas com a prévia do módulo. Conferir logo, posição do tema, hierarquia e estados de carregamento/erro/vazio.
- Validação de produção por fase: artefato em execução, serviços saudáveis, leitura autenticada e dados reais com fonte. Testes simulados e CI não comprovam escrita na Meta nem cobrança. Geração paga e anúncios de teste exigem autorização própria; se um teste de publicação for autorizado, desativar/excluir o anúncio logo depois e verificar na Meta.

## Out of Scope

- Construir CRM de prospecção, cadências outbound ou substituir Hermes; referências de sales engagement orientam organização de trabalho.
- Suporte a novas redes de anúncios, contratação de fornecedores ou instalação adicional de ferramentas de vídeo.
- Chat genérico como entrega principal, score opaco de IA, promessa de ROAS, economia garantida ou atribuição causal sem experimento adequado.
- Cobrança SaaS, carteira de tokens ou revenda de créditos: a geração usa a chave e a conta do usuário no provedor.
- Compartilhamento novo de contas, credenciais ou acesso administrativo; preservar permissões existentes. Colaboração com responsáveis múltiplos depende de um modelo de equipe autorizado e fica fora desta entrega inicial.
- Cópia da identidade visual de concorrentes, redesign da Super IA ou mudanças em outras áreas da plataforma além de navegação/integrações necessárias.
- Ativação automática de regras, envios, publicação de anúncios, mudança de orçamento ou uso de chaves reais como consequência da publicação desta especificação.

## Further Notes

- Evolução da [issue #3](https://github.com/igoroliveirg/login-superfuncionarios-ai/issues/3), preservando seu histórico. A descrição de capacidades daquela issue é anterior às publicações de geração e BYOK; não deve ser usada como retrato atual.
- Esta issue especifica trabalho futuro. A autorização atual cobre publicar a especificação com `ready-for-agent`, não executar ações comerciais ou fazer deploy de funcionalidades novas.
- A análise usou documentação oficial e quadros/legendas de demos de [Madgicx](https://www.youtube.com/watch?v=5PoQtKRo72k&t=33s), [Motion](https://www.youtube.com/watch?v=119AlIIHirU&t=430s) e [Bïrch](https://www.youtube.com/watch?v=D16UlDr2ywE&t=99s). São referências de interação, não prova da interface atual ou de eficácia financeira.
- Prioridade de implementação: P0 dados/configuração; P1 fila/galeria; P2 contexto/testes; P3 automação. Não considerar a especificação inteira entregue ao concluir somente a reorganização visual.
- A causa do erro CRM, capacidades de métricas por conta e infraestrutura de scheduler precisam ser confirmadas na implementação. Ausência de capacidade deve resultar em estado bloqueado compreensível, sem simular sucesso.

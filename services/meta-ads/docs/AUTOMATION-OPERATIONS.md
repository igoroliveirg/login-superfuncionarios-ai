# Monitoramento recorrente

## Autorização de membros para auditoria paga

Antes de ativar auditoria recorrente em produção, aplicar `migrations/002-worker-membership.sql` e provisionar `META_MEMBERSHIP_TOKEN` no ambiente protegido do serviço. Deve ser JWT assinado pelo servidor Supabase com papel `sf_meta_worker` e expiração explícita. Não usar `service_role`, chave de IA ou sessão pessoal de navegador. O verificador recusa papel diferente/expiração e o gateway valida a assinatura. A migração concede somente a função de elegibilidade, sem SELECT de tabelas; permissões PUBLIC preexistentes do banco não são alteradas.

A função verifica usuário com e-mail confirmado e `member_access.active`. A rotina verifica na ativação, antes da análise e imediatamente antes de reservar chamada paga. Revogação, falha da fonte ou token expirado bloqueiam a rotina; não há fallback ou cache de permissão. Uma chamada já despachada pode ser cobrada. Rotação do JWT operacional requer atualização protegida do processo, não renovação automática com uma credencial mais ampla.

Em 05/09, a migração 002 foi instalada na VPS verificada. A função foi testada como `sf_meta_worker`: membro ativo aceito, identidade inexistente recusada e ausência de SELECT nas tabelas de membros e autenticação confirmada. O JWT operacional ainda não foi provisionado. Sem essa configuração, auditoria paga recorrente fica indisponível; monitoramento determinístico e auditoria manual mantêm seus fluxos próprios. Fixture declara autorização sintética explicitamente e não é distribuído na imagem.

O processo `server.mjs` inicia o worker somente com `META_AUTOMATIONS_ENABLED=1`. A flag habilita a capacidade, não ativa rotinas existentes. Cada usuário salva a regra suspensa e confirma sua ativação. Sem a flag, criação e simulação continuam disponíveis, mas a API recusa ativação.

SQLite precisa ser persistente e compartilhado por processos que atendem a mesma conta, com o mesmo segredo de criptografia já usado no serviço. Não iniciar instâncias com cópias independentes do banco: a exclusão mútua depende do mesmo arquivo SQLite. Não imprimir o segredo. A cada cinco segundos o worker reivindica no máximo uma ocorrência, com transação `BEGIN IMMEDIATE`; não há chamadas de IA ou mutações Meta nesse tipo de regra.

## Estados e recuperação

- Suspensa: nenhum claim novo; resultados de consultas ainda em curso são cancelados ao concluir.
- Ativa: próxima verificação ocorre no intervalo salvo, limitada ao escopo e ao número total autorizado.
- Bloqueada: conexão/fonte indisponível, campanha fora do catálogo ou ocorrência interrompida. Exige revisão e reativação humana.
- Limite atingido: todas as verificações autorizadas foram consumidas, inclusive tentativas falhas. Não reinicia automaticamente.

Ocorrências em andamento há mais de cinco minutos são registradas como interrompidas. Não são repetidas. Reiniciar o serviço não produz uma sequência de catch-up; consulta uma vez e agenda a próxima execução relativa ao momento atual. Reativação cria nova revisão da autorização. Logs visíveis incluem conta implícita da seleção, IDs, métricas, datas e motivo, mas não credenciais ou erro bruto do provedor.

## Limitações desta etapa

Monitoramento registra alertas no histórico da própria regra. A ação de orçamento é separada e exige `META_BUDGET_EXECUTION_ENABLED=1` além da flag do worker e da confirmação específica do usuário. Pausa de anúncios, notificações externas e auditoria paga não são executadas por esses dois tipos de rotina. A frequência é um intervalo, não horário fixo no calendário. O usuário pode consultar as últimas 100 ocorrências por rotina. Edição suspende a regra, preserva contadores e exige nova ativação.

## Ajustes de orçamento

Escopo máximo de cinco campanhas, percentual absoluto de até 20% e tetos separados: valor diário por campanha, valor de cada alteração e soma absoluta acumulada. A simulação lê os orçamentos e a execução os consulta novamente. A reserva consome o teto acumulado antes do envio, inclusive em caso de timeout. Não reembolsar essa reserva automaticamente: erro HTTP não prova ausência de alteração.

`automation_actions` conserva os IDs e valores enviados. Uma pendência bloqueia novos ajustes da campanha na base compartilhada. A verificação manual é somente leitura, espera ao menos um minuto após o início e só confirma quando a Meta apresenta moeda e valor propostos. Enquanto persistir divergência, não há reenvio automático nem liberação automática do bloqueio. Investigue a Meta e o log antes de qualquer recuperação administrativa. Edição e suspensão não apagam ações já enviadas. A listagem dá prioridade às pendências e depois aos ajustes recentes, até 100 itens.

Mudanças externas na Meta não participam do lock local. Não há compare-and-swap remoto neste adaptador: uma intervenção entre leitura e envio pode conflitar com a regra. Não usar bancos SQLite copiados/independentes para workers da mesma plataforma. A autorização é vinculada à revisão e armazenada na ocorrência, junto à configuração aplicada. Substituição da chave/token antes da reserva impede novo envio; chamadas já reservadas e enviadas podem concluir.

## Auditorias recorrentes com IA

A ação `audit` exige BYOK habilitado, chave própria conectada e confirmação específica de cobrança recorrente com a revisão dessa chave. Configure frequência, máximo de verificações e máximo de chamadas de IA (1–100). Esse limite não é monetário. A rotina seleciona apenas campanhas do escopo que atingirem a condição, com até 20 campanhas por snapshot. Dados iguais e contexto compatível reutilizam a análise salva sem nova chamada; uma ocorrência sem campanhas elegíveis também não chama o provedor.

Cada chamada nova reserva uma unidade no contador da rotina antes de passar pelo relay, que também aplica a quota diária de textos do usuário. Reservas não são revertidas em timeout, pois pode ter ocorrido cobrança. Trocar a chave bloqueia a autorização anterior; o usuário precisa reativar com a nova revisão. Suspensão cancela novos pedidos, mas não desfaz consumo já iniciado. O resultado não executa recomendações; fica na Central de decisões para revisão humana.

`PREVIEW_AUDITS=1 PREVIEW_AUTOMATIONS=1 PORT=4197 node test/preview.mjs` cria chave fictícia somente no SQLite em memória e substitui o transporte OpenAI por resposta sintética. Não usar esse fixture em produção. `automation-audit.test.mjs` cobre quotas, cache, revogação e autorização; `automation-audit.browser.mjs` atravessa o agendador e o relay com transporte simulado.

## Testes locais de monitoramento

`node --test test/automations.test.mjs` cobre validação, duas conexões SQLite, persistência, limite, atraso, revogação, suspensão em curso, claim perdido e API autenticada.

`PREVIEW_AUTOMATIONS=1 PORT=4196 node test/preview.mjs` inicia dados inteiramente sintéticos. `automations.browser.mjs` cobre o fluxo visual e uma execução pelo timer real do fixture. Isto não comprova acesso ou execução em produção.

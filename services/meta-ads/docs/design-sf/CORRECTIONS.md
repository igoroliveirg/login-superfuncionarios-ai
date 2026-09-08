# Lote único de correção — Freeze 1 → Freeze 2

Data: 2026-09-05. Os dois pareceres iniciais foram encerrados antes deste lote. O agente implementador deixou a primeira versão parcialmente concluída ao atingir limite de uso; o orquestrador aplicou este lote. As confirmações continuam sendo feitas pelos dois auditores independentes.

| Achado | Correção | Verificação |
|---|---|---|
| SF-T01 | Cabeçalho completo nas páginas legais internas: variantes oficiais do logo, controle de tema, stylesheet e largura legal. Texto legal preservado. | HTTP de todas as páginas/recursos e reteste visual/teclado. |
| SF-T02 | Botão de ação com texto e nome acessível idênticos: Ativar tema claro/escuro. Removido aria-pressed para evitar semântica de toggle com rótulo variável. | Teste VM para os dois nomes e estados, persistência e localStorage bloqueado; confirmação no browser. |
| SF-T03 | Retorno isolado da privacidade usa button secondary, com alvo mínimo e foco padrão. | Reteste de dimensão e teclado. |
| SF-V001 | Métricas se distribuem em colunas com mínimo de 260px; mobile usa uma coluna e 21px. Valores não quebram entre dígitos. Sem arredondar, ocultar ou truncar centavos. | Campanhas/Conjuntos/Anúncios e regressão Hoje, nos dois temas e larguras. |

Depois do lote: `npm test` → 81 testes, 81 aprovados, zero falhas; `git diff --check` sem erros. Testes não são prova de produção nem substituem a confirmação visual. Freeze 2 contém hashes dos mesmos 15 arquivos da primeira versão.

Nenhuma terceira rodada de polimento está autorizada pelo fluxo. Achados ou lacunas remanescentes devem constar do parecer final.

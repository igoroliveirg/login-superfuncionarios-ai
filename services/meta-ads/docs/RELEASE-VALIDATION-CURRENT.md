# Verificação atual — 05/09/2026

## Confirmado

- VPS `srv1901786`: `superfuncionarios-meta-ads:20260905-intelligence-v5`, saudável.
- Rota pública de anúncios: HTTP 200. O timeout SSH anterior foi transitório;
  nova conexão verificou host e container sem reiniciá-los.
- PR #5 contém o código `8ec73f5` publicado; não foi integrado à main.
- GitHub Actions: execução 33978479536 do código publicado concluída com sucesso.
- Hashes de `public/app.js` e `budget-followup.mjs` iguais entre repositório e container.
- Acompanhamento sem autenticação retorna HTTP 401. Flag do worker ativa e healthz HTTP 200.
- Correções adicionais e limites: `RELEASE-V5-REVIEW.md`. 331 testes Node e oito Python aprovados, um TODO preexistente.
- Matriz local atual: seis telas, desktop 1440px e móvel 390px, temas claro e
  escuro, sem transbordamento horizontal nem erros JavaScript.
- Acessibilidade local: navegação por teclado, retorno de foco dos diálogos e
  seis telas com texto ampliado em 320px; três testes aprovados.
- Inspeção visual atual das capturas: Estúdio móvel escuro e Campanhas desktop
  claro. As demais combinações foram verificadas automaticamente, não receberam
  nesta rodada uma nova inspeção humana equivalente. Dados locais sintéticos.
- Inspecionados também: comparação com CPM e painel de acompanhamento aguardando
  primeiro dia completo. Ambos passaram pelo browser sintético; nenhum orçamento real alterado.

## Não confundir com conclusão integral

As verificações locais não comprovam publicação de anúncio, geração paga ou
execução real de regra. A sessão de produção mostrou falta de chave própria do
usuário; foi solicitado conectá-la em Minha OpenAI, sem enviar segredo na
conversa. Não usar chave do administrador para completar a demonstração.

A fidelidade integral aos concorrentes não está provada: foram observadas
demonstrações públicas, não todas as telas privadas. A auditoria final das 66
histórias e dos limites funcionais deve continuar separada do sucesso do CI.

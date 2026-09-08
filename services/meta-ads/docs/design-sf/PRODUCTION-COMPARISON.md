# Auditoria de integração visual com a plataforma atual

Data: 2026-09-05. Estado: correções locais verificadas; não publicadas.

## Referência e escopo

Referência viva autenticada: https://login.superfuncionarios.ai/ (Início).
Comparação de navegação, marca, estrutura, temas, responsividade e retorno ao sistema principal. A referência de aplicação solicitada pelo usuário prevalece sobre interpretações anteriores do manual. Esta auditoria complementa os relatórios Freeze 1/2, que não cobriam paridade com produção; não herda sua aprovação.

| Item | Encontrado | Correção / evidência |
|---|---|---|
| Marca | 128 px em uma barra de 244/200 px | Barra de 232 px; marca a 75% do contêiner, 131,25 px medidos na prévia versus aproximadamente 131,4 px na produção; mesmos arquivos oficiais |
| Tema | Botão nos filtros de conta | Interruptor solar/lunar na barra lateral, antes do perfil; compacto no cabeçalho móvel |
| Persistência | Chave exclusiva sf-meta-theme | Usa immersao-theme, igual à plataforma; validação antes da pintura, sincronização entre abas e tolerância a armazenamento bloqueado |
| Modo claro | Creme | Fundo cinza-azulado, superfícies minerais, gradientes e destaque dourado da aplicação atual |
| Navegação | Sem entrada na plataforma principal | Gestão de anúncios no desktop e Anúncios no menu móvel, no mesmo domínio |
| Navegação móvel | Menu do módulo no topo | Barra inferior com Hoje, Campanhas e Criativos, mantendo espaço no final do conteúdo |
| Conflito CSS | super-ai.css fixava seis colunas | Regra .app .mobile-nav suporta sete destinos e mantém alvos mínimos de 44 px; versão do CSS atualizada |
| Retorno | Apenas início | Links de início e Perfil e preferências; nenhuma identidade pessoal codificada no módulo |
| Conteúdo operacional | Componentes próprios da gestão | Preservados busca, filtros, tabelas, moeda, avisos de atribuição e confirmações de ações |

## Verificação realizada

- Ads: 81 testes aprovados, incluindo sessão, isolamento de contas, endpoints, CSP, temas, rascunhos e publicação simulada.
- Plataforma: 179 testes aprovados, 1 TODO preexistente; nenhuma falha. Inclui regressão dos dois menus e chave de tema compartilhada.
- Browser: produção autenticada em claro e escuro; tema original escuro restaurado.
- Browser: prévia de anúncios em claro/escuro, Hoje/Campanhas/Criativos, larguras 390 e 320 px sem overflow horizontal da página.
- Browser: clique no menu desktop da plataforma abriu o módulo e o retorno funcionou; tema claro preservado. Clique do menu móvel abriu o módulo; sete itens em uma linha a 390 px.
- Fixture `test/shell-preview.mjs`: HTML e CSS reais da plataforma, com autenticação e aplicação desativadas explicitamente para QA. Não é prova de autenticação de produção. Proxy somente para a fixture sintética local de anúncios, sem gastos ou mutações externas.
- Capturas em `evidence/production-parity-*.png`.

## Limites e próxima etapa

Não houve deploy, criação de anúncios, alteração de orçamento ou acesso a credenciais. Fluxo completo autenticado e menu no domínio publicado precisam de smoke test após release autorizado. Testes automatizados usam mocks; não provam disponibilidade de Meta/OpenAI/CRM em produção. Leitor de tela, todas as combinações de zoom e todos os estados de erro não foram reavaliados manualmente nesta rodada. Não declarar conformidade visual integral ou 100% de acessibilidade com esta amostra.

O módulo mantém sua subnavegação de campanhas/criativos e controles operacionais. Não reproduz dados pessoais, cartões de cursos ou todos os componentes da página inicial. Fontes dos controles e legendas foram mantidas legíveis; não se reduziram textos aos menores tamanhos da produção só para obter equivalência de pixels.

# Stardust — aplicação no módulo de anúncios

Data: 2026-09-05. Pedido: instalar design-sf 1.0.0, aplicar claro/escuro e conferir o sistema de anúncios. Instalação: `/Users/igor/.codex/skills/design-sf`, sem ativação implícita.

## Fonte e escopo

Fonte oficial: `design-sf/assets/manual-stardust.html`, SHA-256 `4fcdddd43570e672e5541a2f80327838567b286ed2c65d68a9f521134fc95edc`. Contrato integral e responsabilidades: referências da skill. Manual renderizado localmente em http://127.0.0.1:4190/manual-stardust.html.

Alvo: `services/meta-ads/public`, na aplicação local nova. Hoje, Campanhas/Conjuntos/Anúncios, Criativos (formulário, propostas, mídia e revisão), configurações/conexão, simulador, detalhes e páginas legais do módulo. Não redesenhar a plataforma externa ao módulo. Não publicar deploy nem realizar ações na Meta, consumir IA real, alterar banco de produção ou OAuth.

Preservar todo trabalho preexistente, identificadores e contratos funcionais, informação de origem/período dos dados, consentimentos, limites, confirmação de publicação e execução. Dados de QA são sintéticos em `test/preview.mjs`; evidência local nunca significa produção validada.

## Decisões do guardião

- Aplicar tokens oficiais sem reinterpretar a marca, com variáveis semânticas para todos os estados nos dois temas. Variantes oficiais do logo; sem geração, filtros ou mudança de proporção.
- Tema persistido no navegador, preferência inicial do sistema, seleção acessível. Falha de localStorage não pode impedir carregamento. Recursos locais devem ser servidos sob a CSP existente.
- Serif editorial nos títulos; sans na operação e dados com números tabulares. Escala escrita 40/32/21/16/12 conforme função; display 52 não é obrigatório em dashboard. Fontes usam fallback do manual; registrar família efetiva disponível, sem baixar fontes licenciadas.
- D01: mínimo escrito de 44px prevalece sobre controles menores dos exemplos, inclusive alvos de checkbox via label. D02: escala escrita prevalece; adaptação responsiva 32px para título principal em telas pequenas. Espaçamentos oficiais 4/8/16/24/32/48/64/80, raios 10/16/28.
- D03/D04/D05: órbitas ambientais, medalhões e progresso educacional não se aplicam ao dashboard de anúncios. Não inserir decoração ou progresso fictício. Movimento somente funcional, com reduced-motion.
- Tokens decorativos de baixa legibilidade não devem ser usados como texto pequeno. Contraste real prevalece sobre imitar uma combinação inadequada do exemplo; registrar aliases adicionais para texto de sucesso/erro se necessários. Estados sempre têm texto.
- Uma ação dominante por bloco, foco visível, nomes acessíveis de diálogo, labels, retorno de foco, layout sem corte em 320px e zoom 200%; tabelas podem ter rolagem interna identificada.

## Verificação e gate

Implementar e executar regressões. Congelar arquivos por SHA-256 antes da revisão. Dois auditores independentes somente leitura (técnico e visual) recebem este brief, contrato, manual e versão congelada; não recebem parecer um do outro. Uma rodada de correção em lote e uma confirmação, sem ciclos adicionais. Conclusão: APROVADO, APROVADO COM EXCEÇÕES, REPROVADO ou INCONCLUSIVO. Lacunas de cobertura devem ser explícitas; não declarar certificação WCAG nem equivalência com produção.

Cobertura desejada: claro/escuro, desktop e mobile, 320px, navegação principal, formulários/detalhes, foco/teclado, carregamento/vazio/erro/desabilitado, texto longo, logos, contraste, reduced-motion e páginas legais. Matriz final deve separar testado, inspeção de código e não verificado.

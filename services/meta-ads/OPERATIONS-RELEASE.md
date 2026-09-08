# Área operacional Meta Ads — 04/09/2026

## Publicado e verificado

- URL: https://login.superfuncionarios.ai/integracoes/meta/
- Host confirmado: srv1901786, via alias imersao-ia-vps.
- Release isolado: /opt/meta-ads/releases/20260904-operations-v1.
- Imagem: superfuncionarios-meta-ads:20260904-operations-v1.
- Member-area preservado: login-superfuncionarios-ai:20260901-stack-illustrated.
- Conta selecionada e validada no navegador: Imersão Super Funcionários.
- Consulta last_7d em 04/09 às 22h BRT: 61 campanhas, 278 conjuntos, 116 anúncios com atividade. Soma de investimento consistente entre os três níveis.
- Todas as 116 miniaturas retornadas pela Meta; navegador carregou as três visíveis e mantém as demais em lazy loading.

## Entrega

Navegação por Visão geral, Campanhas, Criativos, Diagnóstico, Simular regras e Conexão. Busca textual por nome/ID, agrupamento consistente de pausas, ordenação, CSV com escape de fórmula, detalhes, seleção de conta, período global, série diária, estado de erro sem zeros artificiais, resumo móvel expandível.

Logo usa o asset existente do host, sem cópia alterada. SHA-256 público/local: ff66876304755472508347a85c4c8f13395fe307358c91825bf86a7513bce02a. Marca original, paleta e tipografia operacional preservadas; desvios locais de contraste documentados em BRAND-IMPLEMENTATION.md.

## Limites explícitos

Sem publicação, pausa, alteração de orçamento, geração de criativos ou automação por IA. Diagnóstico é determinístico; regras são simulações locais. Leads e ROAS são atribuição da Meta, não dados de vendas do CRM. Catálogo de anúncios/criativos é restrito aos que tiveram atividade no período. Metadados indisponíveis não descartam resultados históricos.

O fluxo de agentes de marca mencionado pelo usuário não foi localizado. Foi solicitada sua localização; esta entrega não afirma ter executado esse fluxo específico.

## Verificação

- 11 testes Node passam: OAuth, token criptografado, tenant, CSRF, seleção de conta, rotas autenticadas, períodos/níveis inválidos, aliases de ações, paginação limitada e imagens seguras.
- Probe real somente leitura em container efêmero: banco montado read-only, usuário1000, rede edge, segredo apenas em memória. Nenhum anúncio modificado.
- Graph v26.0 não aceita mais GET ids. Detalhes são obtidos por batch POST contendo exclusivamente subrequisições GET e IDs originados nos insights da conta autorizada.
- UI real: conta/período/resumo/tabela e criativos; sem erro de consulta.
- UI sintética: busca, detalhe, diagnóstico, simulação; desktop1280×720 e iframe móvel390×720. Capturas locais em .impeccable/review não entram na imagem nem no commit.
- Revisor independente: cinco correções solicitadas resolvidas, disposition ship no escopo dessas correções. Detector executado uma vez, degradado por ausência de parsers; não representa auditoria completa de contraste.
- Capturas fullPage/override do runtime apresentaram artefatos. Evidência visual final é viewport estabilizado, não página inteira.

## Rollback

Preservado release anterior /opt/meta-ads/releases/20260904-owner-v2. Reaplicar seu compose com META_IMAGE_TAG=20260904-owner-v2 e META_ENV_FILE=/opt/meta-ads/service.env; manter o banco e a sessão. Não redeployar member-area e não apagar conexões.

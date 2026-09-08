# Conteúdo: configuração e rollout controlado

## Estado

Implementação na aplicação existente. Nenhum serviço ou app paralelo necessário.
Testes usam SQLite, decoder e HTTP reais; identidade/Meta/OpenAI são fixtures.
Isso não comprova publicação, métricas ou permissões da conta em produção.

## Persistência

`CONTENT_DB_PATH` aponta para volume durável. `CONTENT_DATA_KEY` deve conter
32 bytes hex e vir do secret manager do ambiente, nunca do cliente. O mesmo
prefixo ganha bancos `.assets`, `.sources`, `.assist`, `.generation`, `.social`,
`.review`, `.publishing`, `.results`, `.delivery` e `.ads-copy`. Os registros
sensíveis/arquivos são cifrados e separados por proprietário e marca.

Antes de rollout, pare novas autorizações, drene o worker e use backup consistente
SQLite (backup API ou serviço parado, incluindo WAL quando aplicável). Não copie
somente arquivos principais de bancos vivos. Guarde a chave de recuperação fora
do backup de dados e teste restauração em ambiente isolado, sem provedores ativos.

## Instagram: gates de servidor

- `CONTENT_INSTAGRAM_LOGIN_ENABLED=1`: habilita o provider Instagram Login.
  Requer `INSTAGRAM_LOGIN_APP_ID`, `INSTAGRAM_LOGIN_APP_SECRET` e callback
  `${META_PUBLIC_ORIGIN}/integracoes/meta/content-callback` registrado na Meta.
- `CONTENT_INSTAGRAM_OAUTH_EVIDENCE`: evidência JSON com id, apiVersion, source,
  observedAt, validUntil e flags publicationVerified/insightsVerified. As flags
  permanecem falsas até comprovação independente do protocolo e permissões.
- `CONTENT_INSTAGRAM_CAPABILITIES`: mapa JSON por ID externo do perfil, com
  versão API, período da observação, operações e formatos verificados. Grants
  sozinhos não certificam capacidade. Nunca aceitar esse mapa de payload público.
- `CONTENT_INSTAGRAM_PUBLISH_ENABLED=1`: habilita o adaptador e delivery HTTPS.
  Requer `CONTENT_INSTAGRAM_EVIDENCE` com limites/origens/validade e evidência
  de publicação, política e delivery. Ver contrato e testes do provider.
- `CONTENT_WORKER_ENABLED=1`: inicia o worker persistente no mesmo serviço;
  exige publicação habilitada e verificador recorrente de membros configurado.
- `CONTENT_INSTAGRAM_INSIGHTS_ENABLED=1` + `CONTENT_INSTAGRAM_INSIGHTS_EVIDENCE`:
  ativa somente leitura de métricas comprovadamente orgânicas. Resultados lifetime
  guardam período observado real e não entram em comparações históricas exatas.

Não copie flags de fixtures para produção. Configure a partir de evidência real
do app, versão API, perfil e permissões efetivamente concedidas. Não há fallback
para tokens Ads, Manus, credencial global OpenAI ou chave do administrador.

## Delivery

O proxy encaminha `/integracoes/meta/content-delivery/` para este serviço. Não
exigir cookie nessa rota: o grant opaco já limita arquivo, revisão, tentativa,
proprietário, marca, perfil e prazo. Não registrar URLs/grants completos em access
logs e não habilitar cache CDN. Respostas são JPEG com `private, no-store`.

## Homologação e rollback

1. Validar restore, autorização de membro e assets privados no ambiente alvo.
2. Verificar callback, escopos, política de desconexão/desautorização e perfil real.
3. Somente com autorização específica, executar post controlado de imagem e
   carrossel; verificar media ID, proprietário, ordem e permalink na Meta.
4. Conferir agenda com navegador fechado, cancelamento, resultado incerto e
   ausência de duplicação. Usar valores reais nas evidências de capacidade.
5. Liberar progressivamente; desabilitar worker/publicação se houver divergência.

Rollback é voltar ao artefato anterior com worker/publicação desabilitados e
preservar volumes/chaves. Não remover tabelas ou apagar trabalho editorial.
Cancelamento local não apaga post já publicado. Geração incerta não é repetida
automaticamente e pode ter gerado cobrança na conta individual.

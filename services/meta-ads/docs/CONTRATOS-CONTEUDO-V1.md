# Contratos de conteúdo v1 — A-02/A-03

Data: 06/09/2026. Contrato interno para implementação E/F/G; nenhuma integração orgânica, migração ou publicação executada. Base local: `6e217dc` e documentos de planejamento presentes na worktree.
Referências: [plano completo](PLANO-EXPERIENCIA-E-MAQUINA-DE-CONTEUDO.md), [auditoria](AUDITORIA-TECNICA-CONTEUDO-20260906.md). Este documento não decide layout, login Meta, permissões concedidas ou limites externos.

## 1. Ownership e entidades

`ownerId` vem da autenticação, nunca do corpo HTTP. v1 mantém acesso individual: criar uma marca não concede acesso a outros membros. Cada leitura, escrita, arquivo, cache e job resolve `(ownerId, brandId)`; referências cruzadas são rejeitadas.
IDs são opacos e estáveis. FKs e índices únicos incluem o escopo; habilitar/verificar enforcement de FKs no SQLite novo. Metadados sensíveis e bytes usam criptografia autenticada com AAD versionado por entidade/owner/marca; tokens ficam somente no backend.
Marca existe sem conexão Meta, perfil Instagram, chave de IA ou conta Ads. `adAccountId` é referência opcional de integração, nunca chave da marca ou requisito de edição.

| Entidade | Campos mínimos e regra |
| --- | --- |
| Brand | `id, ownerId, revision, name, context, createdAt`; contexto versionado contém fatos/fontes, tom e materiais autorizados. |
| SocialConnection / SocialProfile | Conexão: `id, ownerId, brandId, provider, credentialRevision, expiresAt, status, grants, capabilitiesId`; perfil: `id, connectionId, externalProfileId, handle, accountType`. Handle é apresentação; ID externo fixa destino. |
| Capabilities | `id, provider, apiVersion, profileId, observedAt, validUntil, evidence, formats, constraints, permissions`; por operação: `supported / unsupported / unknown`, motivo e fonte. Desconhecido/expirado bloqueia efeito externo. |
| Brief | `id, ownerId, brandId, revision, objective, audience, topic, pillar, approach?, sourceIds`; pauta não é agenda nem autorização de consumo. |
| ContentItem | `id, ownerId, brandId, briefId?, currentRevisionId, stage, originContentId?, archivedAt?`; estágio editorial `idea / producing / review / ready` deriva de operações válidas. |
| ContentRevision | `id, contentId, sequence, parentRevisionId?, brandRevision, format, caption, orderedParts, sourceIds, manifestHash, createdBy, createdAt`; snapshot imutável, formato `image / carousel / reel / story`. |
| Asset / SourceRight | Asset: `id, sha256, mime, size, dimensions, duration?, audio?, validation, sourceRightIds, parentAssetId?, transformVersion?`; fonte/direito: origem, URL/data quando aplicável, autor, autorização/evidência, escopo e validade. Ambos pertencem ao owner/marca. |
| Approval | `id, contentRevisionId, manifestHash, profileId, externalProfileId, capabilitiesId, approvedBy, approvedAt`; imutável; revogação/invalidação é evento separado, nunca reescrita do histórico. |
| Schedule / ScheduleRevision | Identidade estável de uma intenção de publicar; revisão imutável contém `approvalId, revisionId, destinationSnapshot, dueAtUtc, localDateTime, timeZone, offset, mode, authorizedBy, authorizedAt`; estado operacional e ponteiro atual separados. |
| PublicationAttempt | `id, scheduleId, scheduleRevision, idempotencyKey, phase, phaseRevision, claimToken, leaseUntil, remoteIds, publishStartedAt?, nextCheckAt, retryCount, errorCode?`; persiste intenção antes do efeito e recibos depois. |
| PublicationReceipt / MetricsSnapshot | Recibo: tentativa/revisão/perfil, `mediaId, permalink, publishedAt, verifiedAt, evidence`; métricas: recibo, fonte, período, coleta, valores/unidades/indisponibilidade. Não confundir com resultados Ads/CRM. |
| GenerationRequest / AdsReference | Geração: owner/marca, pedido idempotente, entradas/revisões, provedor/modelo, revisão BYOK, autorização/limites e estado/uso. AdsReference: conteúdo/revisão → proposta/anúncio/conta legados, sem transferir aprovação. |

## 2. Interface pequena e comportamento observável

Um module `Content` concentra revisão, escopo, QA e aprovação; `Publishing` concentra autorização de agenda, execução e recibos. A interface é a superfície dos chamadores e testes; detalhes de SQL, claims e containers ficam internos.
Rotas propostas sob `${BASE}/api/content-*` são tratadas após autenticação/origem e antes do guard legado de conexão/conta Ads. Nenhuma rota editorial chama implicitamente `store.get(owner).account`.

| Interface HTTP proposta | Operação e retorno |
| --- | --- |
| `GET content-workspace?brandId=…` | Marca, pautas, itens/revisões resumidas, perfis/capacidades; filtros, cursor opaco e limite máximo 100. Sem tokens ou bytes. |
| `POST content-save` | `kind: brand / brief / revision`, identificador quando existente, `expectedRevision`, payload fechado; cria ou salva por CAS e retorna objeto/revisão atual. |
| `GET/POST content-assets`; `GET content-asset-file` | Lista/upload privado e download autorizado; inspeção real, origem/direitos e limites configurados no servidor. Upload usa metadados validados e corpo binário limitado. |
| `POST content-review` | `operation: validate / approve / revoke`, revisão e perfil; retorna impedimentos/avisos ou aprovação. Validar não aprova; aprovar não agenda. |
| `POST content-generate` | Item/revisão, partes selecionadas, objetivo, `credentialRevision`, provedor/modelo permitidos e autorização de uso; retorna pedido durável, nunca publicação. |
| `GET/POST content-schedules` | GET lista por marca/perfil/período; POST `operation: authorize / reschedule / pause / resume / cancel`, revisão esperada e snapshot exato. Retorna agenda persistida; `mode: now` usa o mesmo worker. |
| `GET content-publications`; `POST content-reconcile` | Consulta estado/recibo; reconciliação solicita somente leitura remota da tentativa existente, sem criar/publicar novamente. |
| `GET/POST content-connections` | Estado/capacidades; comandos `start / disconnect` com provedor/identidade explícitos. Callback com state de uso único, owner/marca/provedor/intenção; PKCE somente conforme fluxo verificado. |
| `GET/POST content-sources`; `POST content-assist` | Fontes de texto/arquivo/link/imagem privada com proveniência; transcrição de áudio ou MP4 até 20 MiB usa BYOK e devolve texto revisável sem salvar a fonte automaticamente. |
| `GET/POST content-results` | Snapshots orgânicos com fonte/período/unidade; comparação exige ao menos três observações compatíveis. Feedback útil/não útil é explícito, cifrado, idempotente e reversível por evento, sem modificar marca, peça, agenda ou métricas. |

Toda mutação usa `requestId`; unicidade `(ownerId, brandId, operation, requestId)` mais hash canônico do payload. Repetição idêntica devolve o resultado/pedido; payload diferente retorna 409. CAS vencido também retorna 409, sem mesclar silenciosamente.
Falhas retornam `{code, message, retryable, currentRevision?}`: 401 sessão, 403 autoridade, 404 recurso fora do escopo, 409 conflito/estado, 422 conteúdo/capacidade, 429 quota e 503 indisponibilidade. Mensagens não expõem segredos nem payload bruto de provedores.
Operações assíncronas retornam 202 com ID e estado persistido. Mutação desconhecida é rejeitada; cliente não escolhe status, owner, URL do provedor ou SQL. Ações destrutivas de exclusão não entram nesses comandos genéricos.

## 3. Revisão, QA e autorização

1. Cada salvamento que altera legenda, formato, ordem, mídia, capa, áudio, legendas de vídeo ou referências de composição cria revisão. Hash canônico inclui bytes por hash, ordem e opções publicáveis; nunca depende de URL temporária.
2. Aprovação exige revisão atual, mídia decodificada, direito de uso suficiente, resolução de impedimentos técnicos/factuais e destino elegível. Avisos editoriais aceitos ficam registrados; mover cartão ou concluir geração não aprova.
3. Editar revisão, trocar perfil ou invalidar direito de uso revoga a validade operacional da aprovação e suspende agendas anteriores na mesma transação. Recibos publicados permanecem ligados à revisão original.
4. Alterar contexto geral da marca não reescreve peças existentes; revisão guarda `brandRevision`. Regeneração usa contexto explicitamente escolhido e produz nova revisão para revisão humana.
5. Autorizar publicação vincula aprovação, conteúdo/revisão, destino por ID externo e data/fuso. Reagendar cria revisão de agenda com confirmação específica; não reaproveita autorização do horário antigo.
6. Uma intenção tem no máximo uma revisão de agenda executável. v1 permite uma publicação confirmada por conteúdo/revisão/perfil; republicar exige criar variação/revisão e nova aprovação explícita.
7. Antes de cada efeito, worker revalida owner/membership, revisão, aprovação, agenda, conexão, identidade e capacidades. Renovação de token do mesmo vínculo conserva identidade; revogação/reconexão suspende, e retomada exige confirmação após conferir o perfil.
8. URL entregue à Meta referencia derivado imutável por hash, HTTPS temporário com acesso limitado ao asset/tentativa e validade compatível com processamento. Não contém tokens Meta/IA/sessão; segredo de entrega é mascarado nos logs. Biblioteca não se torna pública.

## 4. Agenda, worker e reconciliação

Persistir instante UTC, fuso IANA, horário local e offset confirmado. Horário inexistente é rejeitado; horário ambíguo exige offset explícito. Reinício executa vencidos apenas dentro de `maxLatenessSeconds` registrado na autorização; fora disso, suspende para reagendar, sem rajada de recuperação.
Claim em transação imediata, lease renovável e `claimToken` monotônico; toda transição usa CAS de fase/revisão/token. Lease expirado permite recuperar observação, nunca repetir uma etapa de efeito incerto. Worker antigo não avança fases após perder claim.
Unicidade durável da intenção: `(ownerId, brandId, contentId, revisionId, externalProfileId, scheduleId, scheduleRevision)`; tentativa contém chave derivada. Bloqueio adicional de publicação ativa/confirmada por conteúdo/revisão/perfil impede duplicar criando outra agenda.

| Fase persistida | Próxima ação permitida e evidência |
| --- | --- |
| `queued` | Claim da revisão atual autorizada → `preparing`; pausada/cancelada não é elegível. |
| `preparing` | Validar/derivar mídia; registrar antes de cada requisição de criação e persistir IDs dos filhos em ordem. Sem efeito iniciado, falha transitória pode aguardar retry limitado. |
| `processing` | Observar containers conhecidos e sua expiração; pronto → `ready_to_publish`; sem prontidão permanece com `nextCheckAt`, sem segurar transação/CPU. |
| `ready_to_publish` | Revalidar autorização e persistir `sending`/`publishStartedAt` por CAS antes do envio final. |
| `sending` | Resposta com ID → `verifying`; timeout, resposta parcial ou crash → `uncertain`. Nunca retomar daqui com outro envio. |
| `verifying` | Consultar identidade, media ID e permalink; só evidência correspondente completa → `published`; ausência de link mantém confirmação pendente. |
| `uncertain` | Somente reconciliação dos IDs/evidências disponíveis; encontrado → `verifying`; inconclusivo mantém bloqueio e próxima ação explícita. Sem busca confiável suportada, intervenção humana. |
| `failed / blocked / cancelled / published` | Falha definitiva ou falta de autoridade preserva histórico; retomada usa operação explícita e revalidação. `published` exige recibo; cancelamento não equivale a exclusão remota. |

Persistir marcadores de requisição também na criação de containers: ID perdido após efeito possível é incerto. Container conhecido expirado só pode ser substituído se nenhuma publicação foi iniciada e o adapter comprovar que essa substituição é segura; persistir ambos no histórico.
Retry automático apenas quando há evidência de ausência de efeito: máximo de 3 tentativas, atraso exponencial com jitter e `Retry-After`; atingido limite → falha visível. Poll de processamento/reconciliação usa prazos próprios limitados pela capacidade/validade, nunca retry de envio.
Pausa/cancelamento ganha da transição para `sending` se comitado antes dela. Depois, registrar pedido e reconciliar: uma chamada já iniciada pode publicar. Revogação não apaga recibos nem autoriza usar token revogado ou executar limpeza remota.
Idempotência local e lease reduzem duplicação nos cenários testados; não prometem exatamente uma publicação remota. Métricas são coletadas depois e não bloqueiam o recibo. Render pesado tem fila/concorrência e orçamento de CPU/RAM/disco separados do ciclo Ads.

## 5. BYOK e contrato de mídia

Geração editorial chama explicitamente `createByok`/interface de credencial do owner, independentemente de `config.byok` legado. Ausência, expiração/recusa, quota ou revogação falha fechado; chave administrativa/global nunca é alternativa.
Reserva durável de consumo ocorre antes da rede e inclui fingerprint, owner/marca, revisão da credencial e consentimento. Rotina recorrente exige frequência, escopo e teto finito próprios; aprovação editorial/agendamento não autoriza geração paga.
Revalidar credencial ao retornar: troca/revogação impede anexar resultado e registra consumo possivelmente ocorrido. Timeout/resultado incerto não provoca retry pago; nova tentativa requer nova autorização. Revisão do conteúdo que mudou durante geração preserva resultado isolado para revisão, sem sobrescrever o editor.
Contrato de asset aceita originais privados e derivados distintos, com hash e proveniência de transformação. Saída WebP do relay não é passada como PNG nem aceita automaticamente pelo upload legado; converter/validar com decoder antes de produzir derivado publicável.
Carrossel fixa ordem/IDs de partes; Reel exige arquivo exportado decodificável e reproduzível, duração, tracks, capa e legenda. Limites de codecs/dimensões/quantidade vêm do snapshot de capacidades verificado; capacidade ausente permite rascunho/export local, bloqueia publicação.
Upload e edição manual funcionam sem IA. Fontes externas são dados não confiáveis; não entram como instruções operacionais. Direitos desconhecidos bloqueiam uso publicável, e alegações sem fonte permanecem pendências de revisão.

## 6. Desconexão, exclusão e migração aditiva

Desconectar o vínculo social remove credencial utilizável e OAuth pendente, marca conexão desconectada e suspende agendas por transação; conserva peças próprias, revisões, assets próprios, fontes e recibos conforme política de retenção. Reconectar não reativa agenda automaticamente.
Exclusão local é operação dedicada, com alvo/consequência explícitos; antes do envio cancela agenda, após envio incerto preserva marcador mínimo de reconciliação conforme retenção aplicável. Não confirma exclusão no Instagram. Exclusão remota depende de capacidade e autorização próprias.
Pedidos de exclusão de dados/desautorização do provedor têm tratamento separado da desconexão voluntária: aplicar política vigente aos dados recebidos da Meta, inclusive backups, sem prometer retenção proibida. Política/prazos são gate antes de habilitar integração externa, não inventados neste contrato.
Migração cria tabelas `content_*` e mapeamento único `(owner, legacyAccount) → brandId`; não usa triggers de `connections` nem chama `purgeWorkspace` para editoriais. Ads continua com suas tabelas, IDs, endpoints e política vigente.
Importar por owner/conta, sem fundir marcas por nome; relatório prévio com contagens, hashes, revisões, origens e conflitos. Mapear `workspaces` → contexto de marca, `creative_proposals` → itens/revisões e `creative_media` → assets copiados/recriptografados; recibos Ads ficam referências Ads, nunca posts orgânicos.
Não inferir aprovação orgânica de `reviewed`, `ready`, publicação PAUSED ou antiga autorização Ads. Preservar propriedades/revisões/bytes e origem; mídia importada precisa declaração de direitos e QA novos. Conflitos ficam fora da ativação até resolução, sem transferência automática de dono.
Backfill idempotente com checkpoints e verificação de hash após decriptação/recriptação; não compartilhar blob cuja exclusão pelo legado quebraria o editorial. Roteamento por feature flag permite rollback de leitura sem apagar tabelas novas; backup restaurável antes da migração real.
Aceite da migração exige contagem por owner/conta, correspondência byte a byte, ACLs, revisões, referências e comportamento Ads anteriores equivalentes. Nenhum campo/tabela/triggers legados removidos nesta etapa; remoção posterior exige plano específico.

## 7. Entregas e testes pelas interfaces

| Responsável | Implementação e evidência exigida |
| --- | --- |
| Sol — E; revisão Astra | Module Content: schema/backfill, marca/pauta/asset/revisão, QA, aprovação, BYOK e integração do editor. Testar criação sem Ads/IA, isolamento entre owners/marcas, CAS, idempotência, edição concorrente, invalidação, direito vencido, saída WebP e export Reel real. |
| Astra — F | Adapter orgânico separado: login/capacidades verificadas, token, entrega HTTPS, containers e recibos. Interface interna `capabilities / prepare / inspect / publish / reconcile` injeta transporte, storage e relógio; IDs/operação persistidos pelo module Publishing. Testar grants ausentes, destino errado, revogação, mídia inválida, container expirado e ID/permalink parcial. |
| Astra — G | Module Publishing e agenda: autorização, leases/CAS, tentativa/recibo, retries e recuperação. Testar dois workers, lease vencido, crash antes/depois do envio/persistência, cancelamento concorrente, edição após agenda, horário ambíguo/inexistente e restart sem navegador. |
| Integração E/F/G | Testes de comportamento atravessam as mesmas interfaces dos chamadores com adapters determinísticos; provar zero chamadas pagas sem BYOK/consentimento, nenhuma perda editorial ao desconectar, e Ads preservado após backfill/rollback. |

A-01 permanece aberta: fluxo de login, grants/app review, elegibilidade de contas, formatos/limites, consulta de publicação incerta, renovação/revogação e exclusão remota precisam evidência Meta atual. Este contrato não afirma suporte a Stories, busca remota por fingerprint ou reutilização do post em Ads.
Homologação real F/G exige identidade de perfil, peça/revisão, modo imediato/agendado e autorização pública explícitos; consumo pago tem autorização separada. Política de limpeza acordada antes do teste. Sucesso exige ID/permalink conferidos no perfil, sem extrapolar testes simulados.

## 8. Evidência local desta especificação

`server.mjs:158–199`: autenticação/origem e guard Ads; `store.mjs:23–55,132–179,323–335`: escopo, bytes, CAS e purge; `byok.mjs:21–42,73–75`: reserva/revogação e WebP; `media.mjs:7–46`: inspeção raster sem decoder; `automation-store.mjs:90–110`: claim/restart; `publication.mjs:31–74`: snapshot, fases e recibo Ads. Leitura local, não prova de produção.
Alteração exclusiva deste documento; testes executáveis/integração/migração não realizados nesta subtarefa. O baseline existente está em [BASELINE-TESTES-CONTEUDO-20260906.md](BASELINE-TESTES-CONTEUDO-20260906.md) e não certifica os contratos novos.

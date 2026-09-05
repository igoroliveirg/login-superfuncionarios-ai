# Publicação intelligence-v2 — 05/09/2026

Host verificado: `srv1901786`, acesso `imersao-ia-vps`. Serviço publicado:
`superfuncionarios-meta-ads:20260905-intelligence-v2`, container `sf-meta-ads`.
O Docker confirmou `running healthy` e o symlink current aponta para a release.
O serviço `member-area` não foi republicado.

Migrações 001 e 002 instaladas. CRM autorizado somente para o usuário ativo de
Igor e a conta Meta previamente verificada. Consulta sob papel authenticated
retornou relatório completo; conta diferente foi recusada. Papel sf_meta_worker
sem SELECT em member_access/auth.users. JWT restrito provisionado no arquivo
protegido; API HTTPS real confirmou membro ativo e recusou identidade inexistente.
Expiração registrada pelo provisionador: Unix `1796393410`; não há renovação
automática. Não armazenar JWT no repositório ou cliente.

Backup consistente SQLite e ambiente protegido preservados no servidor em
`/opt/meta-ads/pre-intelligence-v2`, acesso restrito. Release anterior preservada.
Recuperação automática de falha na ativação testada localmente em quatro casos.

Chrome autenticado confirmou a versão nova, os seis destinos, a conta Imersão
Super Funcionários, o período e investimento reais, a fila e as guardas BYOK:
sem chave própria, auditoria paga permanece bloqueada. Nenhuma geração paga,
publicação de anúncio ou ativação de regra foi feita neste rollout.

Ainda não é auditoria completa dos 66 requisitos nem paridade visual integral:
continuar conferência das seis telas, temas, CRM pela sessão real, worker,
identidade com plataforma principal e rastreabilidade Git/CI do pacote.

## Continuação v3 e disponibilidade recorrente

Release `20260905-intelligence-v3` publicada com reconhecimento exato de
`FacebookAds`. O catálogo SQL também considera nomes exatos registrados pela
integração Meta, preservando rejeição de aliases ambíguos. No recorte real de
29/08 a 04/09, quatro leads passaram a atribuídos; 46 permanecem sem vínculo
resolvido (31 sem origem, 13 sem campanha, dois não mapeados). Não houve alteração
de cadastros. Regressão JS e banco PostgreSQL isolado passaram.

Worker habilitado após verificar zero regras na base. Container saudável,
`META_AUTOMATIONS_ENABLED=1` e credencial restrita presente. Nenhuma regra criada
ou ativada. Ainda falta provar uma ocorrência autorizada real; disponibilidade
do processo não equivale à execução comercial.

Chrome autenticado: galeria exibiu 95 anúncios reais, filtros e comparação;
Estúdio renderizou contexto, proposta e aviso de chave própria obrigatória.
Capturas da galeria e Estúdio foram inspecionadas visualmente em tema claro.
Não houve consumo OpenAI. A falta de chave do usuário é uma dependência visível,
não autorização para usar a chave do administrador.

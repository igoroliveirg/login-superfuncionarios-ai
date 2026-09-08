# Execução de Conteúdo — 06/09/2026

Escopo: SPEC-CONTEUDO-ORGANICO e os 20 tickets aprovados para execução na conversa.
Branch atual: feat/meta-ads-integration-20260904. Base de revisão: 6e217dc,
selecionada sob autorização do usuário para decisões técnicas. Nenhum deploy, consumo pago, OAuth novo ou post
público autorizado por este documento.

## Roteamento por custo e qualidade

Orientação consultada: https://developers.openai.com/api/docs/guides/latest-model?model=gpt-5.6
Terra para tarefas delimitadas, Sol para editor e geração, Astra para efeitos
externos/concorrência e revisão de riscos. Não há medição de custo monetário por
ticket nesta sessão; a alocação é inicial e escala por dificuldade evidenciada.
Testes determinísticos usam Node, não modelos nem provedores pagos.

| Ticket | Entrega | Depende | Executor preferido | Estado |
| --- | --- | --- | --- | --- |
| 01 | Marca/pauta integrada sem Ads/IA | — | Terra high backend; Sol medium UI | CRUD/API e QA visual local verificados |
| 02 | Memória editorial versionada | 01 | Terra high reutilizado; Sol medium UI | Histórico/edição verificados em API e UI; sem aprendizado automático |
| 03 | Materiais privados e procedência | 01 | Terra high armazenamento; Sol medium UI; integrador decoder/HTTP | Upload/preview privado e direitos pendentes verificados; limites testados |
| 04 | Editor de imagem e exportação | 03 | Sol medium UI; Terra high QA; integrador HTTP/manifesto | Persistência, reabertura, versões e desfazer verificados localmente; revisão final pendente |
| 05 | Editor de carrossel | 04 | Sol medium UI; Terra high QA | Ordem e formato persistidos em QA local; revisão final pendente |
| 06 | Texto BYOK e edição parcial | 02,04 | Integrador; Sol UI; Astra revisão | API/UI integradas; versão, revogação, retomada e cobrança única testadas |
| 07 | Documentos e links como fontes | 03 | Terra high; Sol UI | TXT/MD/CSV e HTTPS limitado, fontes privadas versionadas; API e QA local |
| 08 | Transcrição revisável | 03,06 | Terra high; Sol UI | BYOK, texto revisável e salvamento separado; provedor simulado nos testes |
| 09 | Pautas fundamentadas | 06,07 | Terra high; Sol UI | Fontes selecionadas, contexto real, modo determinístico/IA opcional, repetição exata sinalizada |
| 10 | Imagens contextualizadas | 04,07 | Terra high; Sol UI | Busca na biblioteca privada e ausência explícita; sem busca externa automática |
| 11 | Imagens BYOK | 04,06 | Terra high; Sol UI | Roteiro atual aprovado, normalização/decoder, asset privado e adoção manual |
| 12 | Revisão narrativa e preferências | 05,06 | Terra high; Sol UI | Sugestões locais por trecho; preferência aceita/revertida cria versão de marca |
| 13 | Conexão e capacidades Instagram | 01 | Astra high; Terra OAuth; integrador | Provider oficial e callback implementados; ativação/homologação reais pendentes |
| 14 | Aprovação de revisão e perfil | 05,13 | Astra high; Sol UI | API/UI integradas com manifesto, fontes, perfil e invalidação; verificação Meta pendente |
| 15 | Publicação de imagem verificável | 14 | Astra high; integrador | Pipeline SQLite/JPEG/delivery real com Meta simulada; publicação real não executada |
| 16 | Publicação de carrossel | 15 | Astra high | Filhos/parent/recibo e reconciliação testados; homologação real pendente |
| 17 | Agenda durável | 15 | Astra high; integrador; Sol UI | Planejar, autorizar, pausar, cancelar, reagendar, worker com lease; desativado por padrão |
| 18 | Resultados orgânicos | 15 | Astra high; Sol UI | Coletor read-only e snapshots; lifetime não finge janela histórica exata |
| 19 | Recomendações fundamentadas | 09,18 | Astra high; Sol UI | Amostra, hipótese e dados insuficientes explícitos; sem vencedores inventados |
| 20 | Cópia explícita para Ads | 05 | Terra high; Sol UI | Proposta manual/idempotente no módulo existente; sem aprovação ou publicação transferidas |

## Invariantes e teste

Interface principal: servidor autenticado real, banco temporário real, substitutos
somente para provedores externos/identidade/relógio; UI como complemento. Em cada
incremento, registrar teste vermelho antes da alteração e verde depois.
Suite completa ao final; falha ou execução incompleta não prova aprovação.

Estado inicial confirmado: os 19 testes existentes do núcleo editorial e do
adaptador Instagram passaram. Adaptador orgânico continua sem escrita; não
confundir consulta, testes ou documentação com publicação pronta.
Preservar alterações anteriores e excluir arquivos operacionais alheios do commit.
Não criar outra aplicação, reativar cron ou usar credenciais globais.

## Verificação desta etapa

- Navegador local 4224 usa o componente da plataforma, API e SQLite reais em
  ambiente temporário; identidade externa fictícia. Não é evidência de produção.
- Marca e pauta, edição/histórico da marca, upload privado e reabertura de imagem
  foram conferidos. Imagem de teste sem direitos confirmados continua não publicável.
- Revisão 2 preservou texto/legenda; restaurar a revisão 1 criou a revisão 3;
  carrossel retrato com ordem invertida foi salvo e reaberto na revisão 4.
- Temas claro/escuro inspecionados; largura móvel 390 px sem overflow horizontal.
- Regressão de input sem focus corrigida: Desfazer restaura o texto anterior no
  navegador e em teste comportamental, preservando o campo durante digitação.
- Suíte Node completa terminou com exit 0; suíte Python: 8 testes aprovados.
  Correções posteriores exigem regressão focada. Isso não conclui os 20 tickets.
- Build Docker Node 22 Alpine e decodificação PNG real com Sharp verificados,
  sem rede no teste do container. Sem deploy, commit, OAuth, consumo pago ou post.
- Revisão formal usa a base autorizada 6e217dc; docs/agents/issue-tracker.md não
  existe neste checkout. Tickets e spec permanecem locais, não issues criadas.
- Auditoria técnica independente encontrou e corrigiu dois P2: revalidação de
  upload após revogação e rejeição de APNG. Regressões finais: 17/17 testes focados.

## Integração final em andamento

- Corrigidas corridas de revogação em geração, validação de chave e salvamento
  editorial. Reautenticação não consome a quota HTTP novamente.
- Recuperação de geração só muda intents expirados (5 minutos) para incertos;
  abrir outra instância não interrompe uma geração viva. Nunca repetir consumo.
- Delivery é HTTPS temporário, opaco, escopado e revogável; não é biblioteca pública.
- Worker e OAuth só são habilitados por configuração explícita do servidor e
  evidência por perfil/operação. Nenhuma evidência viva foi inventada nesta execução.
- Este quadro registra implementação, não certifica todos os critérios de pronto:
  revisão final, QA consolidada, homologação externa e rollout têm estados próprios.

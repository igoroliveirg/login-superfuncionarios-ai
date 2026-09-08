# OpenAI individual — publicado

Estado: publicado e ativado em 05/09/2026 no release `20260905-byok-v1`, nos serviços `member-area` e `sf-meta-ads`. Sem teste pago e sem credenciais reais cadastradas por esta operação.

## Experiência e cobrança

Em `/integracoes/meta/credenciais/`, um membro ativo conecta uma chave do seu próprio projeto OpenAI, confirma a custódia e a cobrança, configura limites e pode substituir/remover a chave. Não precisa conectar a Meta para configurar OpenAI ou usar a Super IA. A gestão de anúncios continua exigindo a conexão Meta separada.

A cobrança é feita diretamente pela OpenAI à conta da chave fornecida. Não há assinatura, carteira, checkout, Stripe, revenda de tokens ou fatura emitida pela SuperFuncionários. O vínculo da chave à conta é declarado pelo usuário; o teste de modelo não prova identidade do titular, saldo ou autorização para imagens.

Texto: `gpt-4.1-mini`. Imagem: `gpt-image-2`, qualidade medium. Defaults: 20 solicitações de texto e 3 de imagem por dia UTC. Usuário pode configurar 1–200 textos e 0–20 imagens. Limite zero desativa imagens. A configuração é compartilhada entre a Super IA e os anúncios, não entre pessoas.

## Segurança

- AES-256-GCM com AAD `ai:<user id>:openai`, usando a chave de armazenamento protegida do serviço. Nenhuma chave em resposta de API, log, navegador persistente ou código cliente. Entrada password apagada imediatamente após envio.
- Identidade exclusivamente pelo bearer validado no Supabase; exige e-mail confirmado e member_access ativo. IDs de terceiros no payload não mudam o proprietário.
- POST exige origem exata, corpo limitado e consentimento. GET é read-only e não devolve chave. Compare-and-swap impede uma aba antiga de substituir/remover uma conexão mais nova.
- Consulta de validação somente a GET `/v1/models/gpt-4.1-mini`, sem geração. Erros e recusas sanitizados. Chave restrita sem permissão de leitura do modelo precisa dessa permissão para passar na validação.
- Geração só para três endpoints fixos OpenAI; redirects proibidos, limites de resposta e timeout. Relay não aceita URL, modelo arbitrário, ferramentas ou image URL de usuário.
- Super IA usa AsyncLocalStorage por requisição e encaminha somente a identidade autenticada ao serviço. Nunca recebe a chave em resposta. BYOK configurado não recorre à chave global nem ao Codex se falhar.
- Na geração de anúncios, um provedor é criado por usuário a cada requisição. Revisão da credencial faz parte da política de consentimento; trocar a chave invalida a aprovação antiga.
- Contadores reservados em transação antes de enviar ao provedor, por usuário/tipo/dia, sem reset por desconexão ou troca da chave. Até duas chamadas pendentes por usuário e oito no serviço. IDs repetidos no relay são recusados sem repetir a chamada.
- Revogação impede novas chamadas. Uma chamada já enviada pode ser cobrada; o resultado não é retornado se a revisão da chave mudou. Uma falha/timeout não é automaticamente repetida pelo transporte. A Super IA pode fazer sua repescagem de qualidade existente, que conta como nova solicitação.

## Uso e limites

O histórico mostra horário, tipo, resultado e tokens informados pelo provedor. Tentativas com resultado incerto contam conservadoramente. Não é uma fatura, não mede uso fora da plataforma e não garante teto em dinheiro. O custo oficial deve ser visto no painel OpenAI.

As tabelas `user_ai_credentials` e `user_ai_usage` são aditivas. Remover a chave mantém o histórico/contadores e não revoga a chave na OpenAI. Backups protegidos podem conter versões antigas; a interface informa a necessidade de revogar no provedor para invalidação definitiva. A política de retenção dos backups não foi alterada.

## Contrato de publicação e rollback

Antes de ativar: preservar snapshot consistente do SQLite e imagem anterior; publicar juntos `api/super-ai.js`, `api/lib/user-ai.js`, `super-ai.js` e o sidecar atualizado. Manter demais arquivos do release principal atual; não substituir a plataforma inteira por um checkout antigo. Confirmar caminhos e imagens vivos antes do deploy.

Executado por `release-byok.py`: patch por âncoras sobre a imagem publicada, preservando diagnóstico e anexos existentes; cache do JS atualizado; snapshot `/opt/meta-ads/data/before-20260905-byok-v1.sqlite`; ambiente canônico atualizado sem chaves globais. Script de uso único, não repetir em outro release. O relay aceita anexos inline limitados (5 arquivos, 8 MB por arquivo, 20 MB somados), rejeita URLs externas e preserva as funções existentes da Super IA.

Configuração necessária, sem qualquer chave OpenAI global:

- sidecar: `META_BYOK_ENABLED=1`;
- member-area: `SUPER_AI_BYOK_URL=http://sf-meta-ads:4186/integracoes/meta/api`;
- ambos: `PLATFORM_PERSONAL_AI_BLOCKED=1`, `SUPER_AI_LOCAL_CODEX=0`;
- preservar `META_AI_ENABLED=0`, `META_AI_IMAGES_ENABLED=0` e ausência de `OPENAI_API_KEY`/`META_AI_OPENAI_KEY`.

Smoke pós-release: membro sem chave recebe indisponível/403; Minha OpenAI abre sem Meta; usuário insere sua chave pela interface; confirmação paga deve partir desse usuário. Não cadastrar chave do Igor automaticamente. Rollback desativa BYOK e preserva o bloqueio global e as tabelas aditivas.

## Evidência e limites de validação

Testes exercitam criptografia e troca de ciphertext entre usuários, revogação, CAS, cotas, ausência de fallback, bloqueio CSRF/membro, IDs forjados, concorrência request-scoped e geração HTTP de anúncios com provedor simulado. Browser local validou salvar/remover chave fictícia, campo limpo, temas e layout móvel. Nenhuma chamada real à OpenAI, cobrança ou configuração de conta externa foi realizada.

No release: 271 testes, 270 passaram, zero falhas e um TODO preexistente. Ambos os containers saudáveis com tag `20260905-byok-v1`; comunicação member-area → sidecar HTTP 200; credenciais sem autenticação HTTP 401. Chrome autenticado confirmou “Nenhuma chave conectada”, contadores zerados, formulário de chave própria e Super IA com Enviar/opções de geração desativados. Anexos e novo diagnóstico preservados na interface real. Cadastro com chave real e geração paga dependem do próprio usuário; não foram testados em produção. Problema anteriormente observado na integração de Resultados no CRM permanece fora deste release.

Fontes oficiais consultadas: [projetos, chaves e orçamento](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform), [segurança de chaves](https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety). Não se promete bloqueio financeiro com base apenas nos alertas de orçamento do provedor.

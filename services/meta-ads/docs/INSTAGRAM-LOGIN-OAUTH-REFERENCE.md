# Instagram Login OAuth — referência de protocolo

Consulta em 06/09/2026, sem autenticação, alteração de aplicativo ou chamada à Meta.

O adaptador `content-instagram-oauth.mjs` implementa exclusivamente **Instagram API with Instagram Login**. Ele não reutiliza Facebook Login: a coleção oficial distingue o fluxo Instagram Login, seus escopos `instagram_business_*` e o host `graph.instagram.com` do fluxo Facebook Login, que usa Página e `graph.facebook.com`. A coleção também limita o público a contas profissionais Business ou Creator e lista `instagram_business_basic` e `instagram_business_content_publish` como permissões desse fluxo. [Instagram API — coleção oficial Meta](https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api)

Configuração de servidor exigida quando o gate for habilitado:

```js
createInstagramLoginOAuth({
  enabled: true,
  appId: process.env.INSTAGRAM_LOGIN_APP_ID,
  appSecret: process.env.INSTAGRAM_LOGIN_APP_SECRET,
  callbackUrl: 'https://host-controlado/exato/callback',
  scopes: ['instagram_business_basic'],
  evidence: {
    id: 'identificador-imutavel-da-verificacao',
    apiVersion: 'vNN.0',
    source: 'https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/business-login',
    observedAt: 0,
    validUntil: 0
  }
});
```

`enabled` permanece falso por padrão. `evidence` precisa ser substituída por uma verificação operacional recente antes de registrar o provider no `ContentSocial`; o módulo não declara capacidades de leitura, reconciliação ou escrita. Troca de token usa HTTPS fixo, redirects bloqueados e resposta limitada. A inspeção aceita apenas perfil profissional `BUSINESS` ou Creator (incluindo a variante compatível de resposta `MEDIA_CREATOR`, normalizada para `CREATOR`) e registra somente concessões efetivamente retornadas pelo provedor. Como a resposta normal de permissões pode trazer somente `permission` e `status`, uma concessão concedida sem `expires_at` é limitada pela expiração conhecida do token e por `evidence.validUntil`; ela nunca recebe validade indefinida. Nenhum token, segredo ou URL de callback real pertence a este documento.

O endpoint de documentação oficial da Meta retornou HTTP 429 nesta consulta; por isso a referência navegável acima é a coleção oficial `meta/instagram` no Postman, que aponta para a documentação da Meta e descreve a separação entre os dois fluxos.

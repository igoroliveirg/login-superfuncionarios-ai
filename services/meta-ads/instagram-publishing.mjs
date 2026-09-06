// Read-only organic adapter. The resolver, never HTTP input, supplies credentials,
// capability evidence and persisted attempt/destination bindings. See progress doc.
const BINDING = ['ownerId', 'brandId', 'profileId', 'externalProfileId', 'connectionId', 'credentialRevision', 'provider'];
const PROVIDERS = {
  instagram_login: {host: 'https://graph.instagram.com', basic: ['instagram_business_basic'], publish: 'instagram_business_content_publish'},
  facebook_login: {host: 'https://graph.facebook.com', basic: ['instagram_basic', 'pages_read_engagement'], publish: 'instagram_content_publish'},
};
const STATUS = {IN_PROGRESS: 'processing', FINISHED: 'ready_to_publish', PUBLISHED: 'verifying', ERROR: 'failed', EXPIRED: 'expired'};
const id = value => typeof value === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(value);
const remoteId = value => typeof value === 'string' && /^\d{1,30}$/.test(value);
const fresh = (value, at) => Number.isSafeInteger(value) && value > at;

export class InstagramPublishingError extends Error {
  constructor(code, status, message, retryable = false) {
    super(message); this.name = 'InstagramPublishingError';
    this.code = code; this.status = status; this.retryable = retryable;
  }
}
const fail = (code, status, message, retryable) => { throw new InstagramPublishingError(code, status, message, retryable); };
const blockedWrite = () => fail('INSTAGRAM_WRITES_DISABLED', 503, 'Preparação e publicação no Instagram ainda não foram habilitadas.');

export function createInstagramPublishing({resolveContext, transport, now = Date.now, apiVersion} = {}) {
  if (typeof resolveContext !== 'function' || typeof transport !== 'function' || typeof now !== 'function' || !/^v\d{1,3}\.0$/.test(apiVersion || ''))
    fail('INSTAGRAM_CONFIGURATION', 503, 'Configure o contexto, o transporte e a versão verificada da integração.');

  async function resolve(scope, attemptId) {
    if (!scope || !['ownerId', 'brandId', 'profileId'].every(key => id(scope[key])) || (attemptId !== undefined && !id(attemptId)))
      fail('INSTAGRAM_SCOPE', 404, 'Perfil ou tentativa não disponível neste espaço.');
    let context;
    try { context = structuredClone(await resolveContext({ownerId: scope.ownerId, brandId: scope.brandId, profileId: scope.profileId}, attemptId)); }
    catch { fail('INSTAGRAM_CONTEXT_UNAVAILABLE', 503, 'Não foi possível verificar o vínculo social.'); }
    if (!context || !['ownerId', 'brandId', 'profileId'].every(key => context[key] === scope[key]) ||
        !BINDING.every(key => id(context[key])) || !remoteId(context.externalProfileId))
      fail('INSTAGRAM_SCOPE', 404, 'Perfil ou tentativa não disponível neste espaço.');
    if (attemptId !== undefined) {
      const attempt = context.attempt;
      if (!attempt || attempt.id !== attemptId || !BINDING.every(key => attempt[key] === context[key]) || !id(attempt.contentRevisionId))
        fail('INSTAGRAM_DESTINATION_MISMATCH', 409, 'A tentativa não corresponde ao vínculo e ao destino atuais.');
      for (const key of ['containerId', 'mediaId']) {
        if (attempt[key] != null && !remoteId(attempt[key])) fail('INSTAGRAM_REMOTE_ID', 409, 'O identificador persistido da tentativa é inválido.');
      }
    }
    return context;
  }

  function validate(context, operation) {
    const at = now(), provider = Object.hasOwn(PROVIDERS, context.provider) ? PROVIDERS[context.provider] : null, snapshot = context.capabilities;
    if (!Number.isSafeInteger(at)) fail('INSTAGRAM_CLOCK', 503, 'Não foi possível verificar o horário da integração.');
    if (!provider || !['BUSINESS', 'CREATOR'].includes(context.accountType))
      fail('INSTAGRAM_PROFILE_UNSUPPORTED', 422, 'Fluxo ou tipo de perfil sem capacidade comprovada.');
    if (context.status !== 'connected' || typeof context.token !== 'string' || !/^[A-Za-z0-9._~+\/=-]{1,8192}$/.test(context.token) || !fresh(context.expiresAt, at))
      fail('INSTAGRAM_CONNECTION_EXPIRED', 409, 'Reconecte o perfil para verificar a publicação.');
    if (!snapshot || !id(snapshot.id) || !BINDING.every(key => snapshot[key] === context[key]) || snapshot.apiVersion !== apiVersion ||
        !Number.isSafeInteger(snapshot.observedAt) || snapshot.observedAt > at || !fresh(snapshot.validUntil, at) || snapshot.validUntil <= snapshot.observedAt)
      fail('INSTAGRAM_CAPABILITIES_STALE', 422, 'As capacidades deste vínculo precisam ser verificadas novamente.');
    const capability = snapshot.operations?.[operation];
    if (capability?.status !== 'supported' || !id(capability.evidenceId))
      fail('INSTAGRAM_CAPABILITY_UNVERIFIED', 422, 'Esta leitura ainda não tem capacidade comprovada para o perfil.');
    const required = [...provider.basic, ...(operation === 'inspect' ? [provider.publish] : [])];
    if (!required.every(name => context.grants?.[name]?.status === 'granted' && fresh(context.grants[name].expiresAt, at)))
      fail('INSTAGRAM_GRANTS_REQUIRED', 403, 'As permissões efetivas desta conexão estão ausentes ou expiradas.');
    return provider;
  }

  async function unchanged(scope, attemptId, original, operation) {
    const current = await resolve(scope, attemptId);
    validate(current, operation);
    if (!BINDING.every(key => current[key] === original[key]) || current.token !== original.token ||
        current.capabilities.id !== original.capabilities.id ||
        ['id', 'contentRevisionId', 'containerId', 'mediaId'].some(key => current.attempt?.[key] !== original.attempt?.[key]))
      fail('INSTAGRAM_CONTEXT_CHANGED', 409, 'O vínculo ou a tentativa mudou durante a consulta. Verifique novamente.');
  }

  async function get(scope, attemptId, context, operation, objectId, fields) {
    await unchanged(scope, attemptId, context, operation);
    const provider = validate(context, operation);
    const url = new URL(`${provider.host}/${apiVersion}/${objectId}`);
    url.searchParams.set('fields', fields);
    let response, data;
    try {
      response = await transport(url, {method: 'GET', headers: {Authorization: `Bearer ${context.token}`}, redirect: 'error', signal: AbortSignal.timeout(20_000)});
      data = await response.json();
    } catch { fail('INSTAGRAM_READ_UNAVAILABLE', 502, 'O Instagram não concluiu a consulta.', true); }
    if (!response.ok || data?.error) {
      if (response.status === 401 || data?.error?.code === 190) fail('INSTAGRAM_CONNECTION_EXPIRED', 409, 'Reconecte o perfil para verificar a publicação.');
      if (response.status === 403 || [10, 200].includes(data?.error?.code)) fail('INSTAGRAM_GRANTS_REQUIRED', 403, 'O Instagram não autorizou esta leitura.');
      if (response.status === 429 || [4, 17, 32, 613, 80004].includes(data?.error?.code)) fail('INSTAGRAM_RATE_LIMIT', 429, 'O Instagram limitou as consultas. Aguarde antes de verificar novamente.', true);
      fail('INSTAGRAM_READ_UNAVAILABLE', 502, 'O Instagram não concluiu a consulta.', true);
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) fail('INSTAGRAM_RESPONSE_INVALID', 502, 'O Instagram retornou uma resposta incompleta.');
    await unchanged(scope, attemptId, context, operation);
    return data;
  }

  async function container(scope, attemptId, context) {
    const containerId = context.attempt.containerId;
    if (!containerId) return {state: 'uncertain', reason: 'container_id_missing', receipt: null};
    const data = await get(scope, attemptId, context, 'inspect', containerId, 'id,status_code');
    if (data.id !== containerId || !Object.hasOwn(STATUS, data.status_code))
      fail('INSTAGRAM_RESPONSE_INVALID', 502, 'O Instagram retornou um container ou estado inesperado.');
    return {state: STATUS[data.status_code], containerId, statusCode: data.status_code, checkedAt: now(), receipt: null};
  }

  return {
    async capabilities(scope) {
      const context = await resolve(scope);
      const operations = {};
      for (const operation of ['inspect', 'reconcile']) {
        try { validate(context, operation); operations[operation] = {status: 'supported'}; }
        catch (error) {
          if (!(error instanceof InstagramPublishingError)) throw error;
          operations[operation] = {status: 'unknown', code: error.code};
        }
      }
      for (const operation of ['prepare', 'publish']) operations[operation] = {status: 'unsupported', code: 'INSTAGRAM_WRITES_DISABLED'};
      return {profileId: context.profileId, externalProfileId: context.externalProfileId, provider: context.provider, apiVersion, operations};
    },
    async prepare() { blockedWrite(); },
    async publish() { blockedWrite(); },
    async inspect(scope, attemptId) {
      if (!id(attemptId)) fail('INSTAGRAM_SCOPE', 404, 'Perfil ou tentativa não disponível neste espaço.');
      const context = await resolve(scope, attemptId);
      validate(context, 'inspect');
      return container(scope, attemptId, context);
    },
    async reconcile(scope, attemptId) {
      if (!id(attemptId)) fail('INSTAGRAM_SCOPE', 404, 'Perfil ou tentativa não disponível neste espaço.');
      const context = await resolve(scope, attemptId);
      validate(context, 'reconcile');
      if (!context.attempt.mediaId) {
        const observation = await container(scope, attemptId, context);
        // Even PUBLISHED cannot tell us which media object belongs in the receipt.
        return {...observation, state: 'uncertain', reason: 'media_id_missing', nextAction: 'recover_persisted_media_id'};
      }
      const identity = await get(scope, attemptId, context, 'reconcile', context.externalProfileId, 'id');
      if (identity.id !== context.externalProfileId) fail('INSTAGRAM_DESTINATION_MISMATCH', 409, 'A identidade remota não corresponde ao perfil da tentativa.');
      const media = await get(scope, attemptId, context, 'reconcile', context.attempt.mediaId, 'id,owner,permalink,timestamp');
      if ((media.id != null && media.id !== context.attempt.mediaId) || (media.owner?.id != null && media.owner.id !== context.externalProfileId))
        fail('INSTAGRAM_DESTINATION_MISMATCH', 409, 'A mídia remota não corresponde ao destino da tentativa.');
      let permalink;
      try {
        const url = new URL(media.permalink);
        if (url.protocol === 'https:' && ['www.instagram.com', 'instagram.com'].includes(url.hostname) && !url.port && !url.username && !url.password && !url.search && !url.hash && !url.href.includes(context.token) && /^\/(p|reel|tv)\/[A-Za-z0-9_-]+\/$/.test(url.pathname)) permalink = url.href;
      } catch { /* Missing or malformed link is incomplete evidence, never publication. */ }
      const publishedAt = typeof media.timestamp === 'string' && /T.*(?:Z|[+-]\d{2}:?\d{2})$/.test(media.timestamp) ? Date.parse(media.timestamp) : NaN;
      if (media.id !== context.attempt.mediaId || media.owner?.id !== context.externalProfileId || !permalink || !Number.isFinite(publishedAt) || publishedAt > now())
        return {state: 'verifying', reason: 'receipt_incomplete', mediaId: context.attempt.mediaId, receipt: null};
      return {state: 'published', receipt: {
        attemptId, contentRevisionId: context.attempt.contentRevisionId, ownerId: context.ownerId, brandId: context.brandId,
        profileId: context.profileId, externalProfileId: context.externalProfileId, mediaId: media.id, permalink,
        publishedAt: new Date(publishedAt).toISOString(), verifiedAt: new Date(now()).toISOString(),
        evidence: {provider: context.provider, apiVersion, capabilitiesId: context.capabilities.id, method: 'GET', ownerVerified: true},
      }};
    },
  };
}

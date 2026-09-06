import test from 'node:test';
import assert from 'node:assert/strict';
import {createInstagramPublishing, InstagramPublishingError} from '../instagram-publishing.mjs';

const at = Date.parse('2026-09-06T12:00:00Z');
const scope = {ownerId: 'owner-a', brandId: 'brand-a', profileId: 'profile-a'};
const binding = {...scope, externalProfileId: '17840001', connectionId: 'connection-a', credentialRevision: '1', provider: 'instagram_login'};
const secret = 'fixture-private-token';

function setup() {
  let clock = at;
  const calls = [];
  const context = {
    ...binding, status: 'connected', accountType: 'BUSINESS', token: secret, expiresAt: at + 60_000,
    grants: Object.fromEntries(['instagram_business_basic', 'instagram_business_content_publish', 'instagram_basic', 'instagram_content_publish', 'pages_read_engagement']
      .map(name => [name, {status: 'granted', expiresAt: at + 60_000}])),
    capabilities: {
      ...binding, id: 'snapshot-a', apiVersion: 'v26.0', observedAt: at - 1000, validUntil: at + 60_000,
      operations: {inspect: {status: 'supported', evidenceId: 'container-evidence'}, reconcile: {status: 'supported', evidenceId: 'media-owner-evidence'}},
    },
    attempt: {...binding, id: 'attempt-a', contentRevisionId: 'revision-a', containerId: '17900001', mediaId: '18000001'},
  };
  const responses = {
    '17840001': {id: '17840001'},
    '17900001': {id: '17900001', status_code: 'FINISHED'},
    '18000001': {id: '18000001', owner: {id: '17840001'}, permalink: 'https://www.instagram.com/p/Test123_/', timestamp: '2026-09-06T11:59:00+0000'},
  };
  const options = {
    apiVersion: 'v26.0', now: () => clock,
    resolveContext: async () => context,
    transport: async (url, request) => { calls.push({url, request}); return Response.json(responses[url.pathname.split('/').at(-1)]); },
  };
  return {context, responses, calls, options, advance: milliseconds => { clock += milliseconds; }, adapter: () => createInstagramPublishing(options)};
}

const rejectsCode = (operation, code) => assert.rejects(operation, error => error instanceof InstagramPublishingError && error.code === code && !JSON.stringify(error).includes(secret));

test('writes are disabled unconditionally, even with claimed capability and valid grants', async () => {
  const s = setup();
  s.context.capabilities.operations.publish = {status: 'supported', evidenceId: 'not-approval'};
  const adapter = s.adapter();
  const capabilities = await adapter.capabilities(scope);
  assert.equal(capabilities.operations.inspect.status, 'supported');
  assert.equal(capabilities.operations.publish.status, 'unsupported');
  assert.equal(JSON.stringify(capabilities).includes(secret), false);
  s.options.resolveContext = () => { throw new Error('must not resolve'); };
  for (const method of ['prepare', 'publish']) await rejectsCode(() => s.adapter()[method](scope, 'attempt-a'), 'INSTAGRAM_WRITES_DISABLED');
  assert.equal(s.calls.length, 0);
});

test('missing, revoked, expired or Ads-only grants block container reads before transport', async () => {
  for (const grant of [undefined, {status: 'declined', expiresAt: at + 1000}, {status: 'granted', expiresAt: at}, {status: 'granted', expiresAt: null}]) {
    const s = setup();
    s.context.grants.instagram_business_content_publish = grant;
    await rejectsCode(() => s.adapter().inspect(scope, 'attempt-a'), 'INSTAGRAM_GRANTS_REQUIRED');
    assert.equal(s.calls.length, 0);
  }
  const s = setup(); s.context.grants = {ads_management: {status: 'granted', expiresAt: at + 1000}};
  await rejectsCode(() => s.adapter().reconcile(scope, 'attempt-a'), 'INSTAGRAM_GRANTS_REQUIRED');
  assert.equal(s.calls.length, 0);
});

test('snapshot binding, version, validity and evidence must be current', async () => {
  for (const patch of [null, {validUntil: at}, {observedAt: at + 1}, {apiVersion: 'v25.0'}, {profileId: 'other'}, {externalProfileId: '999'}, {credentialRevision: '2'}]) {
    const s = setup();
    s.context.capabilities = patch === null ? null : {...s.context.capabilities, ...patch};
    await rejectsCode(() => s.adapter().inspect(scope, 'attempt-a'), 'INSTAGRAM_CAPABILITIES_STALE');
    assert.equal((await s.adapter().capabilities(scope)).operations.inspect.status, 'unknown');
    assert.equal(s.calls.length, 0);
  }
  for (const capability of [undefined, {status: 'unknown'}, {status: 'supported'}]) {
    const s = setup(); s.context.capabilities.operations.inspect = capability;
    await rejectsCode(() => s.adapter().inspect(scope, 'attempt-a'), 'INSTAGRAM_CAPABILITY_UNVERIFIED');
    assert.equal(s.calls.length, 0);
  }
});

test('owner, brand, profile and persisted destination cannot be chosen across scope', async () => {
  for (const key of ['ownerId', 'brandId', 'profileId']) {
    const s = setup();
    await rejectsCode(() => s.adapter().inspect({...scope, [key]: 'other'}, 'attempt-a'), 'INSTAGRAM_SCOPE');
    assert.equal(s.calls.length, 0);
  }
  for (const key of ['ownerId', 'brandId', 'profileId', 'externalProfileId', 'connectionId', 'credentialRevision', 'provider', 'id']) {
    const s = setup(); s.context.attempt[key] = 'other';
    await rejectsCode(() => s.adapter().reconcile(scope, 'attempt-a'), 'INSTAGRAM_DESTINATION_MISMATCH');
    assert.equal(s.calls.length, 0);
  }
  const s = setup(); s.context.attempt.containerId = '123?access_token=leak';
  await rejectsCode(() => s.adapter().inspect(scope, 'attempt-a'), 'INSTAGRAM_REMOTE_ID');
  await rejectsCode(() => s.adapter().reconcile(scope), 'INSTAGRAM_SCOPE');
  assert.equal(s.calls.length, 0);
});

test('expired/disconnected tokens and unsupported profiles fail closed', async () => {
  for (const patch of [{expiresAt: at}, {status: 'revoked'}, {token: ''}, {token: 'header\r\ninjection'}]) {
    const s = setup(); Object.assign(s.context, patch);
    await rejectsCode(() => s.adapter().inspect(scope, 'attempt-a'), 'INSTAGRAM_CONNECTION_EXPIRED');
    assert.equal(s.calls.length, 0);
  }
  const s = setup(); s.context.accountType = 'PERSONAL';
  await rejectsCode(() => s.adapter().inspect(scope, 'attempt-a'), 'INSTAGRAM_PROFILE_UNSUPPORTED');
});

test('container states never produce a publication receipt, including PUBLISHED', async () => {
  for (const [status, state] of Object.entries({IN_PROGRESS: 'processing', FINISHED: 'ready_to_publish', ERROR: 'failed', EXPIRED: 'expired', PUBLISHED: 'verifying'})) {
    const s = setup(); s.responses['17900001'] = {id: '17900001', status_code: status, status: secret};
    const result = await s.adapter().inspect(scope, 'attempt-a');
    assert.equal(result.state, state); assert.equal(result.receipt, null); assert.equal(result.checkedAt, at);
    assert.equal(JSON.stringify(result).includes(secret), false);
    assert.equal(s.calls.length, 1);
  }
  for (const response of [{id: '999', status_code: 'FINISHED'}, {id: '17900001', status_code: 'NEW_STATUS'}, {status_code: 'FINISHED'}]) {
    const s = setup(); s.responses['17900001'] = response;
    await rejectsCode(() => s.adapter().inspect(scope, 'attempt-a'), 'INSTAGRAM_RESPONSE_INVALID');
  }
});

test('known exact media verifies remote identity and owner before returning a scoped receipt', async () => {
  const s = setup(); const result = await s.adapter().reconcile(scope, 'attempt-a');
  assert.equal(result.state, 'published');
  assert.equal(result.receipt.mediaId, '18000001');
  assert.equal(result.receipt.externalProfileId, binding.externalProfileId);
  assert.equal(result.receipt.contentRevisionId, 'revision-a');
  assert.equal(result.receipt.verifiedAt, '2026-09-06T12:00:00.000Z');
  assert.equal(result.receipt.publishedAt, '2026-09-06T11:59:00.000Z');
  assert.equal(result.receipt.evidence.ownerVerified, true);
  assert.equal(s.calls.length, 2);
  for (const {url, request} of s.calls) {
    assert.equal(url.origin, 'https://graph.instagram.com');
    assert.equal(url.href.includes(secret), false); assert.equal(url.searchParams.has('access_token'), false);
    assert.deepEqual([...url.searchParams.keys()], ['fields']);
    assert.equal(request.method, 'GET'); assert.equal(request.body, undefined);
    assert.equal(request.headers.Authorization, `Bearer ${secret}`); assert.equal(request.redirect, 'error');
    assert.ok(request.signal instanceof AbortSignal);
  }
});

test('Facebook Login uses its own host and grants without Ads authorization', async () => {
  const s = setup();
  for (const object of [s.context, s.context.capabilities, s.context.attempt]) object.provider = 'facebook_login';
  delete s.context.grants.instagram_business_basic;
  delete s.context.grants.instagram_business_content_publish;
  assert.equal((await s.adapter().reconcile(scope, 'attempt-a')).state, 'published');
  assert.equal(s.calls[0].url.origin, 'https://graph.facebook.com');
  delete s.context.grants.pages_read_engagement;
  await rejectsCode(() => s.adapter().reconcile(scope, 'attempt-a'), 'INSTAGRAM_GRANTS_REQUIRED');
  assert.equal(s.calls.length, 2);
});

test('partial media ID/owner/permalink/timestamp never certifies publication', async () => {
  for (const key of ['id', 'owner', 'permalink', 'timestamp']) {
    const s = setup(); delete s.responses['18000001'][key];
    const result = await s.adapter().reconcile(scope, 'attempt-a');
    assert.equal(result.state, 'verifying'); assert.equal(result.receipt, null);
  }
  for (const permalink of ['https://evil.test/p/a/', `https://www.instagram.com/p/a/?access_token=${secret}`, `https://www.instagram.com/p/${secret}/`, 'javascript:alert(1)', 'https://www.instagram.com.evil.test/p/a/', 'https://www.instagram.com:444/p/a/', 'https://user@www.instagram.com/p/a/', 'https://www.instagram.com/stories/example/123/']) {
    const s = setup(); s.responses['18000001'].permalink = permalink;
    const result = await s.adapter().reconcile(scope, 'attempt-a');
    assert.equal(result.state, 'verifying'); assert.equal(result.receipt, null);
    assert.equal(JSON.stringify(result).includes(secret), false);
  }
  const s = setup(); s.responses['18000001'].timestamp = '2099-01-01T00:00:00Z';
  assert.equal((await s.adapter().reconcile(scope, 'attempt-a')).state, 'verifying');
});

test('missing persisted media ID remains uncertain; no discovery guess or publish retry', async () => {
  const s = setup(); delete s.context.attempt.mediaId; s.responses['17900001'].status_code = 'PUBLISHED';
  const result = await s.adapter().reconcile(scope, 'attempt-a');
  assert.equal(result.state, 'uncertain'); assert.equal(result.reason, 'media_id_missing'); assert.equal(result.receipt, null);
  assert.equal(s.calls.length, 1); assert.equal(s.calls[0].url.pathname, '/v26.0/17900001');
  delete s.context.attempt.containerId;
  assert.equal((await s.adapter().reconcile(scope, 'attempt-a')).state, 'uncertain');
  assert.equal(s.calls.length, 1);
});

test('wrong remote identity, media ID or owner is rejected', async () => {
  for (const [objectId, patch, count] of [['17840001', {id: '999'}, 1], ['18000001', {id: '999'}, 2], ['18000001', {owner: {id: '999'}}, 2]]) {
    const s = setup(); Object.assign(s.responses[objectId], patch);
    await rejectsCode(() => s.adapter().reconcile(scope, 'attempt-a'), 'INSTAGRAM_DESTINATION_MISMATCH');
    assert.equal(s.calls.length, count);
  }
});

test('transport/provider/parse errors redact secrets and do not retry', async () => {
  for (const [transport, code] of [
    [async () => { throw new Error(`request with ${secret}`); }, 'INSTAGRAM_READ_UNAVAILABLE'],
    [async () => new Response(secret, {status: 502}), 'INSTAGRAM_READ_UNAVAILABLE'],
    [async () => Response.json({error: {code: 190, message: secret}}, {status: 400}), 'INSTAGRAM_CONNECTION_EXPIRED'],
    [async () => Response.json({error: {code: 200, message: secret}}, {status: 403}), 'INSTAGRAM_GRANTS_REQUIRED'],
    [async () => Response.json({error: {code: 4, message: secret}}, {status: 429}), 'INSTAGRAM_RATE_LIMIT'],
    [async () => Response.json({error: {message: secret}}, {status: 500}), 'INSTAGRAM_READ_UNAVAILABLE'],
  ]) {
    const s = setup(); let count = 0;
    s.options.transport = (...args) => { count++; return transport(...args); };
    await assert.rejects(() => s.adapter().inspect(scope, 'attempt-a'), error => error.code === code && !String(error.stack).includes(secret) && error.cause === undefined);
    assert.equal(count, 1);
  }
  const s = setup(); s.options.resolveContext = () => { throw new Error(secret); };
  await rejectsCode(() => s.adapter().inspect(scope, 'attempt-a'), 'INSTAGRAM_CONTEXT_UNAVAILABLE');
  assert.equal(s.calls.length, 0);
});

test('revocation, expiry and attempt changes during a response discard stale observations', async () => {
  for (const [change, code] of [
    [s => { s.context.status = 'revoked'; }, 'INSTAGRAM_CONNECTION_EXPIRED'],
    [s => { s.advance(60_000); }, 'INSTAGRAM_CONNECTION_EXPIRED'],
    [s => { s.context.capabilities.validUntil = at; }, 'INSTAGRAM_CAPABILITIES_STALE'],
    [s => { s.context.attempt.mediaId = '999'; }, 'INSTAGRAM_CONTEXT_CHANGED'],
    [s => { s.context.token = 'new-token'; }, 'INSTAGRAM_CONTEXT_CHANGED'],
  ]) {
    const s = setup(), transport = s.options.transport;
    s.options.transport = async (...args) => { const response = await transport(...args); change(s); return response; };
    await rejectsCode(() => s.adapter().reconcile(scope, 'attempt-a'), code);
    assert.equal(s.calls.length, 1);
  }
});

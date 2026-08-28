import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const eventsSource = await readFile(new URL('../events.js', import.meta.url), 'utf8');
const supabaseSource = await readFile(new URL('../supabase.js', import.meta.url), 'utf8');

function storageFor(map) {
  return {
    getItem: key => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, value),
    removeItem: key => map.delete(key)
  };
}

function harness({ memberDb, storage = new Map() } = {}) {
  const context = {
    Date,
    setTimeout: () => 0,
    clearTimeout: () => {},
    addEventListener: () => {},
    localStorage: storageFor(storage),
    window: { memberDb }
  };
  vm.runInNewContext(eventsSource, context);
  return { context, storage, events: context.window.memberEvents };
}

const session = () => ({ access_token: 'access', user: { id: 'member-1', email: 'member@example.com' } });

test('track enqueues the database row shape and persists the queue offline', () => {
  const storage = new Map();
  const { events } = harness({ memberDb: { session: session(), insert: async () => {} }, storage });
  events.track('lesson_view', 'cosmovisao-01', { course_id: 'cosmovisao-ia' });
  assert.equal(events.pending, 1);
  const [row] = JSON.parse(storage.get('immersao-member-events-queue'));
  assert.deepEqual(Object.keys(row).sort(), ['created_at', 'event_type', 'payload', 'target', 'user_id']);
  assert.equal(row.user_id, 'member-1');
  assert.equal(row.event_type, 'lesson_view');
  assert.equal(row.target, 'cosmovisao-01');
  assert.deepEqual(row.payload, { course_id: 'cosmovisao-ia' });
  assert.match(row.created_at, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
});

test('pending events dedupe by user, type and target', () => {
  const { events } = harness({ memberDb: { session: session(), insert: async () => {} } });
  events.track('lesson_view', 'cosmovisao-01');
  events.track('lesson_view', 'cosmovisao-01');
  events.track('lesson_view', 'cosmovisao-02');
  events.track('lesson_completed', 'cosmovisao-01');
  assert.equal(events.pending, 3);
});

test('track without an authenticated session records nothing', () => {
  const storage = new Map();
  const { events } = harness({ memberDb: { session: null, insert: async () => {} }, storage });
  events.track('lesson_view', 'cosmovisao-01');
  assert.equal(events.pending, 0);
  assert.equal(storage.get('immersao-member-events-queue'), undefined);
});

test('flush sends one batch to member_events and clears the queue', async () => {
  const inserts = [];
  const storage = new Map();
  const { events } = harness({ memberDb: { session: session(), insert: async (table, body) => inserts.push({ table, body }) }, storage });
  events.track('lesson_view', 'cosmovisao-01');
  events.track('case_open', 'industria-superfuncionarios');
  await events.flush();
  assert.equal(inserts.length, 1);
  assert.equal(inserts[0].table, 'member_events');
  assert.equal(inserts[0].body.length, 2);
  assert.equal(events.pending, 0);
  assert.deepEqual(JSON.parse(storage.get('immersao-member-events-queue')), []);
});

test('a failed flush keeps the queue persisted and syncs on the next flush', async () => {
  let online = false;
  const inserts = [];
  const storage = new Map();
  const memberDb = { session: session(), insert: async (table, body) => { if (!online) throw new Error('offline'); inserts.push({ table, body }); } };
  const { events } = harness({ memberDb, storage });
  events.track('lesson_view', 'cosmovisao-01');
  await events.flush();
  assert.equal(events.pending, 1);
  assert.equal(JSON.parse(storage.get('immersao-member-events-queue')).length, 1);
  online = true;
  await events.flush();
  assert.equal(events.pending, 0);
  assert.equal(inserts.length, 1);
});

test('a queue persisted by a previous session is restored and flushed', async () => {
  const inserts = [];
  const storage = new Map();
  storage.set('immersao-member-events-queue', JSON.stringify([{ user_id: 'member-1', event_type: 'lesson_view', target: 'cosmovisao-01', payload: {}, created_at: '2026-08-27T10:00:00.000Z' }]));
  const { events } = harness({ memberDb: { session: session(), insert: async (table, body) => inserts.push({ table, body }) }, storage });
  assert.equal(events.pending, 1);
  await events.flush();
  assert.equal(inserts[0].body[0].target, 'cosmovisao-01');
  assert.equal(events.pending, 0);
});

test('flush posts the batch to the member_events PostgREST endpoint with the member token', async () => {
  const requests = [];
  const storage = new Map();
  storage.set('immersao-member-session', JSON.stringify({ access_token: 'access', refresh_token: 'refresh', expires_at: Date.now() + 3_600_000, token_type: 'bearer', user: { id: 'member-1', email: 'member@example.com' } }));
  const context = {
    Date,
    URLSearchParams,
    encodeURIComponent,
    setTimeout: () => 0,
    clearTimeout: () => {},
    addEventListener: () => {},
    localStorage: storageFor(storage),
    fetch: async (url, options = {}) => { requests.push({ url, options }); return { ok: true, status: 201, text: async () => '' }; },
    window: { MEMBER_CONFIG: { supabaseUrl: 'https://supabase.example.com', supabaseAnonKey: 'anon', siteUrl: 'https://login.example.com' } }
  };
  vm.runInNewContext(supabaseSource, context);
  vm.runInNewContext(eventsSource, context);
  await context.window.memberDb.restore();
  context.window.memberEvents.track('lesson_completed', 'cosmovisao-01', { course_id: 'cosmovisao-ia' });
  await context.window.memberEvents.flush();
  assert.equal(requests.length, 1);
  assert.equal(requests[0].url, 'https://supabase.example.com/rest/v1/member_events');
  assert.equal(requests[0].options.method, 'POST');
  assert.equal(requests[0].options.headers.Authorization, 'Bearer access');
  assert.equal(requests[0].options.headers.Prefer, 'return=minimal');
  const body = JSON.parse(requests[0].options.body);
  assert.ok(Array.isArray(body));
  assert.equal(body[0].event_type, 'lesson_completed');
  assert.equal(body[0].user_id, 'member-1');
});

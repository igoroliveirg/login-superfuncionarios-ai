import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const source = await readFile(new URL('../supabase.js', import.meta.url), 'utf8');

function harness(hash = '', locationOverrides = {}) {
  const requests = [];
  const storage = new Map();
  const context = {
    URLSearchParams,
    Date,
    encodeURIComponent,
    location: {
      hash,
      pathname: '/',
      search: '',
      hostname: 'login.example.com',
      origin: 'https://login.example.com',
      ...locationOverrides
    },
    history: { replaceState: (...args) => { context.replaced = args[2]; } },
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key)
    },
    fetch: async (url, options = {}) => {
      requests.push({ url, options });
      const body = url.endsWith('/user')
        ? { id: 'member-1', email: 'member@example.com' }
        : {};
      return { ok: true, status: 200, text: async () => JSON.stringify(body) };
    },
    window: { MEMBER_CONFIG: { supabaseUrl: 'https://supabase.example.com', supabaseAnonKey: 'anon', siteUrl: 'https://login.example.com' } }
  };
  vm.runInNewContext(source, context);
  return { context, requests, storage, db: context.window.memberDb };
}

test('magic link never creates an unknown user and returns to the member domain', async () => {
  const { db, requests } = harness();
  await db.signInWithMagicLink('member@example.com');
  assert.equal(requests.length, 1);
  assert.equal(requests[0].url, 'https://supabase.example.com/auth/v1/otp?redirect_to=https%3A%2F%2Flogin.example.com%2F');
  assert.deepEqual(JSON.parse(requests[0].options.body), { email: 'member@example.com', data: {}, create_user: false, gotrue_meta_security: {} });
});

test('magic link requested locally returns to the same local origin', async () => {
  const { db, requests } = harness('', { hostname: '127.0.0.1', origin: 'http://127.0.0.1:4174' });
  await db.signInWithMagicLink('member@example.com');
  assert.equal(requests[0].url, 'https://supabase.example.com/auth/v1/otp?redirect_to=http%3A%2F%2F127.0.0.1%3A4174%2F');
});

test('magic-link redirect is exchanged for a persisted session and scrubbed from the URL', async () => {
  const { context, db, requests, storage } = harness('#access_token=access&refresh_token=refresh&expires_in=3600&token_type=bearer&type=magiclink');
  const session = await db.consumeAuthRedirect();
  assert.equal(session.user.email, 'member@example.com');
  assert.equal(requests[0].url, 'https://supabase.example.com/auth/v1/user');
  assert.equal(context.replaced, '/#home');
  assert.ok(storage.get('immersao-member-session'));
});

test('login markup exposes only the passwordless form', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /Receber link de acesso/);
  assert.doesNotMatch(html, /type="password"|demo-login|recover-form|reset-form/);
});

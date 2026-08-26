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
      const body = url.includes('grant_type=password')
        ? { access_token: 'password-access', refresh_token: 'password-refresh', expires_in: 3600, user: { id: 'member-1', email: 'member@example.com' } }
        : url.endsWith('/user')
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

test('existing member can sign in with email and password without signup', async () => {
  const { db, requests, storage } = harness();
  const session = await db.signInWithPassword('member@example.com', 'correct-horse');
  assert.equal(requests[0].url, 'https://supabase.example.com/auth/v1/token?grant_type=password');
  assert.deepEqual(JSON.parse(requests[0].options.body), { email: 'member@example.com', password: 'correct-horse' });
  assert.equal(session.user.email, 'member@example.com');
  assert.ok(storage.get('immersao-member-session'));
});

test('password recovery requested locally returns to the local origin', async () => {
  const { db, requests } = harness('', { hostname: 'localhost', origin: 'http://localhost:4174' });
  await db.requestPasswordReset('member@example.com');
  assert.equal(requests[0].url, 'https://supabase.example.com/auth/v1/recover?redirect_to=http%3A%2F%2Flocalhost%3A4174%2F');
  assert.deepEqual(JSON.parse(requests[0].options.body), { email: 'member@example.com', gotrue_meta_security: {} });
});

test('magic-link redirect is exchanged for a persisted session and scrubbed from the URL', async () => {
  const { context, db, requests, storage } = harness('#access_token=access&refresh_token=refresh&expires_in=3600&token_type=bearer&type=magiclink');
  const session = await db.consumeAuthRedirect();
  assert.equal(session.user.email, 'member@example.com');
  assert.equal(requests[0].url, 'https://supabase.example.com/auth/v1/user');
  assert.equal(context.replaced, '/#home');
  assert.ok(storage.get('immersao-member-session'));
});

test('recovery redirect keeps the authenticated session and opens password setup', async () => {
  const { context, db, requests } = harness('#access_token=access&refresh_token=refresh&expires_in=3600&token_type=bearer&type=recovery');
  const session = await db.consumeAuthRedirect();
  assert.equal(session.authType, 'recovery');
  assert.equal(context.replaced, '/');
  await db.updatePassword('a-new-password');
  assert.equal(requests[1].url, 'https://supabase.example.com/auth/v1/user');
  assert.equal(requests[1].options.method, 'PUT');
  assert.deepEqual(JSON.parse(requests[1].options.body), { password: 'a-new-password' });
  assert.equal(requests[1].options.headers.Authorization, 'Bearer access');
});

test('login markup offers passwordless and password access without public signup', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /Receber link de acesso/);
  assert.match(html, /Entrar com e-mail e senha/);
  assert.match(html, /id="recover-form"/);
  assert.match(html, /id="reset-password-form"/);
  assert.doesNotMatch(html, /demo-login|sign-up|Criar conta/);
});

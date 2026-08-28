(() => {
  const { supabaseUrl, supabaseAnonKey, siteUrl } = window.MEMBER_CONFIG;
  const sessionKey = 'immersao-member-session';
  let session = null;

  async function request(url, options = {}) {
    const response = await fetch(url, options);
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;
    if (!response.ok) throw new Error(data?.msg || data?.message || data?.error_description || 'Não foi possível concluir esta ação.');
    return data;
  }

  async function auth(path, method = 'POST', body, token) {
    return request(`${supabaseUrl}/auth/v1/${path}`, {
      method,
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${token || supabaseAnonKey}`,
        'Content-Type': 'application/json'
      },
      body: body ? JSON.stringify(body) : undefined
    });
  }

  function saveSession(value) {
    session = value;
    if (value) {
      value.expires_at ||= Date.now() + value.expires_in * 1000;
      localStorage.setItem(sessionKey, JSON.stringify(value));
    } else localStorage.removeItem(sessionKey);
    return session;
  }

  async function refresh() {
    if (!session?.refresh_token) return null;
    try {
      return saveSession(await auth('token?grant_type=refresh_token', 'POST', { refresh_token: session.refresh_token }));
    } catch {
      return saveSession(null);
    }
  }

  async function restore() {
    try { session = JSON.parse(localStorage.getItem(sessionKey)); } catch { session = null; }
    if (session && session.expires_at < Date.now() + 60_000) await refresh();
    return session;
  }

  async function signInWithMagicLink(email) {
    return auth(`otp?redirect_to=${encodeURIComponent(redirectUrl())}`, 'POST', { email, data: {}, create_user: false, gotrue_meta_security: {} });
  }

  function redirectUrl() {
    const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
    const redirectOrigin = localHosts.has(location.hostname) ? location.origin : siteUrl;
    return `${redirectOrigin}/`;
  }

  async function signInWithPassword(email, password) {
    return saveSession(await auth('token?grant_type=password', 'POST', { email, password }));
  }

  async function requestPasswordReset(email) {
    return auth(`recover?redirect_to=${encodeURIComponent(redirectUrl())}`, 'POST', { email, gotrue_meta_security: {} });
  }

  async function updatePassword(password) {
    if (!session?.access_token) throw new Error('O link para definir a senha expirou. Solicite um novo.');
    const user = await auth('user', 'PUT', { password }, session.access_token);
    session.user = user;
    saveSession(session);
    return session;
  }

  async function consumeAuthRedirect() {
    const params = new URLSearchParams(location.hash.slice(1));
    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token');
    if (!accessToken || !refreshToken) return null;
    try {
      const authType = params.get('type') || 'magiclink';
      const user = await auth('user', 'GET', null, accessToken);
      const value = saveSession({ access_token: accessToken, refresh_token: refreshToken, expires_in: Number(params.get('expires_in')) || 3600, token_type: params.get('token_type') || 'bearer', user });
      history.replaceState(null, '', authType === 'recovery' ? `${location.pathname}${location.search}` : `${location.pathname}${location.search}#home`);
      return { ...value, authType };
    } catch (error) {
      saveSession(null);
      history.replaceState(null, '', location.pathname);
      throw error;
    }
  }

  async function signOut() {
    if (session?.access_token) await auth('logout', 'POST', null, session.access_token).catch(() => {});
    saveSession(null);
  }

  async function rest(table, query = '', options = {}, retry = true) {
    if (!session?.access_token) throw new Error('Sua sessão terminou. Entre novamente.');
    const response = await fetch(`${supabaseUrl}/rest/v1/${table}${query ? `?${query}` : ''}`, {
      ...options,
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    });
    if (response.status === 401 && retry && await refresh()) return rest(table, query, options, false);
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;
    if (!response.ok) throw new Error(data?.message || 'Não foi possível carregar seus dados.');
    return data;
  }

  const select = (table, query) => rest(table, query);
  const insert = (table, body) => rest(table, '', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(body) });
  const patch = (table, query, body) => rest(table, query, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(body) });
  const upsert = (table, conflict, body) => rest(table, `on_conflict=${encodeURIComponent(conflict)}`, { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify(body) });
  const remove = (table, query) => rest(table, query, { method: 'DELETE' });

  window.memberDb = { restore, signInWithMagicLink, signInWithPassword, requestPasswordReset, updatePassword, consumeAuthRedirect, signOut, select, insert, patch, upsert, remove, get session() { return session; } };
})();

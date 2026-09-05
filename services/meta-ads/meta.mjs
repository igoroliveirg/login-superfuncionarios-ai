import { createHmac, timingSafeEqual } from 'node:crypto';

export class AppError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export function loginUrl(config, state) {
  const url = new URL(`https://www.facebook.com/${config.version}/dialog/oauth`);
  url.search = new URLSearchParams({ client_id: config.appId, config_id: config.configId,
    redirect_uri: `${config.origin}/integracoes/meta/callback`, response_type: 'code',
    override_default_response_type: 'true', state }).toString();
  return url.href;
}

export function verifySignedRequest(value, secret) {
  try {
    const [signature, payload, extra] = value.split('.');
    if (extra || !signature || !payload || !secret) return null;
    const actual = Buffer.from(signature, 'base64url');
    const expected = createHmac('sha256', secret).update(payload).digest();
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return data.algorithm?.toUpperCase() === 'HMAC-SHA256' && /^\d+$/.test(String(data.user_id)) ? data : null;
  } catch { return null; }
}

export function createMeta(config, fetcher = fetch) {
  async function request(path, params, token) {
    const url = new URL(`https://graph.facebook.com/${config.version}/${path}`);
    url.search = new URLSearchParams(params);
    if (token) url.searchParams.set('appsecret_proof', createHmac('sha256', config.secret).update(token).digest('hex'));
    let res;
    try { res = await fetcher(url, { headers: token ? { Authorization: `Bearer ${token}` } : {}, signal: AbortSignal.timeout(20_000), redirect: 'error' }); }
    catch { throw new AppError(502, 'A Meta não respondeu. Tente novamente em alguns instantes.'); }
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.error) {
      if (data.error?.code === 190) throw new AppError(409, 'A conexão com a Meta expirou. Conecte sua conta novamente.');
      if ([4, 17, 32, 613, 80004].includes(data.error?.code)) throw new AppError(429, 'A Meta limitou as consultas. Aguarde um minuto antes de tentar novamente.');
      if ([10, 200].includes(data.error?.code)) throw new AppError(403, 'A Meta não liberou acesso a este recurso. Confira as permissões da conexão.');
      throw new AppError(502, 'Não foi possível concluir a consulta na Meta.');
    }
    return data;
  }
  async function accounts(token) {
    const rows = [], params = { fields: 'id,name,account_status,currency,timezone_name', limit: '100' };
    for (let page = 0; page < 10; page++) {
      const data = await request('me/adaccounts', params, token);
      if (!Array.isArray(data.data)) throw new AppError(502, 'A Meta retornou uma lista de contas inválida.');
      rows.push(...data.data.map(a => ({ id: a.id, name: a.name, status: a.account_status, currency: a.currency, timezone: a.timezone_name })));
      if (!data.paging?.next) return rows;
      const after = data.paging?.cursors?.after;
      if (!after || after.length > 4096) throw new AppError(502, 'A Meta não concluiu a lista de contas.');
      params.after = after;
    }
    throw new AppError(422, 'A conexão possui muitas contas. Autorize apenas as contas que deseja usar nesta plataforma.');
  }
  async function inspect(token) {
    const response=await request('debug_token',{input_token:token},`${config.appId}|${config.secret}`);
    const debug=response.data;
    if (!debug?.is_valid || String(debug.app_id)!==config.appId || !debug.scopes?.includes('ads_read') || !debug.scopes?.includes('ads_management'))
      throw new AppError(403,'Autorize as permissões de leitura e gestão de anúncios para conectar.');
    return debug;
  }
  return {
    accounts,
    async exchange(code) {
      let token = await request('oauth/access_token', { client_id: config.appId, client_secret: config.secret,
        redirect_uri: `${config.origin}/integracoes/meta/callback`, code });
      if (!token.access_token) throw new AppError(502, 'A Meta não retornou uma conexão válida.');
      let debug=await inspect(token.access_token);
      if(debug.type==='USER') {
        token=await request('oauth/access_token',{grant_type:'fb_exchange_token',fb_exchange_token:token.access_token,client_id:config.appId,client_secret:config.secret});
        if(!token.access_token) throw new AppError(502,'A Meta não retornou uma conexão válida.');
        debug=await inspect(token.access_token);
      }
      const identity = await request('me', { fields: 'id' }, token.access_token);
      if (!/^\d+$/.test(identity.id)) throw new AppError(502, 'Não foi possível confirmar a identidade da conexão.');
      const expires = Math.min(...[debug.expires_at, debug.data_access_expires_at].filter(v => v > 0).map(v=>v*1000), Date.now()+60*86400000);
      return { token: token.access_token, metaUser: identity.id, expires };
    },
    async overview(token, id, period) {
      if (!/^act_\d+$/.test(id)) throw new AppError(400, 'Selecione uma conta válida.');
      if (!['last_7d', 'last_30d', 'yesterday'].includes(period)) throw new AppError(400, 'Período inválido.');
      const data = await request(`${id}/insights`, { fields:'spend,impressions,clicks,cpc,cpm,ctr,actions,purchase_roas,date_start,date_stop', date_preset:period, level:'account' }, token);
      if (!Array.isArray(data.data)) throw new AppError(502, 'A Meta retornou um relatório inválido.');
      const row = data.data[0];
      if (!row) return { empty:true, period };
      const leads = (row.actions || []).find(x=>x.action_type==='lead') || (row.actions||[]).find(x=>x.action_type==='onsite_conversion.lead_grouped');
      const roas = (row.purchase_roas || []).find(x=>x.action_type==='omni_purchase') || (row.purchase_roas||[]).find(x=>x.action_type==='offsite_conversion.fb_pixel_purchase');
      return { empty:false, start:row.date_start, end:row.date_stop, spend:Number(row.spend||0), impressions:Number(row.impressions||0), clicks:Number(row.clicks||0), leads:leads?Number(leads.value):null, roas:roas?Number(roas.value):null, ctr:row.ctr?Number(row.ctr):0, source:'Meta Ads' };
    }
  };
}

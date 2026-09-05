import http from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { createStore } from './store.mjs';
import { AppError, createMeta, loginUrl, verifySignedRequest } from './meta.mjs';

export const BASE = '/integracoes/meta';
const publicFiles = new Map([
  [`${BASE}/`, ['index.html', 'text/html; charset=utf-8']],
  [`${BASE}/app.js`, ['app.js', 'application/javascript; charset=utf-8']],
  [`${BASE}/style.css`, ['style.css', 'text/css; charset=utf-8']],
  [`${BASE}/privacidade/`, ['privacy.html', 'text/html; charset=utf-8']],
  [`${BASE}/exclusao/`, ['deletion.html', 'text/html; charset=utf-8']]
]);

export function configuration(env = process.env) {
  const origin = env.META_PUBLIC_ORIGIN || 'https://login.superfuncionarios.ai';
  const parsed = new URL(origin);
  if (parsed.origin !== origin || (parsed.protocol !== 'https:' && !['localhost','127.0.0.1'].includes(parsed.hostname))) throw new Error('Invalid META_PUBLIC_ORIGIN');
  const version = env.META_GRAPH_VERSION || 'v26.0';
  if (!/^v\d+\.0$/.test(version)) throw new Error('Invalid META_GRAPH_VERSION');
  return { origin, version, appId:env.META_APP_ID || '1191063779877265', configId:env.META_CONFIG_ID || '1790076762418542', secret:env.META_APP_SECRET || '', enabled:env.META_LOGIN_ENABLED === '1', supabaseUrl:env.SUPABASE_URL, anon:env.SUPABASE_ANON_KEY };
}

export function createServer({ config, store, meta = createMeta(config), fetcher = fetch }) {
  const secure = config.origin.startsWith('https:'), cookieName = secure ? '__Secure-sf_meta_flow' : 'sf_meta_flow';
  const cookie = (nonce, age) => `${cookieName}=${nonce}; Path=${BASE}; HttpOnly; SameSite=Lax; Max-Age=${age}${secure?'; Secure':''}`;
  const ready = () => Boolean(config.secret && config.enabled && config.supabaseUrl && config.anon);
  const send = (res, status, data) => { res.writeHead(status, { 'Content-Type':'application/json; charset=utf-8' }); res.end(JSON.stringify(data)); };
  const redirect = (res, url) => { res.writeHead(303, { Location:url }); res.end(); };
  async function body(req) {
    const chunks = []; let size = 0;
    for await (const chunk of req) { size += chunk.length; if (size>16384) throw new AppError(413,'Requisição muito grande.'); chunks.push(chunk); }
    return Buffer.concat(chunks).toString();
  }
  async function authenticate(req) {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ') || header.length>10000) throw new AppError(401, 'Entre na plataforma para continuar.');
    if (!config.supabaseUrl || !config.anon) throw new AppError(503, 'O serviço de login está indisponível.');
    let response;
    try { response = await fetcher(`${config.supabaseUrl}/auth/v1/user`, { headers:{ apikey:config.anon, Authorization:header }, signal:AbortSignal.timeout(10000), redirect:'error' }); }
    catch { throw new AppError(503,'O serviço de login não respondeu. Tente novamente.'); }
    if (!response.ok) throw new AppError(401, 'Sua sessão terminou. Entre novamente.');
    const user = await response.json();
    if (!/^[a-f0-9-]{36}$/i.test(user.id || '') || !user.email_confirmed_at) throw new AppError(403, 'Confirme seu e-mail para continuar.');
    if (!store.rate(user.id)) throw new AppError(429,'Aguarde um minuto antes de tentar novamente.');
    return user.id;
  }
  return http.createServer(async (req,res) => {
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('X-Frame-Options','DENY');
    res.setHeader('Content-Security-Policy', `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' https://*.fbcdn.net https://*.facebook.com https://*.fbsbx.com; connect-src 'self' ${config.supabaseUrl || ''}; frame-ancestors 'none'; base-uri 'none'; form-action 'self'`);
    let pathname='';
    try {
      const url = new URL(req.url,config.origin); pathname=url.pathname;
      if (pathname==='/healthz' && req.method==='GET') return send(res,200,{status:'ok',meta_ready:ready()});
      if (pathname===BASE && req.method==='GET') return redirect(res,`${BASE}/`);
      const file = publicFiles.get(pathname);
      if (file && ['GET','HEAD'].includes(req.method)) {
        res.writeHead(200,{'Content-Type':file[1]});
        return res.end(req.method==='HEAD'?undefined:readFileSync(new URL(`./public/${file[0]}`,import.meta.url)));
      }
      if (pathname===`${BASE}/api/config` && req.method==='GET') return send(res,200,{ready:ready()});
      if (pathname===`${BASE}/callback` && req.method==='GET') {
        const nonce = (req.headers.cookie || '').split(';').map(x=>x.trim()).find(x=>x.startsWith(`${cookieName}=`))?.slice(cookieName.length+1);
        res.setHeader('Set-Cookie',cookie('',0));
        const state=url.searchParams.get('state');
        const owner = state?.length<=100 && nonce?.length<=100 ? store.consume(state,nonce) : null;
        if (!owner) return redirect(res,`${BASE}/?result=expired`);
        if (url.searchParams.has('error')) return redirect(res,`${BASE}/?result=cancelled`);
        const code=url.searchParams.get('code');
        if (!ready() || !code || code.length>8192) return redirect(res,`${BASE}/?result=unavailable`);
        const connection=await meta.exchange(code);
        const accounts=await meta.accounts(connection.token);
        if (!accounts.length) return redirect(res,`${BASE}/?result=no_accounts`);
        store.save(owner,connection.metaUser,connection.token,connection.expires);
        if (accounts.length===1) store.select(owner,accounts[0].id);
        return redirect(res,`${BASE}/?result=connected`);
      }
      if ([`${BASE}/deauthorize`,`${BASE}/data-deletion`].includes(pathname) && req.method==='POST') {
        const data=verifySignedRequest(new URLSearchParams(await body(req)).get('signed_request') || '',config.secret);
        if (!data) throw new AppError(403,'Assinatura inválida.');
        store.removeMetaUser(String(data.user_id));
        const code=randomBytes(16).toString('hex');
        return send(res,200,pathname.endsWith('data-deletion')?{url:`${config.origin}${BASE}/exclusao/?concluida=${code}`,confirmation_code:code}:{success:true});
      }
      if (!pathname.startsWith(`${BASE}/api/`)) throw new AppError(404,'Página não encontrada.');
      const allowed = new Map([['status','GET'],['accounts','GET'],['overview','GET'],['daily','GET'],['assets','GET'],['start','POST'],['select','POST'],['disconnect','POST']]);
      const action=pathname.slice(`${BASE}/api/`.length);
      if (!allowed.has(action)) throw new AppError(404,'Página não encontrada.');
      if (allowed.get(action)!==req.method) throw new AppError(405,'Método não permitido.');
      if (req.method==='POST' && req.headers.origin!==config.origin) throw new AppError(403,'Origem inválida.');
      const owner=await authenticate(req);
      if (action==='start') {
        if (!ready()) throw new AppError(503,'A conexão Meta está em configuração. Tente novamente mais tarde.');
        const nonce=randomBytes(32).toString('base64url'),state=store.begin(owner,nonce);
        res.setHeader('Set-Cookie',cookie(nonce,600));
        return send(res,200,{url:loginUrl(config,state)});
      }
      if (action==='disconnect') { store.remove(owner); return send(res,200,{disconnected:true}); }
      const connection=store.get(owner);
      if (action==='status') return send(res,200,connection?{connected:true,expired:connection.expires<=Date.now(),expires:connection.expires,account:connection.account,connected_at:connection.created}:{connected:false});
      if (!connection) throw new AppError(409,'Conecte sua conta Meta para continuar.');
      if (connection.expires<=Date.now()) throw new AppError(409,'A conexão com a Meta expirou. Conecte novamente.');
      if (action==='accounts') return send(res,200,{accounts:await meta.accounts(connection.token)});
      if (action==='select') {
        let selected; try{ selected=JSON.parse(await body(req)).account; }catch{throw new AppError(400,'Selecione uma conta válida.');}
        if (!/^act_\d+$/.test(selected || '')) throw new AppError(400,'Selecione uma conta válida.');
        const accounts=await meta.accounts(connection.token);
        if (!accounts.some(a=>a.id===selected)) throw new AppError(403,'Essa conta não foi autorizada nesta conexão.');
        store.select(owner,selected);return send(res,200,{account:selected});
      }
      if (!connection.account) throw new AppError(409,'Selecione uma conta de anúncios.');
      const period=url.searchParams.get('period')||'last_7d';
      if(action==='assets')return send(res,200,{...await meta.assets(connection.token,connection.account,period,url.searchParams.get('level')||'campaign'),fetchedAt:new Date().toISOString()});
      if(action==='daily')return send(res,200,await meta.daily(connection.token,connection.account,period));
      return send(res,200,await meta.overview(connection.token,connection.account,url.searchParams.get('period') || 'last_7d'));
    } catch(error) {
      if (pathname===`${BASE}/callback`) return redirect(res,`${BASE}/?result=failed`);
      return send(res,error instanceof AppError?error.status:500,{error:error instanceof AppError?error.message:'Não foi possível concluir esta ação. Tente novamente.'});
    }
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url)===process.argv[1]) {
  process.umask(0o077);
  const config=configuration();
  const store=createStore(process.env.META_DB_PATH || '/data/meta.sqlite',process.env.META_TOKEN_KEY);
  const server=createServer({config,store});
  server.listen(Number(process.env.PORT || 4186),process.env.HOST || '127.0.0.1',()=>console.log('Meta integration service ready'));
  process.on('SIGTERM',()=>server.close(()=>{store.close();process.exit(0);}));
}

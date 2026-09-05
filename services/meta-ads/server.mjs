import http from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { createStore } from './store.mjs';
import { AppError, createMeta, loginUrl, verifySignedRequest } from './meta.mjs';
import { validateWorkspace, measurement,campaignMeasurement, analyzeCampaigns, rankCreatives, budgetProposal } from './workspace.mjs';
import {createExecution} from './execution.mjs';
import {commercialReport} from './commercial.mjs';
import {analyzeCommercial} from './commercial-analysis.mjs';
import {generationConfiguration,createTextProvider,createGeneration,validateCreativeContent} from './generation.mjs';
import {createCommercialSource,commercialWindow,CommercialSourceError} from './crm-source.mjs';
import {inspectMedia,MAX_MEDIA_BYTES} from './media.mjs';
import {createPublication} from './publication.mjs';
import {imageConfiguration,createImageProvider,createImageGeneration} from './image-generation.mjs';
import {createByok} from './byok.mjs';
import {onboarding} from './onboarding.mjs';

export const BASE = '/integracoes/meta';
const publicFiles = new Map([
  [`${BASE}/credenciais/`, ['credentials.html', 'text/html; charset=utf-8']],
  [`${BASE}/credentials.js`, ['credentials.js', 'application/javascript; charset=utf-8']],
  [`${BASE}/bussola/privacidade/`, ['bussola-privacy.html', 'text/html; charset=utf-8']],
  [`${BASE}/bussola/exclusao/`, ['bussola-deletion.html', 'text/html; charset=utf-8']],
  [`${BASE}/legal.css`, ['legal.css', 'text/css; charset=utf-8']],
  [`${BASE}/`, ['index.html', 'text/html; charset=utf-8']],
  [`${BASE}/app.js`, ['app.js', 'application/javascript; charset=utf-8']],
  [`${BASE}/style.css`, ['style.css', 'text/css; charset=utf-8']],
  [`${BASE}/workspace.css`, ['workspace.css', 'text/css; charset=utf-8']],
  [`${BASE}/stardust.css`, ['stardust.css', 'text/css; charset=utf-8']],
  [`${BASE}/theme.js`, ['theme.js', 'application/javascript; charset=utf-8']],
  [`${BASE}/brand/logo-superfuncionarios-dark.png`, ['brand/logo-superfuncionarios-dark.png', 'image/png']],
  [`${BASE}/brand/logo-superfuncionarios-light.png`, ['brand/logo-superfuncionarios-light.png', 'image/png']],
  [`${BASE}/privacidade/`, ['privacy.html', 'text/html; charset=utf-8']],
  [`${BASE}/exclusao/`, ['deletion.html', 'text/html; charset=utf-8']]
]);

export function configuration(env = process.env) {
  const origin = env.META_PUBLIC_ORIGIN || 'https://login.superfuncionarios.ai';
  const parsed = new URL(origin);
  if (parsed.origin !== origin || (parsed.protocol !== 'https:' && !['localhost','127.0.0.1'].includes(parsed.hostname))) throw new Error('Invalid META_PUBLIC_ORIGIN');
  const version = env.META_GRAPH_VERSION || 'v26.0';
  if (!/^v\d+\.0$/.test(version)) throw new Error('Invalid META_GRAPH_VERSION');
  return { origin, version, byok:env.META_BYOK_ENABLED==='1', appId:env.META_APP_ID || '1191063779877265', configId:env.META_CONFIG_ID || '1790076762418542', secret:env.META_APP_SECRET || '', enabled:env.META_LOGIN_ENABLED === '1', budgetExecution:env.META_BUDGET_EXECUTION_ENABLED==='1',publication:env.META_AD_PUBLICATION_ENABLED==='1', ai:generationConfiguration(env),images:imageConfiguration(env),supabaseUrl:env.SUPABASE_URL, anon:env.SUPABASE_ANON_KEY };
}

export function createServer({ config, store, meta = createMeta(config), fetcher = fetch, crm = createCommercialSource(config,fetcher),textProvider=createTextProvider(config.ai,fetcher),imageProvider=createImageProvider(config.images,fetcher) }) {
  const execution=createExecution({store,meta,enabled:config.budgetExecution===true});
  const publication=createPublication({store,meta,enabled:config.publication===true});
  const ownAi=createByok({store,fetcher});
  const secure = config.origin.startsWith('https:'), cookieName = secure ? '__Secure-sf_meta_flow' : 'sf_meta_flow';
  const cookie = (nonce, age) => `${cookieName}=${nonce}; Path=${BASE}; HttpOnly; SameSite=Lax; Max-Age=${age}${secure?'; Secure':''}`;
  const ready = () => Boolean(config.secret && config.enabled && config.supabaseUrl && config.anon);
  const send = (res, status, data) => { res.writeHead(status, { 'Content-Type':'application/json; charset=utf-8' }); res.end(JSON.stringify(data)); };
  const redirect = (res, url) => { res.writeHead(303, { Location:url }); res.end(); };
  async function body(req,limit=131072,binary=false) {
    const chunks = []; let size = 0;
    for await (const chunk of req) { size += chunk.length; if (size>limit) throw new AppError(413,'Requisição muito grande.'); chunks.push(chunk); }
    const result=Buffer.concat(chunks);return binary?result:result.toString();
  }
  async function authenticate(req,memberOnly=false) {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ') || header.length>10000) throw new AppError(401, 'Entre na plataforma para continuar.');
    if (!config.supabaseUrl || !config.anon) throw new AppError(503, 'O serviço de login está indisponível.');
    let response;
    try { response = await fetcher(`${config.supabaseUrl}/auth/v1/user`, { headers:{ apikey:config.anon, Authorization:header }, signal:AbortSignal.timeout(10000), redirect:'error' }); }
    catch { throw new AppError(503,'O serviço de login não respondeu. Tente novamente.'); }
    if (!response.ok) throw new AppError(401, 'Sua sessão terminou. Entre novamente.');
    const user = await response.json();
    if (!/^[a-f0-9-]{36}$/i.test(user.id || '') || !user.email_confirmed_at) throw new AppError(403, 'Confirme seu e-mail para continuar.');
    if(memberOnly){
      const access=await fetcher(`${config.supabaseUrl}/rest/v1/member_access?select=email&email=eq.${encodeURIComponent(user.email||'')}&active=eq.true`,{headers:{apikey:config.anon,Authorization:header},redirect:'error',signal:AbortSignal.timeout(10000)});
      if(!access.ok||!(await access.json()).length)throw new AppError(403,'Seu acesso à plataforma não está ativo.');
    }
    if (!store.rate(user.id)) throw new AppError(429,'Aguarde um minuto antes de tentar novamente.');
    return user.id;
  }
  return http.createServer(async (req,res) => {
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('X-Frame-Options','DENY');
    res.setHeader('Content-Security-Policy', `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob: https://*.fbcdn.net https://*.facebook.com https://*.fbsbx.com; connect-src 'self' ${config.supabaseUrl || ''}; frame-ancestors 'none'; base-uri 'none'; form-action 'self'`);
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
      if (pathname===`${BASE}/api/config` && req.method==='GET') return send(res,200,{ready:ready(),budgetExecution:execution.enabled});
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
      const allowed = new Map([['status','GET'],['accounts','GET'],['overview','GET'],['daily','GET'],['assets','GET'],['start','POST'],['select','POST'],['disconnect','POST'],['workspace','GET,POST'],['today','GET'],['creative-analysis','GET'],['drafts','GET,POST'],['edit-draft','POST'],['cancel-draft','POST'],['execute-budget','POST'],['verify-execution','POST']]);
      allowed.set('commercial','GET');
      allowed.set('onboarding','GET');
      allowed.set('creative-proposals','GET,POST');allowed.set('edit-creative','POST');
      allowed.set('media','GET,POST');allowed.set('media-file','GET');allowed.set('attach-media','POST');
      allowed.set('publication-targets','GET');allowed.set('publications','GET,POST');allowed.set('verify-publication','POST');
      allowed.set('generate-image','GET,POST');
      allowed.set('ai-credentials','GET,POST');allowed.set('ai-remove','POST');allowed.set('ai-relay','POST');
      const action=pathname.slice(`${BASE}/api/`.length);
      if (!allowed.has(action)) throw new AppError(404,'Página não encontrada.');
      if (!allowed.get(action).split(',').includes(req.method)) throw new AppError(405,'Método não permitido.');
      if (req.method==='POST' && req.headers.origin!==config.origin) throw new AppError(403,'Origem inválida.');
      const owner=await authenticate(req,action.startsWith('ai-')||(config.byok&&['creative-proposals','generate-image'].includes(action)));
      if(action.startsWith('ai-')){
        if(!config.byok)throw new AppError(503,'Conexão individual de IA ainda não habilitada.');
        if(req.method==='GET')return send(res,200,ownAi.status(owner));
        let input;try{input=JSON.parse(await body(req,action==='ai-relay'?30*1024*1024:131072));}catch{throw new AppError(400,'Pedido de IA inválido.');}
        if(!input||typeof input!=='object'||Array.isArray(input))throw new AppError(400,'Pedido de IA inválido.');
        if(action==='ai-credentials')return send(res,200,await ownAi.save(owner,input));
        if(action==='ai-remove')return send(res,200,ownAi.remove(owner,input.revision));
        return send(res,200,await ownAi.relay(owner,input));
      }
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
      if(url.searchParams.has('account')&&url.searchParams.get('account')!==connection.account)throw new AppError(409,'A conta selecionada mudou em outra janela. Recarregue a página para continuar.');
      if(action==='media'){
        if(req.method==='GET')return send(res,200,{account:connection.account,media:store.mediaList(owner,connection.account)});
        if(url.searchParams.get('account')!==connection.account)throw new AppError(409,'Confirme a conta antes de enviar a imagem.');
        const bytes=await body(req,MAX_MEDIA_BYTES,true),metadata=inspectMedia(bytes);
        const live=store.get(owner);
        if(!live||live.account!==connection.account||live.token!==connection.token||live.expires<=Date.now())throw new AppError(409,'A conexão mudou durante o envio.');
        return send(res,201,{media:store.saveMedia(owner,connection.account,metadata,bytes)});
      }
      if(action==='media-file'){
        const id=url.searchParams.get('id');
        if(!/^[a-f0-9]{32}$/.test(id||''))throw new AppError(400,'Imagem inválida.');
        const image=store.media(owner,connection.account,id);
        if(!image)throw new AppError(404,'Imagem não encontrada nesta conta.');
        res.writeHead(200,{'Content-Type':image.mime,'Content-Length':image.size,'Content-Disposition':'attachment; filename="imagem.'+(image.mime==='image/png'?'png':'jpg')+'"'});return res.end(image.bytes);
      }
      const period=url.searchParams.get('period')||'last_7d';
      if(!['last_7d','last_30d','yesterday'].includes(period))throw new AppError(400,'Período inválido.');
      let payload;
      if(req.method==='POST'){
        try{payload=JSON.parse(await body(req));}catch{throw new AppError(400,'Requisição inválida.');}
        if(!payload||typeof payload!=='object'||Array.isArray(payload))throw new AppError(400,'Requisição inválida.');
        if(payload.account!==connection.account)throw new AppError(409,'A conta selecionada mudou. Atualize antes de salvar.');
      }
      if(action==='workspace'){
        if(req.method==='GET')return send(res,200,{account:connection.account,...store.workspace(owner,connection.account)});
        if(!Number.isSafeInteger(payload.revision)||payload.revision<0)throw new AppError(400,'Versão de configuração inválida.');
        const value=validateWorkspace(payload.value);
        const ids=Object.keys(value.campaigns);
        if(ids.length){
          const catalog=await meta.assets(connection.token,connection.account,period,'campaign');
          const known=new Set(catalog.rows.map(row=>row.id));
          if(ids.some(id=>!known.has(id)))throw new AppError(403,'Uma campanha não pertence ao catálogo autorizado desta conta.');
        }
        if(store.get(owner)?.account!==connection.account)throw new AppError(409,'A conta mudou durante a consulta. Recarregue a página.');
        return send(res,200,{account:connection.account,...store.saveWorkspace(owner,connection.account,value,payload.revision)});
      }
      if(action==='creative-proposals'){
        const generation=config.byok?(ownAi.status(owner).connected?createGeneration({store,provider:ownAi.providers(owner).text}):createGeneration({store,provider:createTextProvider()})):createGeneration({store,provider:textProvider});
        if(req.method==='GET')return send(res,200,{account:connection.account,capabilities:generation.capabilities(),proposals:store.creatives(owner,connection.account)});
        const assertConnection=(allowSelectionChange=false)=>{const live=store.get(owner);if(!live||(!allowSelectionChange&&live.account!==connection.account)||live.token!==connection.token||live.expires<=Date.now())throw new AppError(409,'A conexão mudou durante a geração. Recarregue a página.');};
        const accounts=await meta.accounts(connection.token);assertConnection();
        if(!accounts.some(item=>item.id===connection.account))throw new AppError(403,'Esta conta não está mais autorizada na Meta.');
        const proposal=await generation.generate(owner,connection.account,payload,assertConnection);
        assertConnection();return send(res,200,{proposal});
      }
      if(action==='generate-image'){
        const imageGeneration=config.byok?(ownAi.status(owner).connected?createImageGeneration({store,provider:ownAi.providers(owner).image}):createImageGeneration({store,provider:createImageProvider()})):createImageGeneration({store,provider:imageProvider});
        if(req.method==='GET')return send(res,200,imageGeneration.capabilities());
        const assertConnection=(allowSelectionChange=false)=>{const live=store.get(owner);if(!live||(!allowSelectionChange&&live.account!==connection.account)||live.token!==connection.token||live.expires<=Date.now())throw new AppError(409,'A conexão mudou durante a geração.');};
        const accounts=await meta.accounts(connection.token);assertConnection();
        if(!accounts.some(item=>item.id===connection.account))throw new AppError(403,'A conta não está mais autorizada na Meta.');
        const proposal=await imageGeneration.generate(owner,connection.account,payload,assertConnection);assertConnection();return send(res,200,{proposal});
      }
      if(action==='edit-creative'){
        if(!/^[a-f0-9]{32}$/.test(payload.id||'')||!Number.isSafeInteger(payload.revision))throw new AppError(400,'Proposta inválida.');
        return send(res,200,{proposal:store.editCreative(owner,connection.account,payload.id,payload.revision,validateCreativeContent(payload.content))});
      }
      if(action==='attach-media'){
        if(!/^[a-f0-9]{32}$/.test(payload.id||'')||!/^[a-f0-9]{32}$/.test(payload.mediaId||'')||!Number.isSafeInteger(payload.revision))throw new AppError(400,'Proposta ou imagem inválida.');
        return send(res,200,{proposal:store.attachMedia(owner,connection.account,payload.id,payload.revision,payload.mediaId)});
      }
      if(action==='publication-targets'){
        if(!publication.enabled)return send(res,200,{enabled:false,pages:[],adsets:[]});
        const targets=await meta.publicationTargets(connection.token,connection.account),live=store.get(owner);
        if(!live||live.account!==connection.account||live.token!==connection.token||live.expires<=Date.now())throw new AppError(409,'A conexão mudou durante a consulta.');
        return send(res,200,{enabled:true,...targets});
      }
      if(action==='publications'){
        if(req.method==='GET')return send(res,200,{account:connection.account,enabled:publication.enabled,publications:store.publications(owner,connection.account)});
        return send(res,200,{publication:await publication.publish(owner,connection.account,connection.token,payload)});
      }
      if(action==='verify-publication'){
        if(!/^[a-f0-9]{32}$/.test(payload.id||''))throw new AppError(400,'Publicação inválida.');
        return send(res,200,{publication:await publication.verify(owner,connection.account,connection.token,payload.id)});
      }
      if(action==='onboarding'){
        const catalog=await meta.assets(connection.token,connection.account,period,'campaign').catch(()=>null);
        const live=store.get(owner);
        if(!live||live.account!==connection.account||live.token!==connection.token||live.expires<=Date.now())throw new AppError(409,'A conexão mudou durante a consulta. Recarregue a página.');
        return send(res,200,onboarding({account:connection.account,workspace:store.workspace(owner,connection.account),campaigns:catalog?.rows||null,aiConnected:config.byok===true&&ownAi.status(owner).connected}));
      }
      if(action==='today'){
        const workspace=store.workspace(owner,connection.account);
        const [summary,catalog]=await Promise.all([meta.overview(connection.token,connection.account,period),meta.assets(connection.token,connection.account,period,'campaign')]);
        return send(res,200,{account:connection.account,period,workspace,summary,measurement:measurement(summary,workspace.value.goal),...analyzeCampaigns(catalog.rows,workspace.value,period),rows:catalog.rows.map(r=>({...r,measurement:campaignMeasurement(r,workspace.value)})),fetchedAt:new Date().toISOString()});
      }
      if(action==='creative-analysis'){
        const workspace=store.workspace(owner,connection.account);
        const [ads,campaigns]=await Promise.all([meta.assets(connection.token,connection.account,period,'ad'),meta.assets(connection.token,connection.account,period,'campaign')]);
        return send(res,200,{account:connection.account,period,rows:rankCreatives(ads.rows,campaigns.rows,workspace.value),fetchedAt:new Date().toISOString()});
      }
      if(action==='commercial'){
        const accounts=await meta.accounts(connection.token),account=accounts.find(item=>item.id===connection.account);
        if(!account)throw new AppError(403,'Esta conta não está disponível na Meta.');
        const window=commercialWindow(period,account.timezone);
        const [data,campaigns]=await Promise.all([
          crm.load({authorization:req.headers.authorization,owner,account:connection.account,window}),
          meta.assets(connection.token,connection.account,period,'campaign').catch(()=>null)
        ]);
        const live=store.get(owner);
        if(!live||live.account!==connection.account||live.token!==connection.token||live.expires<=Date.now())throw new AppError(409,'A conexão mudou durante a consulta. Recarregue a página.');
        const workspace=store.workspace(owner,connection.account).value;
        const report=commercialReport({account:connection.account,catalog:data.catalog,snapshot:data.snapshot,window,calendar:workspace.calendar,now:new Date(data.asOf)});
        return send(res,200,{...report,sources:{crm:{name:'CRM',status:'ready',account:connection.account,currency:report.currency,window,fetchedAt:report.asOf,coverage:report.coverage},meta:{name:'Meta',status:campaigns?'ready':'unavailable',account:connection.account,currency:account.currency,window,fetchedAt:campaigns?new Date().toISOString():null}},analysis:analyzeCommercial({report,campaigns:campaigns?.rows||null,currency:account.currency,workspace,period})});
      }
      if(action==='drafts'){
        if(req.method==='GET')return send(res,200,{account:connection.account,drafts:store.drafts(owner,connection.account).map(d=>({...d,execution:store.execution(owner,connection.account,d.id)})),executionAvailable:execution.enabled});
        if(typeof payload.requestId!=='string'||!/^[a-zA-Z0-9_-]{16,80}$/.test(payload.requestId))throw new AppError(400,'Identificador da solicitação inválido.');
        if(!['campaign','adset'].includes(payload.level)||!/^\d+$/.test(payload.assetId||''))throw new AppError(400,'Selecione uma campanha ou conjunto.');
        const [catalog,accounts]=await Promise.all([meta.assets(connection.token,connection.account,period,payload.level),meta.accounts(connection.token)]);
        const row=catalog.rows.find(row=>row.id===payload.assetId),account=accounts.find(row=>row.id===connection.account);
        if(!row||!account)throw new AppError(403,'O item não está disponível nesta conta.');
        if(store.get(owner)?.account!==connection.account)throw new AppError(409,'A conta mudou durante a consulta. Recarregue a página.');
        return send(res,201,{draft:store.createDraft(owner,connection.account,payload.requestId,budgetProposal(payload,row,account.currency,period)),executionAvailable:execution.enabled});
      }
      if(action==='edit-draft'){
        if(typeof payload.id!=='string'||!/^[a-f0-9]{32}$/.test(payload.id)||!Number.isSafeInteger(payload.revision)||payload.revision<1)throw new AppError(400,'Informe o rascunho e a versão que está sendo revisada.');
        if(Object.keys(payload).some(key=>!['account','id','revision','amount','reason'].includes(key)))throw new AppError(400,'Edite apenas o orçamento e a justificativa.');
        const current=store.draft(owner,connection.account,payload.id);
        if(!current)throw new AppError(404,'Rascunho não encontrado nesta conta.');
        if(current.status!=='draft'||current.revision!==payload.revision)throw new AppError(409,'O rascunho mudou ou já entrou em execução. Reabra a revisão atual.');
        const original=current.proposal;
        if(original.kind!=='daily_budget')throw new AppError(400,'Este rascunho não é um ajuste de orçamento.');
        const [catalog,accounts]=await Promise.all([meta.assets(connection.token,connection.account,original.period,original.level),meta.accounts(connection.token)]);
        const row=catalog.rows.find(row=>row.id===original.assetId),account=accounts.find(row=>row.id===connection.account);
        if(!row||!account)throw new AppError(403,'O item não está disponível nesta conta.');
        const live=store.get(owner);
        if(!live||live.account!==connection.account||live.token!==connection.token||live.expires<=Date.now())throw new AppError(409,'A conexão mudou durante a consulta. Recarregue a página.');
        const proposal=budgetProposal({...payload,level:original.level,assetId:original.assetId},row,account.currency,original.period);
        return send(res,200,{draft:store.editDraft(owner,connection.account,payload.id,payload.revision,proposal),executionAvailable:execution.enabled});
      }
      if(action==='execute-budget'||action==='verify-execution'){
        if(typeof payload.id!=='string'||!/^[a-f0-9]{32}$/.test(payload.id))throw new AppError(400,'Rascunho inválido.');
        const result=action==='execute-budget'?await execution.applyBudget(owner,connection.account,connection.token,payload):await execution.verify(owner,connection.account,payload.id,connection.token);
        return send(res,200,{...result,executionAvailable:execution.enabled});
      }
      if(action==='cancel-draft'){
        if(typeof payload.id!=='string'||!Number.isSafeInteger(payload.revision))throw new AppError(400,'Rascunho inválido.');
        return send(res,200,{draft:store.cancelDraft(owner,connection.account,payload.id,payload.revision)});
      }
      if(action==='assets'){
        const level=url.searchParams.get('level')||'campaign',catalog=await meta.assets(connection.token,connection.account,period,level),workspace=store.workspace(owner,connection.account).value;
        const campaigns=level==='campaign'?catalog:await meta.assets(connection.token,connection.account,period,'campaign'),byId=new Map(campaigns.rows.map(r=>[r.id,r]));
        return send(res,200,{...catalog,rows:catalog.rows.map(r=>({...r,measurement:campaignMeasurement({...r,objective:level==='campaign'?r.objective:byId.get(r.campaignId)?.objective},workspace)})),fetchedAt:new Date().toISOString()});
      }
      if(action==='daily')return send(res,200,await meta.daily(connection.token,connection.account,period));
      return send(res,200,await meta.overview(connection.token,connection.account,url.searchParams.get('period') || 'last_7d'));
    } catch(error) {
      if (pathname===`${BASE}/callback`) return redirect(res,`${BASE}/?result=failed`);
      return send(res,error instanceof AppError?error.status:500,{error:error instanceof AppError?error.message:'Não foi possível concluir esta ação. Tente novamente.',...(error instanceof CommercialSourceError?{source:error.source}:{})});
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

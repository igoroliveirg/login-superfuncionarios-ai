import http from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import {AsyncLocalStorage} from 'node:async_hooks';
import { createStore } from './store.mjs';
import { AppError, createMeta, loginUrl, verifySignedRequest } from './meta.mjs';
import { validateWorkspace, measurement,campaignMeasurement, analyzeCampaigns, rankCreatives, budgetProposal } from './workspace.mjs';
import {createExecution} from './execution.mjs';
import {followupWindow,followupSnapshot} from './budget-followup.mjs';
import {commercialReport} from './commercial.mjs';
import {analyzeCommercial} from './commercial-analysis.mjs';
import {generationConfiguration,createTextProvider,createGeneration,validateCreativeContent} from './generation.mjs';
import {createCommercialSource,commercialWindow,CommercialSourceError} from './crm-source.mjs';
import {inspectMedia,MAX_MEDIA_BYTES} from './media.mjs';
import {createPublication} from './publication.mjs';
import {imageConfiguration,createImageProvider,createImageGeneration} from './image-generation.mjs';
import {createByok} from './byok.mjs';
import {onboarding} from './onboarding.mjs';
import {validateWorkbench} from './workbench.mjs';
import {groupCreatives} from './creative-groups.mjs';
import {comparisonWindows,compareSnapshots} from './period-comparison.mjs';
import {experimentInput,captureExperiment,newExperiment,observationSummary} from './experiments.mjs';
import {resolveLineage} from './creative-lineage.mjs';
import {bindExperimentPublication} from './experiment-publication.mjs';
import {auditSnapshot,createCampaignAudit,publicCampaignAudit} from './campaign-audit.mjs';
import {creativeTagSource,validateCreativeTags,annotationView,createTagSuggestion} from './creative-tags.mjs';
import {resolveRecommendationOrigin} from './recommendation-origin.mjs';
import {createMemberAuthorization} from './member-authorization.mjs';
import {validateAutomation,evaluateAutomation,previewBudget,createAutomationWorker,AUTOMATION_CONFIRMATION,BUDGET_AUTOMATION_CONFIRMATION,AUDIT_AUTOMATION_CONFIRMATION} from './automations.mjs';
import {createContent} from './content.mjs';
import {createContentHttp} from './content-http.mjs';
import {createContentAssets} from './content-assets.mjs';
import {decodeContentImage} from './content-image.mjs';
import {createContentOperationsHttp,contentOperationRoutes,contentHttpError} from './content-operations-http.mjs';
import {createContentServices} from './content-services.mjs';
import {ContentDeliveryError} from './content-delivery.mjs';
import {createContentWorker} from './content-worker.mjs';

export const BASE = '/integracoes/meta';
const MAX_CONTENT_ASSIST_BODY_BYTES=Math.ceil((20*1024*1024)*4/3)+64*1024;
const publicFiles = new Map([
  [`${BASE}/visual-editor.js`, ['visual-editor.js', 'application/javascript; charset=utf-8']],
  [`${BASE}/visual-composition.js`, ['visual-composition.js', 'application/javascript; charset=utf-8']],
  [`${BASE}/content-composition.js`, ['content-composition.js', 'application/javascript; charset=utf-8']],
  [`${BASE}/credenciais/`, ['credentials.html', 'text/html; charset=utf-8']],
  [`${BASE}/credentials.js`, ['credentials.js', 'application/javascript; charset=utf-8']],
  [`${BASE}/bussola/privacidade/`, ['bussola-privacy.html', 'text/html; charset=utf-8']],
  [`${BASE}/bussola/exclusao/`, ['bussola-deletion.html', 'text/html; charset=utf-8']],
  [`${BASE}/legal.css`, ['legal.css', 'text/css; charset=utf-8']],
  [`${BASE}/`, ['index.html', 'text/html; charset=utf-8']],
  [`${BASE}/app.js`, ['app.js', 'application/javascript; charset=utf-8']],
  [`${BASE}/style.css`, ['style.css', 'text/css; charset=utf-8']],
  [`${BASE}/workspace.css`, ['workspace.css', 'text/css; charset=utf-8']],
  [`${BASE}/platform-theme.css`, ['platform-theme.css', 'text/css; charset=utf-8']],
  // Backwards-compatible URL for already indexed legal pages; same current theme bytes.
  [`${BASE}/stardust.css`, ['platform-theme.css', 'text/css; charset=utf-8']],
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
  let contentPublishingEvidence,contentOAuthEvidence,contentCapabilities,contentInsightsEvidence;
  if(env.CONTENT_INSTAGRAM_EVIDENCE){try{contentPublishingEvidence=JSON.parse(env.CONTENT_INSTAGRAM_EVIDENCE);}catch{throw Error('Invalid content Instagram evidence configuration');}}
  if(env.CONTENT_INSTAGRAM_OAUTH_EVIDENCE){try{contentOAuthEvidence=JSON.parse(env.CONTENT_INSTAGRAM_OAUTH_EVIDENCE);}catch{throw Error('Invalid content Instagram OAuth evidence configuration');}}
  if(env.CONTENT_INSTAGRAM_CAPABILITIES){try{contentCapabilities=JSON.parse(env.CONTENT_INSTAGRAM_CAPABILITIES);if(!contentCapabilities||Array.isArray(contentCapabilities)||typeof contentCapabilities!=='object')throw Error();}catch{throw Error('Invalid content Instagram capabilities configuration');}}
  if(env.CONTENT_INSTAGRAM_INSIGHTS_EVIDENCE){try{contentInsightsEvidence=JSON.parse(env.CONTENT_INSTAGRAM_INSIGHTS_EVIDENCE);}catch{throw Error('Invalid content Instagram insights evidence configuration');}}
  const contentOAuth={enabled:env.CONTENT_INSTAGRAM_LOGIN_ENABLED==='1',appId:env.INSTAGRAM_LOGIN_APP_ID,appSecret:env.INSTAGRAM_LOGIN_APP_SECRET,callbackUrl:origin+BASE+'/content-callback',scopes:['instagram_business_basic','instagram_business_content_publish','instagram_business_manage_insights'],evidence:contentOAuthEvidence};
  return { origin, version, byok:env.META_BYOK_ENABLED==='1', appId:env.META_APP_ID || '1191063779877265', configId:env.META_CONFIG_ID || '1790076762418542', secret:env.META_APP_SECRET || '', enabled:env.META_LOGIN_ENABLED === '1', budgetExecution:env.META_BUDGET_EXECUTION_ENABLED==='1',publication:env.META_AD_PUBLICATION_ENABLED==='1', ai:generationConfiguration(env),images:imageConfiguration(env),supabaseUrl:env.SUPABASE_URL, anon:env.SUPABASE_ANON_KEY,contentDbPath:env.CONTENT_DB_PATH||null,contentDataKey:env.CONTENT_DATA_KEY||null,contentPublishingEnabled:env.CONTENT_INSTAGRAM_PUBLISH_ENABLED==='1',contentWorkerEnabled:env.CONTENT_WORKER_ENABLED==='1',contentPublishingEvidence,contentOAuth,contentCapabilities,contentInsightsEvidence,contentInsightsEnabled:env.CONTENT_INSTAGRAM_INSIGHTS_ENABLED==='1' };
}

export function createServer({ config, store, content=null, contentAssets=null, contentServices=null, meta = createMeta(config), fetcher = fetch, membership=createMemberAuthorization(config,fetcher), crm = createCommercialSource(config,fetcher),textProvider=createTextProvider(config.ai,fetcher),imageProvider=createImageProvider(config.images,fetcher) }) {
  if(config.contentWorkerEnabled===true&&(!membership.configured||config.contentPublishingEnabled!==true))throw Error('Content worker requires explicit publishing enablement and recurring member verification');
  async function budgetRow(row,connection,period,level){
    if(!row||level!=='adset'||row.objective||!row.campaignId)return row;
    const parents=await meta.assets(connection.token,connection.account,period,'campaign');
    return {...row,objective:parents.rows.find(parent=>parent.id===row.campaignId)?.objective||null};
  }
  const execution=createExecution({store,meta,enabled:config.budgetExecution===true});
  const publication=createPublication({store,meta,enabled:config.publication===true});
  const ownAi=createByok({store,fetcher,assertMember:owner=>contentMembership.assertActive(owner)});
  const contentRequests=new AsyncLocalStorage();
  const contentMembership={get configured(){return membership.configured;},async assertActive(owner){
    const request=contentRequests.getStore();
    if(request?.owner){
      if(request.owner!==owner||await authenticate(request.req,true,false)!==owner)throw new AppError(409,'A sessão mudou durante o processamento.');
      return;
    }
    await membership.assertActive(owner);
  }};
  contentServices??=createContentServices({config,content,assets:contentAssets,byok:ownAi,membership:contentMembership,fetcher,store});
  const campaignAudit=createCampaignAudit({store,ownAi});
  const tagSuggestion=createTagSuggestion({store,ownAi});
  const contentHttp=createContentHttp(content,contentAssets,{...contentServices,assertMember:owner=>contentMembership.assertActive(owner)});
  const contentOperations=createContentOperationsHttp({content,byok:ownAi,...contentServices});
  const secure = config.origin.startsWith('https:'), cookieName = secure ? '__Secure-sf_meta_flow' : 'sf_meta_flow';
  const cookie = (nonce, age) => `${cookieName}=${nonce}; Path=${BASE}; HttpOnly; SameSite=Lax; Max-Age=${age}${secure?'; Secure':''}`;
  const socialCookieName=secure?'__Secure-sf_content_flow':'sf_content_flow';
  const socialCookie=(nonce,age)=>`${socialCookieName}=${nonce}; Path=${BASE}; HttpOnly; SameSite=Lax; Max-Age=${age}${secure?'; Secure':''}`;
  const socialNonce=req=>(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(`${socialCookieName}=`))?.slice(socialCookieName.length+1);
  const ready = () => Boolean(config.secret && config.enabled && config.supabaseUrl && config.anon);
  const send = (res, status, data) => { res.writeHead(status, { 'Content-Type':'application/json; charset=utf-8' }); res.end(JSON.stringify(data)); };
  const redirect = (res, url) => { res.writeHead(303, { Location:url }); res.end(); };
  async function body(req,limit=131072,binary=false) {
    const chunks = []; let size = 0;
    for await (const chunk of req) { size += chunk.length; if (size>limit) throw new AppError(413,'Requisição muito grande.'); chunks.push(chunk); }
    const result=Buffer.concat(chunks);return binary?result:result.toString();
  }
  async function authenticate(req,memberOnly=false,enforceRate=true) {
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
    if (enforceRate&&!store.rate(user.id,req.method==='GET')) throw new AppError(429,'Aguarde um minuto antes de tentar novamente.');
    return user.id;
  }
  const server=http.createServer((req,res)=>contentRequests.run({req},async()=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('X-Frame-Options','DENY');
    res.setHeader('Content-Security-Policy', `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob: https://*.fbcdn.net https://*.facebook.com https://*.fbsbx.com; connect-src 'self' ${config.supabaseUrl || ''}; frame-ancestors 'none'; base-uri 'none'; form-action 'self'`);
    let pathname='';
    try {
      const url = new URL(req.url,config.origin); pathname=url.pathname;
      if(pathname.startsWith(`${BASE}/content-delivery/`)){
        if(!contentServices.delivery)throw new AppError(404,'Arquivo temporário não disponível.');
        const file=await contentServices.delivery.readDelivery(req.url,{method:req.method});
        res.writeHead(file.status,file.headers);return res.end(file.bytes);
      }
      if (pathname==='/healthz' && req.method==='GET') return send(res,200,{status:'ok',meta_ready:ready()});
      if (pathname===BASE && req.method==='GET') return redirect(res,`${BASE}/`);
      const file = publicFiles.get(pathname);
      if (file && ['GET','HEAD'].includes(req.method)) {
        res.writeHead(200,{'Content-Type':file[1]});
        return res.end(req.method==='HEAD'?undefined:readFileSync(new URL(`./public/${file[0]}`,import.meta.url)));
      }
      if (pathname===`${BASE}/api/config` && req.method==='GET') return send(res,200,{ready:ready(),budgetExecution:execution.enabled});
      if(pathname===`${BASE}/content-callback`&&req.method==='GET'){
        res.setHeader('Set-Cookie',socialCookie('',0));
        if(!contentServices.social)throw new AppError(503,'Conexão editorial indisponível.');
        if([...url.searchParams.keys()].some(k=>!['state','code','error','error_description','error_reason'].includes(k))||url.searchParams.getAll('state').length!==1||url.searchParams.getAll('code').length!==1||url.searchParams.has('error'))throw new AppError(400,'Não foi possível concluir a conexão.');
        await contentServices.social.complete({state:url.searchParams.get('state'),code:url.searchParams.get('code'),browserNonce:socialNonce(req)});
        return redirect(res,'/#conteudo');
      }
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
      allowed.set('commercial-records','GET');
      allowed.set('onboarding','GET');
      allowed.set('workbench','GET,POST');
      allowed.set('period-comparison','GET');
      allowed.set('experiments','GET,POST');
      allowed.set('automations','GET,POST');
      allowed.set('campaign-audits','GET,POST');
      allowed.set('creative-tags','GET,POST');
      allowed.set('creative-delivery','GET');
      allowed.set('recommendation-history','GET');
      allowed.set('budget-followup','GET,POST');
      allowed.set('creative-proposals','GET,POST');allowed.set('edit-creative','POST');
      allowed.set('media','GET,POST');allowed.set('media-file','GET');allowed.set('attach-media','POST');
      allowed.set('publication-targets','GET');allowed.set('publications','GET,POST');allowed.set('verify-publication','POST');
      allowed.set('generate-image','GET,POST');
      allowed.set('ai-credentials','GET,POST');allowed.set('ai-remove','POST');allowed.set('ai-relay','POST');
      allowed.set('content-workspace','GET');allowed.set('content-save','POST');allowed.set('content-record','GET');
      allowed.set('content-assets','GET,POST');allowed.set('content-asset-file','GET');
      for(const [name,methods] of contentOperationRoutes)allowed.set(name,methods);
      const action=pathname.slice(`${BASE}/api/`.length);
      if (!allowed.has(action)) throw new AppError(404,'Página não encontrada.');
      if (!allowed.get(action).split(',').includes(req.method)) throw new AppError(405,'Método não permitido.');
      if (req.method==='POST' && req.headers.origin!==config.origin) throw new AppError(403,'Origem inválida.');
      const contentAction=contentOperationRoutes.has(action)||['content-workspace','content-save','content-record','content-assets','content-asset-file'].includes(action);
      const owner=await authenticate(req,contentAction||action==='campaign-audits'||action.startsWith('ai-')||(config.byok&&['creative-proposals','generate-image','automations'].includes(action)));
      contentRequests.getStore().owner=owner;
      if(contentAction){
        if(contentOperationRoutes.has(action)){
          let input;
          if(req.method==='POST'){const raw=await body(req,action==='content-assist'?MAX_CONTENT_ASSIST_BODY_BYTES:action==='content-sources'?2*1024*1024:131072);try{input=JSON.parse(raw);}catch{throw new AppError(400,'Pedido de conteúdo inválido.');}}
          await contentMembership.assertActive(owner);
          let browserNonce;
          if(action==='content-connections'&&input?.operation==='start'){
            const prior=socialNonce(req);browserNonce=/^[A-Za-z0-9_-]{32,128}$/.test(prior||'')?prior:randomBytes(32).toString('base64url');
          }
          const result=await contentOperations.handle(owner,action,req.method,url,input,{browserNonce});
          if(browserNonce)res.setHeader('Set-Cookie',socialCookie(browserNonce,600));
          return send(res,result.status,result.data);
        }
        if(action==='content-asset-file'){
          const {asset,bytes}=await contentHttp.assetFile(owner,url);
          res.writeHead(200,{'Content-Type':asset.mime,'Content-Length':bytes.length,'Content-Disposition':`inline; filename="image.${asset.mime==='image/png'?'png':'jpg'}"`});
          return res.end(bytes);
        }
        if(action==='content-assets'){
          if(req.method==='GET')return send(res,200,await contentHttp.assetList(owner,url));
          const metadata=req.headers['x-content-metadata'];
          if(typeof metadata!=='string'||metadata.length>8192||!/^[A-Za-z0-9_-]+$/.test(metadata))throw new AppError(400,'Informe a origem e o direito de uso da imagem.');
          let input;try{input=JSON.parse(Buffer.from(metadata,'base64url').toString('utf8'));}catch{throw new AppError(400,'Dados da imagem inválidos.');}
          const beforeCommit=async()=>{
            if(await authenticate(req,true,false)!==owner)throw new AppError(409,'A sessão mudou durante o envio. Entre novamente.');
          };
          return send(res,201,{asset:await contentHttp.assetUpload(owner,input,await body(req,5*1024*1024,true),{beforeCommit})});
        }
        if(action==='content-workspace')return send(res,200,contentHttp.workspace(owner,url));
        if(action==='content-record')return send(res,200,contentHttp.record(owner,url));
        const rawContent=await body(req);
        let input;try{input=JSON.parse(rawContent);}catch{throw new AppError(400,'Requisição de conteúdo inválida.');}
        const result=await contentHttp.save(owner,input);
        return send(res,result.status,{record:result.record});
      }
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
      if(action==='workbench'){
        if(req.method==='GET')return send(res,200,store.workbench(owner,connection.account));
        if(!Number.isSafeInteger(payload.revision)||payload.revision<0)throw new AppError(400,'Versão inválida.');
        return send(res,200,store.saveWorkbench(owner,connection.account,validateWorkbench(payload.value),payload.revision));
      }
      if(action==='creative-delivery'){
        const adId=url.searchParams.get('adId');if(!/^\d+$/.test(adId||''))throw new AppError(400,'Anúncio inválido.');
        const result=await meta.creativeDelivery(connection.token,connection.account,period,adId);
        const current=store.get(owner);if(!current||current.account!==connection.account||current.token!==connection.token||current.expires<=Date.now())throw new AppError(409,'A conexão mudou. Consulte novamente.');
        return send(res,200,result);
      }
      if(action==='creative-tags'){
        const adId=req.method==='GET'?url.searchParams.get('adId'):payload.adId;
        if(typeof adId!=='string'||!/^\d+$/.test(adId))throw new AppError(400,'Anúncio inválido.');
        const credentialRevision=store.aiCredential(owner)?.revision;
        const catalog=await meta.assets(connection.token,connection.account,period,'ad'),row=catalog.rows.find(r=>r.id===adId);if(!row)throw new AppError(403,'Anúncio fora do catálogo autorizado.');
        const source=creativeTagSource(row),current=store.creativeAnnotation(owner,connection.account,source.subject);
        if(req.method==='GET')return send(res,200,{annotation:annotationView(current,source),aiEnabled:config.byok===true&&!!credentialRevision,ai:ownAi.status(owner)});
        const assertCurrent=()=>{const c=store.get(owner);if(!c||c.token!==connection.token||c.account!==connection.account||c.expires<=Date.now())throw new AppError(409,'A conexão mudou.');};assertCurrent();
        if(payload.signature!==source.signature||payload.revision!==(current?.revision||0))throw new AppError(409,'A peça ou classificação mudou. Reabra o editor.');
        if(payload.operation==='save')return send(res,200,{annotation:annotationView(store.saveCreativeAnnotation(owner,connection.account,source,payload.revision,{manual:validateCreativeTags(payload.tags)}),source)});
        if(payload.operation!=='suggest'||payload.confirmation!=='CLASSIFICAR TEXTO COM MINHA OPENAI')throw new AppError(400,'Confirme a classificação textual e a cobrança na sua OpenAI.');
        if(config.byok!==true||!credentialRevision)throw new AppError(403,'Conecte sua própria OpenAI.');
        if(payload.credentialRevision!==credentialRevision)throw new AppError(409,'A chave mudou desde a revisão. Reabra a classificação e confirme novamente.');
        await authenticate(req,true);
        const guard=()=>{assertCurrent();if(store.aiCredential(owner)?.revision!==credentialRevision)throw new AppError(409,'A chave foi alterada ou removida.');};
        const result=await tagSuggestion.suggest(owner,connection.account,source,guard,credentialRevision);guard();
        const saved=store.saveCreativeAnnotation(owner,connection.account,source,payload.revision,{suggestion:{tags:result.tags,signature:source.signature,source:'ai_text',model:'gpt-4.1-mini',at:Date.now()}});
        return send(res,200,{annotation:annotationView(saved,source),reused:result.reused,ai:ownAi.status(owner)});
      }
      if(action==='campaign-audits'){
        if(req.method==='GET')return send(res,200,{enabled:config.byok===true,ai:ownAi.status(owner),audits:store.campaignAudits(owner,connection.account).map(publicCampaignAudit)});
        if(config.byok!==true||!store.aiCredential(owner))throw new AppError(403,'Conecte sua própria OpenAI antes de solicitar uma análise.');
        if(payload.confirmation!=='ANALISAR COM MINHA OPENAI')throw new AppError(400,'Confirme a análise e a cobrança na sua OpenAI.');
        const credentialRevision=store.aiCredential(owner).revision;
        if(payload.credentialRevision!==credentialRevision)throw new AppError(409,'A chave mudou desde a revisão. Atualize a análise e confirme novamente.');
        const [catalog,accounts]=await Promise.all([meta.assets(connection.token,connection.account,period,'campaign'),meta.accounts(connection.token)]),workspace=store.workspace(owner,connection.account);
        const accountInfo=accounts.find(a=>a.id===connection.account);if(!accountInfo)throw new AppError(403,'Conta indisponível para análise.');
        const snapshot=auditSnapshot({rows:catalog.rows,workspace,period,campaignIds:payload.campaignIds,accountInfo});
        const assertAuthorized=()=>{
          const c=store.get(owner);if(!c||c.token!==connection.token||c.account!==connection.account||c.expires<=Date.now()||store.aiCredential(owner)?.revision!==credentialRevision||store.workspace(owner,connection.account).revision!==workspace.revision)throw new AppError(409,'Conexão ou contexto alterado. Atualize antes de analisar.');
        };
        return send(res,200,await campaignAudit.analyze(owner,connection.account,snapshot,assertAuthorized,{credentialRevision}));
      }
      if(action==='automations'){
        if(req.method==='GET')return send(res,200,{workerEnabled:config.automations===true,budgetEnabled:config.budgetExecution===true,auditEnabled:config.byok===true&&membership.configured,ai:ownAi.status(owner),automations:store.automations(owner,connection.account).map(r=>({...r,runs:store.automationRuns(owner,connection.account,r.id),actions:store.automationActions(owner,connection.account,r.id),versions:store.automationVersions(owner,connection.account,r.id)}))});
        if(payload.operation==='verify-budget'){
          if(typeof payload.id!=='string'||typeof payload.actionId!=='string')throw new AppError(400,'Ajuste inválido.');
          const action=store.automationActions(owner,connection.account,payload.id).find(a=>a.id===payload.actionId);if(!action)throw new AppError(404,'Ajuste não encontrado.');
          if(action.status==='verified')return send(res,200,{verified:true});
          if(Date.now()-action.created<60000)throw new AppError(409,'Aguarde o envio em curso antes de verificar.');
          const observed=await meta.readBudget(connection.token,connection.account,'campaign',action.assetId);
          const live=store.get(owner);if(!live||live.token!==connection.token||live.account!==connection.account||live.expires<=Date.now())throw new AppError(409,'A conexão mudou.');
          const verified=observed.dailyBudgetMinor===action.afterMinor&&observed.currency===action.currency;
          store.finishAutomationAction(owner,connection.account,action.id,verified?'verified':'uncertain',{message:verified?'Orçamento verificado na Meta.':'Valor ainda diferente. Não houve reenvio.',observedMinor:observed.dailyBudgetMinor,verifiedAt:Date.now()});
          return send(res,200,{verified});
        }
        if(['activate','suspend'].includes(payload.operation)){
          if(typeof payload.id!=='string'||!Number.isSafeInteger(payload.revision))throw new AppError(400,'Rotina ou versão inválida.');
          if(payload.operation==='activate'){
            if(config.automations!==true)throw new AppError(503,'O serviço recorrente não está habilitado neste ambiente.');
            const rule=store.automation(owner,connection.account,payload.id);if(!rule)throw new AppError(404,'Rotina não encontrada.');
            if(rule.value.action==='budget'&&config.budgetExecution!==true)throw new AppError(503,'Execução de orçamento desabilitada.');
            if(rule.value.action==='audit'&&(config.byok!==true||!store.aiCredential(owner)))throw new AppError(403,'Auditoria recorrente exige sua própria chave OpenAI.');
            if(rule.value.action==='audit')await membership.assertActive(owner);
            if(payload.confirmation!==(rule.value.action==='budget'?BUDGET_AUTOMATION_CONFIRMATION:rule.value.action==='audit'?AUDIT_AUTOMATION_CONFIRMATION:AUTOMATION_CONFIRMATION))throw new AppError(400,'Confirme o escopo, limites e cobrança antes de ativar.');
          }
          return send(res,200,{automation:store.setAutomationStatus(owner,connection.account,payload.id,payload.revision,payload.operation==='activate'?'active':'suspended',Date.now(),payload.credentialRevision)});
        }
        if(!['simulate','create','edit'].includes(payload.operation))throw new AppError(400,'Operação inválida.');
        const value=validateAutomation(payload.value);
        const catalog=await meta.assets(connection.token,connection.account,value.period,'campaign');
        const live=store.get(owner);if(!live||live.token!==connection.token||live.account!==connection.account||live.expires<=Date.now())throw new AppError(409,'A conexão mudou.');
        const result=evaluateAutomation(value,catalog.rows);
        if(result.missing.length)throw new AppError(403,'Há campanhas fora do catálogo autorizado neste período.');
        if(value.action==='budget'){
          let reserved=payload.id?store.automation(owner,connection.account,payload.id)?.value.totalChangeMinor||0:0;
          for(const item of result.items.filter(i=>i.matched)){
            const actual=await meta.readBudget(connection.token,connection.account,'campaign',item.id);
            item.budget=previewBudget(value,actual,reserved);if(item.budget.allowed)reserved+=item.budget.delta;
          }
          const selected=store.get(owner);if(!selected||selected.token!==connection.token||selected.account!==connection.account||selected.expires<=Date.now())throw new AppError(409,'A conexão mudou.');
        }
        if(payload.operation==='simulate')return send(res,200,{result});
        if(payload.operation==='edit'){
          if(typeof payload.id!=='string'||!Number.isSafeInteger(payload.revision))throw new AppError(400,'Rotina ou versão inválida.');
          return send(res,200,{automation:store.editAutomation(owner,connection.account,payload.id,payload.revision,value),result});
        }
        return send(res,201,{automation:store.createAutomation(owner,connection.account,value),result});
      }
      if(action==='experiments'){
        if(req.method==='GET')return send(res,200,{experiments:store.experiments(owner,connection.account)});
        if(payload.operation==='bind-publication')return send(res,200,{experiment:await bindExperimentPublication({store,meta,owner,account:connection.account,token:connection.token,input:payload})});
        const existing=store.experiments(owner,connection.account).find(e=>e.id===payload.id);
        if(payload.operation==='close'){
          if(!existing||existing.status!=='observing'||existing.revision!==payload.revision)throw new AppError(409,'O teste mudou ou já foi encerrado.');
          if(typeof payload.conclusion!=='string'||!payload.conclusion.trim()||payload.conclusion.length>2000)throw new AppError(400,'Registre sua conclusão e as limitações observadas.');
          return send(res,200,{experiment:store.saveExperiment(owner,connection.account,null,{...existing,status:'closed',conclusion:payload.conclusion.trim(),revision:existing.revision+1},existing.revision)});
        }
        if(!['create','observe'].includes(payload.operation))throw new AppError(400,'Operação de teste inválida.');
        if(payload.operation==='create'&&!/^[a-zA-Z0-9_-]{16,80}$/.test(payload.requestId||''))throw new AppError(400,'Identificador da solicitação inválido.');
        if(payload.operation==='observe'&&(!existing||existing.status!=='observing'||existing.revision!==payload.revision))throw new AppError(409,'O teste mudou ou foi encerrado.');
        const input=payload.operation==='create'?experimentInput(payload):existing;
        const [ads,campaigns]=await Promise.all([meta.assets(connection.token,connection.account,period,'ad'),meta.assets(connection.token,connection.account,period,'campaign')]);
        const live=store.get(owner);if(!live||live.account!==connection.account||live.token!==connection.token||live.expires<=Date.now())throw new AppError(409,'A conexão mudou. Atualize antes de salvar.');
        const snapshot=captureExperiment(rankCreatives(ads.rows,campaigns.rows,store.workspace(owner,connection.account).value),input,period);
        if(payload.operation==='create')return send(res,201,{experiment:store.saveExperiment(owner,connection.account,payload.requestId,newExperiment(input,snapshot))});
        if(existing.binding?.baselinePending){
          const value={...existing,revision:existing.revision+1,baseline:snapshot,binding:{...existing.binding,baselinePending:false}};
          return send(res,200,{experiment:store.saveExperiment(owner,connection.account,null,value,existing.revision),baselineStarted:true});
        }
        const last=existing.observations.at(-1)?.snapshot||existing.baseline;
        if(JSON.stringify([last.original,last.variant])===JSON.stringify([snapshot.original,snapshot.variant]))return send(res,200,{experiment:existing,unchanged:true});
        if(existing.observations.length>=60)throw new AppError(422,'Este teste atingiu 60 observações. Encerre-o com sua conclusão.');
        const value={...existing,revision:existing.revision+1,observations:[...existing.observations,{snapshot,assessment:observationSummary(existing,snapshot)}]};
        return send(res,200,{experiment:store.saveExperiment(owner,connection.account,null,value,existing.revision)});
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
        let lineage=null;
        if(payload.lineage){
          const [ads,campaigns]=await Promise.all([meta.assets(connection.token,connection.account,period,'ad'),meta.assets(connection.token,connection.account,period,'campaign')]);assertConnection();
          lineage=resolveLineage(payload.lineage,rankCreatives(ads.rows,campaigns.rows,store.workspace(owner,connection.account).value),store.experiments(owner,connection.account),payload.goal,period);
        }
        const proposal=await generation.generate(owner,connection.account,payload,assertConnection,lineage);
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
        return send(res,200,{proposal:store.attachMedia(owner,connection.account,payload.id,payload.revision,payload.mediaId,payload.composition)});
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
      if(action==='recommendation-history'){
        const drafts=store.drafts(owner,connection.account);
        return send(res,200,{items:store.recommendationHistory(owner,connection.account).map(r=>({...r,adjustments:drafts.filter(d=>d.proposal.sourceRecommendation?.key===r.key).map(d=>({id:d.id,revision:d.revision,status:d.status,created:d.created,beforeMinor:d.proposal.beforeMinor,afterMinor:d.proposal.afterMinor,currency:d.proposal.currency,execution:store.execution(owner,connection.account,d.id)}))}))});
      }
      if(action==='today'){
        const workspace=store.workspace(owner,connection.account);
        const [summary,catalog,accountList]=await Promise.all([meta.overview(connection.token,connection.account,period),meta.assets(connection.token,connection.account,period,'campaign'),meta.accounts(connection.token)]);
        const live=store.get(owner);if(!live||live.token!==connection.token||live.account!==connection.account||live.expires<=Date.now())throw new AppError(409,'A conexão mudou durante a consulta.');
        const accountInfo=accountList.find(a=>a.id===connection.account);if(!accountInfo)throw new AppError(403,'Conta não autorizada.');
        const analysis=analyzeCampaigns(catalog.rows,workspace.value,period);analysis.recommendations=store.rememberRecommendations(owner,connection.account,analysis.recommendations.map(r=>({...r,currency:accountInfo.currency||null,timezone:accountInfo.timezone||null})),workspace.revision);
        return send(res,200,{account:connection.account,period,workspace,summary,measurement:measurement(summary,workspace.value.goal),...analysis,rows:catalog.rows.map(r=>({...r,measurement:campaignMeasurement(r,workspace.value)})),fetchedAt:new Date().toISOString()});
      }
      if(action==='creative-analysis'){
        const workspace=store.workspace(owner,connection.account);
        const [ads,campaigns]=await Promise.all([meta.assets(connection.token,connection.account,period,'ad'),meta.assets(connection.token,connection.account,period,'campaign')]);
        const rows=rankCreatives(ads.rows,campaigns.rows,workspace.value).map(r=>{const source=creativeTagSource(r);return {...r,annotation:annotationView(store.creativeAnnotation(owner,connection.account,source.subject),source)};});
        return send(res,200,{account:connection.account,period,rows,groups:groupCreatives(rows),fetchedAt:new Date().toISOString()});
      }
      if(action==='period-comparison'){
        const accounts=await meta.accounts(connection.token),account=accounts.find(a=>a.id===connection.account);
        if(!account)throw new AppError(403,'Conta não autorizada.');
        const windows=comparisonWindows(period,account.timezone),goal=store.workspace(owner,connection.account).value.goal;
        const snapshots=await Promise.allSettled([meta.overviewRange(connection.token,connection.account,windows.current),meta.overviewRange(connection.token,connection.account,windows.previous)]);
        const live=store.get(owner);if(!live||live.account!==connection.account||live.token!==connection.token||live.expires<=Date.now())throw new AppError(409,'A conexão mudou. Atualize a página.');
        const source=(result,window)=>result.status==='fulfilled'?{status:result.value.empty?'empty':'ready',window,data:result.value}:{status:'unavailable',window,data:null};
        const current=source(snapshots[0],windows.current),previous=source(snapshots[1],windows.previous);
        return send(res,200,{account:connection.account,currency:account.currency,goal,windows,current,previous,metrics:compareSnapshots(current.data,previous.data,goal),fetchedAt:new Date().toISOString(),source:'Meta Ads'});
      }
      if(action==='commercial'||action==='commercial-records'){
        const accounts=await meta.accounts(connection.token),account=accounts.find(item=>item.id===connection.account);
        if(!account)throw new AppError(403,'Esta conta não está disponível na Meta.');
        const window=commercialWindow(period,account.timezone);
        const [data,campaigns,metaOverview]=await Promise.all([
          crm.load({authorization:req.headers.authorization,owner,account:connection.account,window}),
          action==='commercial-records'?null:meta.assets(connection.token,connection.account,period,'campaign').catch(()=>null),
          action==='commercial-records'?null:Promise.resolve().then(()=>meta.overview(connection.token,connection.account,period)).catch(()=>null)
        ]);
        const live=store.get(owner);
        if(!live||live.account!==connection.account||live.token!==connection.token||live.expires<=Date.now())throw new AppError(409,'A conexão mudou durante a consulta. Recarregue a página.');
        const workspace=store.workspace(owner,connection.account).value;
        if(action==='commercial-records')return send(res,200,commercialReport({account:connection.account,catalog:data.catalog,snapshot:data.snapshot,window,calendar:workspace.calendar,now:new Date(data.asOf),recordsRequest:{metric:url.searchParams.get('metric'),offset:Number(url.searchParams.get('offset')||0),fingerprint:url.searchParams.get('fingerprint')}}));
        const report=commercialReport({account:connection.account,catalog:data.catalog,snapshot:data.snapshot,window,calendar:workspace.calendar,now:new Date(data.asOf)});
        const metaEnd=new Date(Date.parse(window.endExclusive+'T00:00:00Z')-86400000).toISOString().slice(0,10);
        report.metaRoas=metaOverview?.start===window.start&&metaOverview?.end===metaEnd&&Number.isFinite(metaOverview.roas)&&metaOverview.roas>=0?metaOverview.roas:null;
        const comparableSpend=account.currency===report.currency&&metaOverview?.start===window.start&&metaOverview?.end===metaEnd&&Number.isFinite(metaOverview.spend)&&metaOverview.spend>=0?metaOverview.spend:null;
        report.generalRoas={value:comparableSpend>0?report.general.revenueMinor/100/comparableSpend:null,spend:comparableSpend,account:connection.account,currency:report.currency,window,definition:'Receita geral do CRM autorizado dividida pelo investimento da conta selecionada no mesmo período. Inclui receitas de outras fontes; não comprova atribuição nem representa investimento de todas as contas.'};
        const analysis=analyzeCommercial({report,campaigns:campaigns?.rows||null,currency:account.currency,workspace,period});analysis.recommendations=store.rememberRecommendations(owner,connection.account,analysis.recommendations.map(r=>({...r,currency:report.currency||null,timezone:account.timezone||null})),store.workspace(owner,connection.account).revision);
        return send(res,200,{...report,sources:{crm:{name:'CRM',status:'ready',account:connection.account,currency:report.currency,window,fetchedAt:report.asOf,coverage:report.coverage},meta:{name:'Meta',status:campaigns?'ready':'unavailable',account:connection.account,currency:account.currency,window,fetchedAt:campaigns?new Date().toISOString():null}},analysis});
      }
      if(action==='drafts'){
        if(req.method==='GET')return send(res,200,{account:connection.account,drafts:store.drafts(owner,connection.account).map(d=>({...d,execution:store.execution(owner,connection.account,d.id)})),executionAvailable:execution.enabled});
        if(typeof payload.requestId!=='string'||!/^[a-zA-Z0-9_-]{16,80}$/.test(payload.requestId))throw new AppError(400,'Identificador da solicitação inválido.');
        if(!['campaign','adset'].includes(payload.level)||!/^\d+$/.test(payload.assetId||''))throw new AppError(400,'Selecione uma campanha ou conjunto.');
        const [catalog,accounts]=await Promise.all([meta.assets(connection.token,connection.account,period,payload.level),meta.accounts(connection.token)]);
        const row=await budgetRow(catalog.rows.find(row=>row.id===payload.assetId),connection,period,payload.level),account=accounts.find(row=>row.id===connection.account);
        if(!row||!account)throw new AppError(403,'O item não está disponível nesta conta.');
        const live=store.get(owner);if(!live||live.account!==connection.account||live.token!==connection.token||live.expires<=Date.now())throw new AppError(409,'A conexão mudou durante a consulta. Recarregue a página.');
        const sourceRecommendation=resolveRecommendationOrigin(payload.recommendationKey,{record:payload.recommendationKey?store.recommendation(owner,connection.account,payload.recommendationKey):null,row,account,workspace:store.workspace(owner,connection.account),period,level:payload.level});
        const proposal={...budgetProposal(payload,row,account.currency,period,store.workspace(owner,connection.account).value),...(sourceRecommendation?{sourceRecommendation}:{})};
        return send(res,201,{draft:store.createDraft(owner,connection.account,payload.requestId,proposal),executionAvailable:execution.enabled});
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
        const row=await budgetRow(catalog.rows.find(row=>row.id===original.assetId),connection,original.period,original.level),account=accounts.find(row=>row.id===connection.account);
        if(!row||!account)throw new AppError(403,'O item não está disponível nesta conta.');
        const live=store.get(owner);
        if(!live||live.account!==connection.account||live.token!==connection.token||live.expires<=Date.now())throw new AppError(409,'A conexão mudou durante a consulta. Recarregue a página.');
        const proposal=budgetProposal({...payload,level:original.level,assetId:original.assetId},row,account.currency,original.period,store.workspace(owner,connection.account).value);
        if(original.sourceRecommendation)proposal.sourceRecommendation=original.sourceRecommendation;
        return send(res,200,{draft:store.editDraft(owner,connection.account,payload.id,payload.revision,proposal),executionAvailable:execution.enabled});
      }
      if(action==='budget-followup'){
        const id=req.method==='GET'?url.searchParams.get('id'):payload.id;
        if(!/^[a-f0-9]{32}$/.test(id||''))throw new AppError(400,'Ajuste inválido.');
        const draft=store.draft(owner,connection.account,id);
        if(!draft)throw new AppError(404,'Ajuste não encontrado nesta conta.');
        const observations=store.budgetObservations(owner,connection.account,id);
        if(req.method==='GET')return send(res,200,{observations,baseline:draft.proposal.baseline||null});
        const accounts=await meta.accounts(connection.token),account=accounts.find(a=>a.id===connection.account);
        if(!account||account.currency!==draft.proposal.currency)throw new AppError(409,'A conta ou a moeda mudou.');
        const range=followupWindow(store.execution(owner,connection.account,id),account.timezone);
        if(!range)return send(res,200,{observations,baseline:draft.proposal.baseline||null,message:'Aguardando o primeiro dia completo após a confirmação do ajuste.'});
        const data=await meta.assets(connection.token,connection.account,'last_30d',draft.proposal.level,range);
        const live=store.get(owner);
        if(!live||live.account!==connection.account||live.token!==connection.token||live.expires<=Date.now())throw new AppError(409,'A conexão mudou durante a consulta.');
        const snapshot=followupSnapshot(draft.proposal,data.rows.find(r=>r.id===draft.proposal.assetId),range);
        return send(res,200,{observations:store.observeBudget(owner,connection.account,id,snapshot),baseline:draft.proposal.baseline||null});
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
      if(error instanceof ContentDeliveryError){const wrapped=new AppError(error.status,error.message);wrapped.code=error.code;wrapped.retryable=false;error=wrapped;}
      error=contentHttpError(error);
      if(pathname===`${BASE}/content-callback`)return redirect(res,'/?contentConnection=failed#conteudo');
      if (pathname===`${BASE}/callback`) return redirect(res,`${BASE}/?result=failed`);
      const status=error instanceof AppError?error.status:500;
      const message=error instanceof AppError?error.message:'Não foi possível concluir esta ação. Tente novamente.';
      const code=error instanceof AppError&&error.code?error.code:status===400?'invalid_request':status===401?'http_401':status===403?'http_403':status===404?'not_found':status===405?'method_not_allowed':status===409?'conflict':status===413?'payload_too_large':status===422?'invalid_content':status===429?'rate_limited':status===503?'unavailable':'internal_error';
      const retryable=error instanceof AppError&&typeof error.retryable==='boolean'?error.retryable:[429,502,503].includes(status);
      return send(res,status,{error:message,code,message,retryable,...(error instanceof AppError&&error.currentRevision!==undefined?{currentRevision:error.currentRevision}:{}),...(error instanceof CommercialSourceError?{source:error.source}:{})});
    }
  }));
  if(config.automations===true){
    const worker=createAutomationWorker({store,meta,budgetEnabled:config.budgetExecution===true,auditor:config.byok===true?campaignAudit:null,assertMember:membership.assertActive});let timer,busy=false;
    server.on('listening',()=>{timer=setInterval(async()=>{if(busy)return;busy=true;try{await worker.tick();}catch{console.error('Automation worker could not finish a cycle.');}finally{busy=false;}},5000);timer.unref();});
    server.on('close',()=>clearInterval(timer));
  }
  const closeContent=()=>{for(const service of new Set(Object.values(contentServices)))service?.close?.();contentAssets?.close();content?.close();};
  const contentWorker=createContentWorker({enabled:config.contentWorkerEnabled===true,publishing:contentServices.publishing,onError:message=>console.error(message)});
  server.on('listening',()=>contentWorker.start());
  let contentShutdown=Promise.resolve();
  server.on('close',()=>{if(config.contentWorkerEnabled===true)contentShutdown=contentWorker.stop().then(closeContent);else closeContent();});
  server.drainContent=()=>contentShutdown;
  return server;
}

if (process.argv[1] && fileURLToPath(import.meta.url)===process.argv[1]) {
  process.umask(0o077);
  const config=configuration();
  config.automations=process.env.META_AUTOMATIONS_ENABLED==='1';
  config.membershipToken=process.env.META_MEMBERSHIP_TOKEN||'';
  const store=createStore(process.env.META_DB_PATH || '/data/meta.sqlite',process.env.META_TOKEN_KEY);
  const content=config.contentDbPath&&config.contentDataKey?createContent({filename:config.contentDbPath,key:config.contentDataKey}):null;
  const contentAssets=content?createContentAssets({filename:config.contentDbPath+'.assets',key:config.contentDataKey,resolveBrand:(owner,brandId)=>content.read(owner,{kind:'brand',id:brandId}),decodeImage:decodeContentImage}):null;
  const server=createServer({config,store,content,contentAssets});
  server.listen(Number(process.env.PORT || 4186),process.env.HOST || '127.0.0.1',()=>console.log('Meta integration service ready'));
  process.on('SIGTERM',()=>server.close(async()=>{await server.drainContent();store.close();process.exit(0);}));
}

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

import {videoFields,videoReport,placementReport} from './creative-delivery.mjs';
import {audienceReport} from './creative-audience.mjs';
export function createMeta(config, fetcher = fetch) {
  async function request(path, params, token, batch, mutation, method) {
    const url = new URL(`https://graph.facebook.com/${config.version}/${path}`);
    url.search = new URLSearchParams(params);
    if (token) url.searchParams.set('appsecret_proof', createHmac('sha256', config.secret).update(token).digest('hex'));
    let res;
    try { res = await fetcher(url, { method:method||(batch||mutation?'POST':'GET'),headers: {...(token ? { Authorization: `Bearer ${token}` } : {}),...(batch||mutation?{'Content-Type':'application/x-www-form-urlencoded'}:{})},body:batch?new URLSearchParams({batch:JSON.stringify(batch)}):mutation?new URLSearchParams(mutation):undefined, signal: AbortSignal.timeout(20_000), redirect: 'error' }); }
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
  const fields='spend,impressions,clicks,ctr,cpm,frequency,actions,purchase_roas,date_start,date_stop';
  function validate(id,period) {
    if(!/^act_\d+$/.test(id))throw new AppError(400,'Selecione uma conta válida.');
    if(!['last_7d','last_30d','yesterday'].includes(period))throw new AppError(400,'Período inválido.');
  }
  async function list(path,params,token) {
    const rows=[],query={...params,limit:'100'};
    for(let page=0;page<10;page++) {
      const data=await request(path,query,token);
      if(!Array.isArray(data.data))throw new AppError(502,'A Meta retornou dados inválidos.');
      rows.push(...data.data);
      if(!data.paging?.next)return rows;
      const after=data.paging?.cursors?.after;
      if(!after||after.length>4096)throw new AppError(502,'A Meta não concluiu a consulta.');
      query.after=after;
    }
    throw new AppError(422,'Este relatório excedeu 1.000 registros. Escolha um período menor.');
  }
  function metrics(row={}) {
    const action=(row.actions||[]).find(a=>a.action_type==='lead')||(row.actions||[]).find(a=>a.action_type==='onsite_conversion.lead_grouped');
    const roas=(row.purchase_roas||[]).find(a=>a.action_type==='omni_purchase')||(row.purchase_roas||[]).find(a=>a.action_type==='offsite_conversion.fb_pixel_purchase');
    const purchases=(row.actions||[]).find(a=>a.action_type==='omni_purchase')||(row.actions||[]).find(a=>a.action_type==='offsite_conversion.fb_pixel_purchase')||(row.actions||[]).find(a=>a.action_type==='purchase');
    const numeric=v=>v==null?null:Number.isFinite(Number(v))?Number(v):null;
    return {spend:numeric(row.spend),impressions:numeric(row.impressions),clicks:numeric(row.clicks),ctr:numeric(row.ctr),cpm:numeric(row.cpm),frequency:numeric(row.frequency),leads:action?numeric(action.value):null,purchases:purchases?numeric(purchases.value):null,roas:roas?numeric(roas.value):null,start:row.date_start,end:row.date_stop};
  }
  function imageUrl(value) {
    try{const url=new URL(value);return url.protocol==='https:'&&/(^|\.)(fbcdn\.net|facebook\.com|fbsbx\.com)$/.test(url.hostname)?url.href:null;}catch{return null;}
  }
  function validateBudgetTarget(account,level,id){
    if(!/^act_\d+$/.test(account)||!/^\d+$/.test(id)||!['campaign','adset'].includes(level))throw new AppError(400,'Destino de orçamento inválido.');
  }
  async function readBudget(token,account,level,id){
    validateBudgetTarget(account,level,id);
    await inspect(token);
    const [object,available]=await Promise.all([request(id,{fields:'id,name,account_id,daily_budget,lifetime_budget'},token),accounts(token)]);
    const selected=available.find(item=>item.id===account);
    if(!selected||String(object.account_id)!==account.slice(4)||object.id!==id)throw new AppError(403,'O orçamento não pertence à conta autorizada.');
    if(!['BRL','USD','EUR'].includes(selected.currency))throw new AppError(422,'Moeda não suportada para execução de orçamento.');
    const daily=Number(object.daily_budget);
    if(!Number.isSafeInteger(daily)||daily<=0||Number(object.lifetime_budget)>0)throw new AppError(422,'Este item não possui orçamento diário próprio.');
    return {id:object.id,name:object.name,currency:selected.currency,dailyBudgetMinor:daily};
  }
  function objectId(id){if(!/^\d{1,30}$/.test(id||''))throw new AppError(400,'Identificador Meta inválido.');return id;}
  function publicationAccount(account){if(!/^act_\d{1,30}$/.test(account||''))throw new AppError(400,'Conta Meta inválida.');}
  async function publicationTargets(token,account){
    publicationAccount(account);await inspect(token);
    const available=await accounts(token),selected=available.find(row=>row.id===account);
    if(!selected||selected.status!==1)throw new AppError(403,'A conta precisa estar autorizada e ativa na Meta.');
    const [pages,adsets]=await Promise.all([
      list(`${account}/promote_pages`,{fields:'id,name,instagram_business_account{id,username},connected_instagram_account{id,username}'},token),
      list(`${account}/adsets`,{fields:'id,name,account_id,status,is_dynamic_creative,destination_type,campaign{id,name,objective}'},token)
    ]);
    return {account:selected,pages:pages.map(p=>({id:p.id,name:p.name,instagram:p.instagram_business_account||p.connected_instagram_account||null})),adsets:adsets.filter(a=>String(a.account_id)===account.slice(4)&&!['ARCHIVED','DELETED'].includes(a.status)&&!a.is_dynamic_creative&&a.destination_type==='WEBSITE').map(a=>({id:a.id,name:a.name,status:a.status,campaign:a.campaign}))};
  }
  async function readPublishedAd(token,account,id){
    publicationAccount(account);objectId(id);
    const ad=await request(id,{fields:'id,name,account_id,adset_id,creative{id},configured_status,effective_status'},token);
    if(ad.id!==id||String(ad.account_id)!==account.slice(4))throw new AppError(403,'O anúncio não pertence à conta desta operação.');
    return {id:ad.id,name:ad.name,adsetId:ad.adset_id,creativeId:ad.creative?.id,status:ad.configured_status,effectiveStatus:ad.effective_status};
  }
  return {
    accounts,
    readBudget,
    publicationTargets,
    async validatePublicationTarget(token,account,target){
      const catalog=await publicationTargets(token,account),adset=catalog.adsets.find(row=>row.id===target.adsetId),page=catalog.pages.find(row=>row.id===target.pageId);
      if(!adset||!page)throw new AppError(403,'Escolha um conjunto de site e uma página autorizados nesta conta.');
      if(target.instagramId){
        if(page.instagram?.id!==target.instagramId)throw new AppError(403,'O Instagram não está vinculado à página escolhida.');
        const instagram=await list(`${account}/instagram_accounts`,{fields:'id'},token);
        if(!instagram.some(row=>row.id===target.instagramId))throw new AppError(403,'A conta de anúncios não possui acesso a esse Instagram.');
      }
      return {adset,page,account:catalog.account};
    },
    async uploadAdImage(token,account,bytes){
      publicationAccount(account);
      if(!Buffer.isBuffer(bytes)||bytes.length>5*1024*1024)throw new AppError(400,'Imagem inválida.');
      const result=await request(`${account}/adimages`,{},token,undefined,{bytes:bytes.toString('base64')}),images=Object.values(result.images||{});
      if(images.length!==1||!/^[a-f0-9]{32,64}$/i.test(images[0]?.hash||''))throw new AppError(502,'A Meta não confirmou a imagem.');
      return images[0].hash;
    },
    async createAdCreative(token,account,{name,target,content,imageHash}){
      publicationAccount(account);objectId(target.pageId);if(target.instagramId)objectId(target.instagramId);
      if(!/^[a-f0-9]{32,64}$/i.test(imageHash||''))throw new AppError(400,'Imagem Meta inválida.');
      const story={page_id:target.pageId,link_data:{image_hash:imageHash,link:content.destination,message:content.body,name:content.headline,description:content.description,call_to_action:{type:'LEARN_MORE',value:{link:content.destination}}}};
      if(target.instagramId)story.instagram_user_id=target.instagramId;
      const result=await request(`${account}/adcreatives`,{},token,undefined,{name,object_story_spec:JSON.stringify(story)});
      if(!/^\d{1,30}$/.test(result.id||''))throw new AppError(502,'A Meta não confirmou o criativo.');return result.id;
    },
    async createPausedAd(token,account,{name,adsetId,creativeId}){
      publicationAccount(account);objectId(adsetId);objectId(creativeId);
      const result=await request(`${account}/ads`,{},token,undefined,{name,adset_id:adsetId,creative:JSON.stringify({creative_id:creativeId}),status:'PAUSED'});
      if(!/^\d{1,30}$/.test(result.id||''))throw new AppError(502,'A Meta não confirmou o anúncio.');return result.id;
    },
    readPublishedAd,
    async findPublicationAd(token,account,{name,adsetId,creativeId}){
      publicationAccount(account);objectId(adsetId);objectId(creativeId);
      const ads=await list(`${adsetId}/ads`,{fields:'id,name,account_id,adset_id,creative{id},configured_status,effective_status'},token);
      const matched=ads.filter(a=>a.name===name&&a.adset_id===adsetId&&a.creative?.id===creativeId&&String(a.account_id)===account.slice(4));
      if(matched.length>1)throw new AppError(409,'Mais de um anúncio corresponde à operação. Confira os IDs no Gerenciador.');
      return matched.length?readPublishedAd(token,account,matched[0].id):null;
    },
    async pausePublishedAd(token,account,id){
      await readPublishedAd(token,account,id);
      if((await request(id,{},token,undefined,{status:'PAUSED'})).success!==true)throw new AppError(502,'A Meta não confirmou a pausa.');
    },
    async deletePublishedAd(token,account,id){
      await readPublishedAd(token,account,id);
      if((await request(id,{},token,undefined,undefined,'DELETE')).success!==true)throw new AppError(502,'A Meta não confirmou a exclusão.');
    },
    async deleteUnusedCreative(token,account,id){
      publicationAccount(account);objectId(id);
      const creative=await request(id,{fields:'id,account_id'},token);
      if(creative.id!==id||String(creative.account_id)!==account.slice(4))throw new AppError(403,'Criativo de outra conta.');
      if((await request(id,{},token,undefined,undefined,'DELETE')).success!==true)throw new AppError(502,'A Meta não confirmou a exclusão do criativo.');
    },
    async updateDailyBudget(token,account,level,id,amount){
      validateBudgetTarget(account,level,id);
      if(!Number.isSafeInteger(amount)||amount<1||amount>1000000000)throw new AppError(400,'Orçamento inválido.');
      // Authorization and snapshot checks are performed by the execution service immediately before this write.
      const result=await request(id,{},token,undefined,{daily_budget:String(amount)});
      if(result.success!==true)throw new AppError(502,'A Meta não confirmou a alteração.');
      return {accepted:true};
    },
    async creativeDelivery(token,account,period,adId) {
      validate(account,period);objectId(adId);
      const ad=await request(adId,{fields:'id,account_id,adset_id'},token);
      if(ad.id!==adId||String(ad.account_id)!==account.slice(4))throw new AppError(403,'Anúncio de outra conta.');
      const audience=async()=>{
        if(!ad.adset_id)return {available:false};
        objectId(ad.adset_id);
        const set=await request(ad.adset_id,{fields:'id,account_id,name,targeting'},token);
        if(set.id!==ad.adset_id||String(set.account_id)!==account.slice(4))throw new AppError(403,'Conjunto de outra conta.');
        return audienceReport(set);
      };
      const results=await Promise.allSettled([
        list(`${adId}/insights`,{fields:['date_start','date_stop',...videoFields].join(','),date_preset:period,level:'ad'},token),
        list(`${adId}/insights`,{fields:'spend,impressions,clicks,date_start,date_stop',date_preset:period,level:'ad',breakdowns:'publisher_platform,platform_position'},token),
        audience()
      ]);
      const section=(r,convert)=>r.status==='fulfilled'?{status:'ready',data:convert(r.value)}:{status:'error',message:'Não foi possível consultar esta fonte na Meta. Tente novamente.'};
      return {adId,period,video:section(results[0],videoReport),placements:section(results[1],placementReport),audience:section(results[2],value=>value),fetchedAt:new Date().toISOString()};
    },
    async daily(token,id,period) {
      validate(id,period);
      return {rows:(await list(`${id}/insights`,{fields,date_preset:period,level:'account',time_increment:'1'},token)).map(metrics)};
    },
    async assets(token,id,period,level='campaign',range=null) {
      validate(id,period);
      if(range){
        const days=(Date.parse(range.until)-Date.parse(range.since))/86400000+1;
        if(!['since','until'].every(k=>/^\d{4}-\d{2}-\d{2}$/.test(range[k]))||!Number.isFinite(days)||days<1||days>30)throw new AppError(400,'Intervalo inválido.');
      }
      const paths={campaign:'campaigns',adset:'adsets',ad:'ads'};
      if(!Object.hasOwn(paths,level))throw new AppError(400,'Nível inválido.');
      const extra=level==='campaign'?',objective,daily_budget,lifetime_budget':level==='adset'?',campaign_id,daily_budget,lifetime_budget':',campaign_id,adset_id,creative{id,title,body,thumbnail_url,image_url,object_type}';
      const insightQuery=()=>list(`${id}/insights`,{fields:`${level}_id,${level}_name,${fields}`,...(range?{time_range:JSON.stringify(range)}:{date_preset:period}),level},token);
      let objects,insights;
      if(level==='ad'){
        // Scope creatives to IDs actually delivered in this period, not the account's entire historic catalog.
        insights=await insightQuery();objects=[];
        const ids=[...new Set(insights.map(row=>row.ad_id))];
        if(ids.some(value=>!/^\d+$/.test(value)))throw new AppError(502,'A Meta retornou um anúncio inválido.');
        for(let offset=0;offset<ids.length;offset+=50){
          const batch=ids.slice(offset,offset+50);
          const data=await request('',{},token,batch.map(key=>({method:'GET',relative_url:key+'?'+new URLSearchParams({fields:`id,name,effective_status${extra}`})})));
          if(!Array.isArray(data)||data.length!==batch.length)throw new AppError(502,'A Meta não concluiu os detalhes dos anúncios.');
          for(let index=0;index<data.length;index++){
            let object;try{object=JSON.parse(data[index]?.body||'{}');}catch{object={};}
            if(data[index]?.code===200&&object.id===batch[index])objects.push(object);
          }
          if(!objects.length&&batch.length)throw new AppError(502,'A Meta não liberou os detalhes dos anúncios. Atualize a conexão e tente novamente.');
        }
      }else{
        [objects,insights]=await Promise.all([list(`${id}/${paths[level]}`,{fields:`id,name,effective_status${extra}`},token),insightQuery()]);
      }
      const byId=new Map(insights.map(row=>[row[`${level}_id`],row]));
      const merged=new Map(objects.map(row=>[row.id,row]));
      // Retain historical objects even when the current catalog no longer contains them.
      for(const row of insights)if(!merged.has(row[`${level}_id`]))merged.set(row[`${level}_id`],{id:row[`${level}_id`],name:row[`${level}_name`],effective_status:'UNKNOWN'});
      return {level,period,activityOnly:level==='ad',rows:[...merged.values()].map(row=>({id:row.id,name:row.name,status:row.effective_status,objective:row.objective||null,campaignId:row.campaign_id||null,adsetId:row.adset_id||null,dailyBudget:row.daily_budget==null?null:Number(row.daily_budget)/100,lifetimeBudget:row.lifetime_budget==null?null:Number(row.lifetime_budget)/100,...metrics(byId.get(row.id)),creative:row.creative?{id:row.creative.id,title:row.creative.title||'',body:row.creative.body||'',image:imageUrl(row.creative.image_url)||imageUrl(row.creative.thumbnail_url),type:row.creative.object_type||'UNKNOWN'}:null})).sort((a,b)=>b.spend-a.spend)};
    },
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
    async overviewRange(token,id,range){
      if(!/^act_\d+$/.test(id)||!range||!['since','until'].every(k=>/^\d{4}-\d{2}-\d{2}$/.test(range[k])&&Number.isFinite(Date.parse(range[k]))))throw new AppError(400,'Intervalo inválido.');
      const days=(Date.parse(range.until)-Date.parse(range.since))/86400000+1;
      if(days<1||days>31)throw new AppError(400,'Intervalo inválido.');
      const data=await request(`${id}/insights`,{fields,time_range:JSON.stringify(range),level:'account'},token);
      if(!Array.isArray(data.data)||data.data.length>1)throw new AppError(502,'A Meta retornou um relatório inválido.');
      if(!data.data.length)return {empty:true,start:range.since,end:range.until};
      const result=metrics(data.data[0]);
      if(result.start!==range.since||result.end!==range.until)throw new AppError(502,'A Meta retornou um intervalo diferente do solicitado.');
      return {empty:false,...result};
    },
    async overview(token, id, period) {
      if (!/^act_\d+$/.test(id)) throw new AppError(400, 'Selecione uma conta válida.');
      if (!['last_7d', 'last_30d', 'yesterday'].includes(period)) throw new AppError(400, 'Período inválido.');
      const data = await request(`${id}/insights`, { fields:'spend,impressions,clicks,cpc,cpm,ctr,actions,purchase_roas,date_start,date_stop', date_preset:period, level:'account' }, token);
      if (!Array.isArray(data.data)) throw new AppError(502, 'A Meta retornou um relatório inválido.');
      const row = data.data[0];
      if (!row) return { empty:true, period };
      return {empty:false,...metrics(row),source:'Meta Ads'};
    }
  };
}

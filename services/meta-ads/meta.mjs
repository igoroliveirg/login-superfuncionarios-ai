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
  async function request(path, params, token, batch) {
    const url = new URL(`https://graph.facebook.com/${config.version}/${path}`);
    url.search = new URLSearchParams(params);
    if (token) url.searchParams.set('appsecret_proof', createHmac('sha256', config.secret).update(token).digest('hex'));
    let res;
    try { res = await fetcher(url, { method:batch?'POST':'GET',headers: {...(token ? { Authorization: `Bearer ${token}` } : {}),...(batch?{'Content-Type':'application/x-www-form-urlencoded'}:{})},body:batch?new URLSearchParams({batch:JSON.stringify(batch)}):undefined, signal: AbortSignal.timeout(20_000), redirect: 'error' }); }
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
    const numeric=v=>v==null?null:Number.isFinite(Number(v))?Number(v):null;
    return {spend:numeric(row.spend)??0,impressions:numeric(row.impressions)??0,clicks:numeric(row.clicks)??0,ctr:numeric(row.ctr),cpm:numeric(row.cpm),frequency:numeric(row.frequency),leads:action?numeric(action.value):null,roas:roas?numeric(roas.value):null,start:row.date_start,end:row.date_stop};
  }
  function imageUrl(value) {
    try{const url=new URL(value);return url.protocol==='https:'&&/(^|\.)(fbcdn\.net|facebook\.com|fbsbx\.com)$/.test(url.hostname)?url.href:null;}catch{return null;}
  }
  return {
    accounts,
    async daily(token,id,period) {
      validate(id,period);
      return {rows:(await list(`${id}/insights`,{fields,date_preset:period,level:'account',time_increment:'1'},token)).map(metrics)};
    },
    async assets(token,id,period,level='campaign') {
      validate(id,period);
      const paths={campaign:'campaigns',adset:'adsets',ad:'ads'};
      if(!Object.hasOwn(paths,level))throw new AppError(400,'Nível inválido.');
      const extra=level==='campaign'?',objective,daily_budget,lifetime_budget':level==='adset'?',campaign_id,daily_budget,lifetime_budget':',campaign_id,adset_id,creative{id,title,body,thumbnail_url,image_url,object_type}';
      const insightQuery=()=>list(`${id}/insights`,{fields:`${level}_id,${level}_name,${fields}`,date_preset:period,level},token);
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

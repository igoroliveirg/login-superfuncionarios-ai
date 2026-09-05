import {AppError} from './meta.mjs';
// Dedicated sf_meta_worker JWT: RPC-only role, never an administrator/service-role key.
export function createMemberAuthorization(config,fetcher=fetch){
  const configured=()=>{try{const parts=(config.membershipToken||'').split('.'),claims=JSON.parse(Buffer.from(parts[1]||'','base64url').toString());return !!(config.supabaseUrl&&config.anon&&parts.length===3&&claims.role==='sf_meta_worker'&&Number.isFinite(claims.exp)&&claims.exp*1000>Date.now());}catch{return false;}};
  return {get configured(){return configured();},async assertActive(owner){
    if(!configured())throw new AppError(503,'Verificação de acesso recorrente não configurada ou expirada. Nenhuma IA foi chamada.');
    if(!/^[a-f0-9-]{36}$/i.test(owner||''))throw new AppError(403,'Identidade inválida.');
    const url=new URL('/rest/v1/rpc/sf_meta_member_active',config.supabaseUrl);
    if(url.protocol!=='https:'||url.username||url.password)throw new AppError(503,'Verificação de acesso indisponível.');
    let response;
    try{response=await fetcher(url,{method:'POST',headers:{apikey:config.anon,Authorization:'Bearer '+config.membershipToken,'Content-Type':'application/json'},body:JSON.stringify({p_owner:owner}),signal:AbortSignal.timeout(10000),redirect:'error'});
      if(!response.ok){await response.body?.cancel();throw Error('unavailable');}
      const reader=response.body.getReader();let text='',size=0;try{for(;;){const r=await reader.read();if(r.done)break;size+=r.value.length;if(size>256)throw Error('oversize');text+=Buffer.from(r.value).toString('utf8');}}finally{await reader.cancel();}
      if(JSON.parse(text)!==true)throw new AppError(403,'Acesso à plataforma revogado. Auditoria recorrente bloqueada.');
    }catch(error){if(error instanceof AppError)throw error;throw new AppError(503,'Não foi possível confirmar o acesso à plataforma. Nenhuma nova IA foi chamada.');}
  }};
}

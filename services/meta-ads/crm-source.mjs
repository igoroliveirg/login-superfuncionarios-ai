import {AppError} from './meta.mjs';

export class CommercialSourceError extends AppError {
  constructor(status,message,state){
    super(status,message);
    this.source={name:'CRM',status:state};
  }
}

async function readResponse(response){
  const reader=response.body?.getReader();
  if(!reader)throw Error('empty response');
  const chunks=[];let bytes=0;
  try{
    for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>8388608)throw Error('size');chunks.push(value);}
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  }finally{await reader.cancel();}
}

export function commercialWindow(period,timeZone,now=new Date()){
  if(!['yesterday','last_7d','last_30d'].includes(period))throw new AppError(400,'Período comercial inválido.');
  if(typeof timeZone!=='string'||!timeZone.trim())throw new AppError(502,'A conta Meta não informou um fuso válido.');
  let parts;
  try{parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(p=>[p.type,p.value]));}
  catch{throw new AppError(502,'A conta Meta não informou um fuso válido.');}
  const endExclusive=`${parts.year}-${parts.month}-${parts.day}`,days=period==='yesterday'?1:period==='last_7d'?7:30;
  return {start:new Date(Date.parse(endExclusive+'T00:00:00Z')-days*86400000).toISOString().slice(0,10),endExclusive,timeZone};
}

export function createCommercialSource(config,fetcher=fetch){
  return {
    async load({authorization,owner,account,window}){
      if(!config.supabaseUrl||!config.anon)throw new CommercialSourceError(503,'Conexão do CRM indisponível.','setup_required');
      const endpoint=new URL('/rest/v1/rpc/sf_meta_commercial_snapshot',config.supabaseUrl);
      if(endpoint.protocol!=='https:'||endpoint.username||endpoint.password)throw new AppError(503,'Endereço do CRM inválido.');
      if(!authorization?.startsWith('Bearer '))throw new AppError(401,'Entre novamente para consultar o CRM.');
      let response;
      try{response=await fetcher(endpoint,{method:'POST',headers:{apikey:config.anon,Authorization:authorization,'Content-Type':'application/json'},body:JSON.stringify({p_account:account,p_start:window.start,p_end_exclusive:window.endExclusive,p_timezone:window.timeZone}),signal:AbortSignal.timeout(12000),redirect:'error'});}
      catch{throw new CommercialSourceError(503,'O CRM não respondeu. Os resultados Meta continuam disponíveis.','unavailable');}
      if(response.status===401)throw new CommercialSourceError(401,'Sua sessão do CRM terminou. Entre novamente na plataforma.','reauth_required');
      if(response.status===403)throw new CommercialSourceError(403,'O acesso aos relatórios do CRM ainda não foi autorizado para este usuário e esta conta.','permission_required');
      if(!response.ok){
        let failure;try{failure=await readResponse(response);}catch{}
        if(response.status===404&&failure?.code==='PGRST202')throw new CommercialSourceError(503,'A consulta de resultados ainda não está instalada ou liberada no CRM. Peça ao administrador para conferir a integração. Os dados da Meta continuam disponíveis.','setup_required');
        throw new CommercialSourceError(502,'Não foi possível consultar o CRM. Nenhum resultado foi substituído por zero.','unavailable');
      }
      let data;
      try{
        data=await readResponse(response);
      }catch{throw new CommercialSourceError(502,'O CRM retornou uma resposta inválida ou incompleta. Consulte novamente; se continuar, peça ao administrador para conferir a integração.','invalid_response');}
      if(data?.scope?.owner!==owner||data.scope.account!==account||!['start','endExclusive','timeZone'].every(key=>data.window?.[key]===window[key])||data.snapshot?.currency!=='BRL'||!Array.isArray(data.catalog)||!Number.isFinite(Date.parse(data.asOf)))throw new CommercialSourceError(502,'O contexto do CRM não corresponde à consulta solicitada.','invalid_response');
      return data;
    }
  };
}

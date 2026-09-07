import {AppError} from './meta.mjs';
import {ContentSocialError} from './content-social.mjs';
import {ContentReviewError} from './content-review.mjs';
import {ContentPublishingError} from './content-publishing.mjs';
import {ContentResultsError} from './content-results.mjs';

export function contentHttpError(error){
  if(error instanceof ContentSocialError||error instanceof ContentReviewError||error instanceof ContentPublishingError||error instanceof ContentResultsError){
    const value=new AppError(error.status,error.message);value.code=error.code;value.retryable=false;return value;
  }
  return error;
}

export const contentOperationRoutes=new Map([
  ['content-credentials','GET,POST'],['content-credentials-remove','POST'],
  ['content-generate','GET,POST'],['content-sources','GET,POST'],
  ['content-assist','POST'],['content-ads-copy','GET,POST'],
  ['content-connections','GET,POST'],['content-review','POST'],
  ['content-schedules','GET,POST'],['content-publications','GET'],
  ['content-reconcile','POST'],['content-results','GET,POST']
]);
function fail(status,code,message){const error=new AppError(status,message);error.code=code;error.retryable=false;throw error;}
function plain(input){if(!input||typeof input!=='object'||Array.isArray(input))fail(400,'invalid_payload','Pedido de conteúdo inválido.');}
function fields(input,allowed){plain(input);if(Object.keys(input).some(key=>!allowed.includes(key)))fail(400,'invalid_payload','O pedido contém campos não permitidos.');return input;}
function query(url,allowed){const result={};for(const [key,value] of url.searchParams){if(!allowed.includes(key)||Object.hasOwn(result,key))fail(400,'invalid_query','Consulta de conteúdo inválida.');result[key]=value;}if(result.limit!==undefined){if(!/^[1-9][0-9]{0,2}$/.test(result.limit)||Number(result.limit)>100)fail(400,'invalid_limit','Use um limite de até 100 itens.');result.limit=Number(result.limit);}return result;}
function operation(input,allowed){plain(input);if(!allowed.includes(input.operation))fail(400,'invalid_operation','Operação de conteúdo inválida.');const {operation,...payload}=input;return {operation,payload};}
function sourceUpload(payload){
  if(payload.source?.bytes!==undefined)fail(400,'invalid_file','Envie o arquivo em bytesBase64.');
  if(payload.source?.bytesBase64===undefined)return payload;
  const {bytesBase64,...source}=payload.source;
  if(source.kind!=='file'||typeof bytesBase64!=='string'||bytesBase64.length>1398104||!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(bytesBase64))fail(400,'invalid_file','Arquivo inválido. Use até 1 MB.');
  const bytes=Buffer.from(bytesBase64,'base64');
  if(!bytes.length||bytes.length>1048576||bytes.toString('base64')!==bytesBase64)fail(400,'invalid_file','Arquivo inválido. Use até 1 MB.');
  return {...payload,source:{...source,bytes}};
}

// Only this server facade selects methods. Client fields never become authorities,
// callback functions, service names or provider transports.
export function createContentOperationsHttp({content,byok,...services}){
  function requireService(name){if(!content)fail(503,'content_unavailable','O espaço de conteúdo não está configurado neste ambiente.');const service=services[name];if(!service)fail(503,'capability_missing','Esta etapa ainda não está configurada neste ambiente. Seu trabalho foi preservado.');return service;}
  return {
    async handle(owner,action,method,url,input,{browserNonce}={}){
      if(!content)fail(503,'content_unavailable','O espaço de conteúdo não está configurado neste ambiente.');
      if(action==='content-credentials'){
        if(method==='GET'){query(url,[]);return {status:200,data:byok.status(owner)};}
        fields(input,['key','textLimit','imageLimit','revision','confirmation']);
        return {status:200,data:await byok.save(owner,input)};
      }
      if(action==='content-credentials-remove'){fields(input,['revision']);return {status:200,data:byok.remove(owner,input.revision)};}
      if(action==='content-generate'){
        const generation=requireService('generation');
        const job=method==='GET'?await generation.read(owner,query(url,['brandId','requestId'])):await generation.generate(owner,input);
        return {status:method==='GET'?200:202,data:{job}};
      }
      if(action==='content-sources'){
        if(method==='GET'){const scope=query(url,['brandId','id']);const sources=requireService('sources');return {status:200,data:scope.id?{source:await sources.read(owner,scope)}:{sources:await sources.list(owner,scope)}};}
        const cmd=operation(input,['save','extract','revise']);const sources=requireService('sources');
        const source=await sources[cmd.operation](owner,sourceUpload(cmd.payload));return {status:200,data:{source}};
      }
      if(action==='content-assist'){
        const cmd=operation(input,['analyze','ideas','searchAssets','preference','image','transcribe']);
        const service=requireService('assist');if(typeof service[cmd.operation]!=='function')fail(503,'capability_missing','Este processamento ainda não está configurado.');
        return {status:200,data:{result:await service[cmd.operation](owner,cmd.payload)}};
      }
      if(action==='content-ads-copy'){
        const service=requireService('adsCopy');return {status:200,data:{copy:await service[method==='GET'?'read':'create'](owner,method==='GET'?query(url,['brandId','requestId']):input)}};
      }
      if(action==='content-connections'){
        const social=requireService('social');
        if(method==='GET')return {status:200,data:await social.status(owner,query(url,['brandId']))};
        const cmd=operation(input,['start','refresh','disconnect']);
        if(cmd.operation==='start'){
          fields(cmd.payload,['brandId','provider','requestId']);
          return {status:200,data:{result:await social.start(owner,{...cmd.payload,browserNonce})}};
        }
        return {status:200,data:{result:await social[cmd.operation](owner,cmd.payload)}};
      }
      if(action==='content-review'){
        const cmd=operation(input,['validate','approve','revoke','read','requestChanges','listChanges']);
        const review=requireService('review');
        return {status:200,data:{result:await review[cmd.operation](owner,cmd.payload)}};
      }
      if(action==='content-schedules'){
        const publishing=requireService('publishing');
        if(method==='GET'){const scope=query(url,['brandId','scheduleId','state','profileId','from','to','limit']);return {status:200,data:scope.scheduleId?{schedule:await publishing.read(owner,scope)}:{schedules:await publishing.list(owner,scope)}};}
        const cmd=operation(input,['plan','authorize','reschedule','pause','cancel']);
        return {status:200,data:{schedule:await publishing[cmd.operation](owner,cmd.payload)}};
      }
      if(action==='content-publications'){
        const scope=query(url,['brandId','profileId','from','to','limit']);
        const schedules=await requireService('publishing').list(owner,scope);
        return {status:200,data:{publications:schedules.filter(item=>item.attempt||item.receipt)}};
      }
      if(action==='content-reconcile')return {status:200,data:{schedule:await requireService('publishing').reconcile(owner,input)}};
      if(action==='content-results'){
        const results=requireService('results');
        if(method==='GET')return {status:200,data:{results:await results.list(owner,query(url,['brandId','scheduleId','limit']))}};
        const cmd=operation(input,['collect','read','compare','feedback','listFeedback']);return {status:200,data:{results:await results[cmd.operation](owner,cmd.payload)}};
      }
      fail(404,'not_found','Etapa não encontrada.');
    }
  };
}

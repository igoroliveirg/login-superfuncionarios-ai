import {createHash,randomUUID} from 'node:crypto';
import {AppError} from './meta.mjs';
import {createContentStore} from './content-store.mjs';

const FORMATS=new Set(['image','carousel','reel','story']);
const CHANNELS=new Set(['instagram','facebook','linkedin','tiktok','youtube','email']);
const ID=/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/;
const REQUEST=/^[A-Za-z0-9][A-Za-z0-9_.:-]{7,127}$/;

function fail(status,code,message,currentRevision){
  const error=new AppError(status,message);error.code=code;error.retryable=false;
  if(currentRevision!==undefined)error.currentRevision=currentRevision;
  throw error;
}
function object(value,label='Payload'){
  if(!value||typeof value!=='object'||Array.isArray(value)||Object.getPrototypeOf(value)!==Object.prototype)fail(400,'invalid_payload',`${label} inválido.`);
  return value;
}
function keys(value,allowed,label='Payload'){
  object(value,label);const extra=Object.keys(value).filter(key=>!allowed.includes(key));
  if(extra.length)fail(400,'unknown_field',`${label} contém campos não permitidos.`);
}
function identifier(value,label){if(typeof value!=='string'||!ID.test(value))fail(400,'invalid_identifier',`${label} inválido.`);return value;}
function text(value,label,max=4000,{empty=false}={}){
  if(typeof value!=='string'||value.length>max||(!empty&&!value.trim()))fail(422,'invalid_content',`${label} inválido.`);
  return value;
}
function strings(value,label,max=100){
  if(!Array.isArray(value)||value.length>max||value.some(item=>typeof item!=='string'||!item||item.length>256))fail(422,'invalid_content',`${label} inválido.`);
  return [...value];
}
function jsonValue(value,label,maxBytes=65536){
  let serialized;
  try{serialized=JSON.stringify(value);}catch{fail(422,'invalid_content',`${label} inválido.`);}
  if(serialized===undefined||Buffer.byteLength(serialized)>maxBytes)fail(422,'invalid_content',`${label} inválido.`);
  const clone=JSON.parse(serialized);
  const inspect=node=>{
    if(node===null||typeof node==='string'||typeof node==='boolean')return;
    if(typeof node==='number'&&Number.isFinite(node))return;
    if(Array.isArray(node)){for(const item of node)inspect(item);return;}
    if(node&&typeof node==='object'&&Object.getPrototypeOf(node)===Object.prototype){for(const [key,item] of Object.entries(node)){if(key==='ownerId'||key==='status')fail(400,'client_managed_field','Owner e status são definidos pelo servidor.');inspect(item);}return;}
    fail(422,'invalid_content',`${label} inválido.`);
  };
  inspect(clone);return clone;
}
function canonical(value){
  if(Array.isArray(value))return `[${value.map(canonical).join(',')}]`;
  if(value&&typeof value==='object')return `{${Object.keys(value).sort().map(key=>`${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  return JSON.stringify(value);
}
const digest=value=>createHash('sha256').update(canonical(value)).digest('hex');
function expected(value){if(!Number.isSafeInteger(value)||value<0)fail(400,'invalid_revision','expectedRevision inválida.');return value;}
function requestId(value){if(typeof value!=='string'||!REQUEST.test(value))fail(400,'invalid_request_id','requestId inválido.');return value;}
function limit(value){if(value===undefined)return 50;if(!Number.isSafeInteger(value)||value<1||value>100)fail(400,'invalid_limit','limit deve estar entre 1 e 100.');return value;}

export function createContent({filename=':memory:',key,now=()=>Date.now(),makeId=()=>randomUUID(),store=createContentStore(filename,key)}={}){
  function owner(value){return identifier(value,'ownerId');}
  function brandPayload(payload){keys(payload,['name','context']);object(payload.context,'Contexto');return {name:text(payload.name,'Nome',120),context:jsonValue(payload.context,'Contexto')};}
  function briefPayload(payload){keys(payload,['objective','audience','topic','pillar','approach','sourceIds']);return {objective:text(payload.objective,'Objetivo',1000),audience:text(payload.audience,'Público',1000),topic:text(payload.topic,'Assunto',1000),pillar:text(payload.pillar,'Pilar',120),approach:text(payload.approach??'','Abordagem',2000,{empty:true}),sourceIds:strings(payload.sourceIds,'Fontes')};}
  function workflowPayload(value){
    if(value===undefined)return undefined;keys(value,['assignee','dueAt','blocker'],'Fluxo editorial');
    const assignee=text(value.assignee??'','Responsável',120,{empty:true}),blocker=text(value.blocker??'','Impedimento',1000,{empty:true}),dueAt=text(value.dueAt??'','Prazo',64,{empty:true});
    if(dueAt&&Number.isNaN(new Date(dueAt).getTime()))fail(422,'invalid_content','Prazo inválido.');
    return {assignee,dueAt,blocker};
  }
  function variantPayload(value){
    if(value===undefined||value===null)return undefined;keys(value,['contentId','revisionId','channel'],'Origem da variante');
    const channel=value.channel===undefined?undefined:text(value.channel,'Canal',32);if(channel&&!CHANNELS.has(channel))fail(422,'invalid_content','Canal inválido.');
    return {contentId:identifier(value.contentId,'contentId'),revisionId:identifier(value.revisionId,'revisionId'),...(channel?{channel}:{})};
  }
  function revisionPayload(payload){
    keys(payload,['briefId','format','caption','orderedParts','sourceIds','workflow','channel','variantOf']);
    const briefId=payload.briefId===null||payload.briefId===undefined?null:identifier(payload.briefId,'briefId');
    if(!FORMATS.has(payload.format))fail(422,'invalid_content','Formato inválido.');
    if(!Array.isArray(payload.orderedParts)||payload.orderedParts.length>100)fail(422,'invalid_content','Partes ordenadas inválidas.');
    const workflow=workflowPayload(payload.workflow),variantOf=variantPayload(payload.variantOf),channel=payload.channel===undefined?undefined:text(payload.channel,'Canal',32);if(channel&&!CHANNELS.has(channel))fail(422,'invalid_content','Canal inválido.');
    return {briefId,format:payload.format,caption:text(payload.caption,'Legenda',10000,{empty:true}),orderedParts:jsonValue(payload.orderedParts,'Partes ordenadas',262144),sourceIds:strings(payload.sourceIds,'Fontes'),...(workflow?{workflow}:{}),...(channel?{channel}:{}),...(variantOf?{variantOf}:{})};
  }
  function assertBrand(ownerId,brandId){const brand=store.brand(ownerId,brandId);if(!brand)fail(404,'not_found','Marca não encontrada.');return brand;}
  function itemRecord(ownerId,item){
    const currentRevision=item.current_revision_id?store.revision(ownerId,item.brand_id,item.current_revision_id):null;
    if(!currentRevision)fail(503,'content_state_unavailable','A revisão atual do conteúdo não está disponível.');
    return {item:{id:item.id,brandId:item.brand_id,stage:item.stage,currentRevisionId:item.current_revision_id,revision:item.current_sequence,format:currentRevision.format,caption:currentRevision.caption,...(currentRevision.orderedParts?.[0]?.assetId?{coverAssetId:currentRevision.orderedParts[0].assetId}:{}),...(currentRevision.workflow?{workflow:currentRevision.workflow}:{}),...(currentRevision.channel?{channel:currentRevision.channel}:{}),...(currentRevision.variantOf?{variantOf:currentRevision.variantOf}:{}),updatedAt:item.updated_at},currentRevision};
  }
  function replay(ownerId,brandId,operation,input,work){
    const {requestId:ignoredRequestId,...requestPayload}=input,payloadHash=digest(requestPayload),old=store.request(ownerId,brandId,operation,input.requestId);
    if(old){if(old.payloadHash!==payloadHash)fail(409,'idempotency_conflict','requestId já foi usado com outro payload.');return old.result;}
    return store.transaction(()=>{
      const concurrent=store.request(ownerId,brandId,operation,input.requestId);
      if(concurrent){if(concurrent.payloadHash!==payloadHash)fail(409,'idempotency_conflict','requestId já foi usado com outro payload.');return concurrent.result;}
      const result=work();store.saveRequest(ownerId,brandId,operation,input.requestId,payloadHash,result,now());return result;
    });
  }
  function save(ownerInput,input,{beforeCommit}={}){
    const ownerId=owner(ownerInput);object(input);if(input.ownerId!==undefined||input.status!==undefined)fail(400,'client_managed_field','Owner e status são definidos pelo servidor.');
    requestId(input.requestId);expected(input.expectedRevision);
    if(input.kind==='brand'){
      keys(input,['kind','id','expectedRevision','requestId','payload'],'Operação');const value=brandPayload(input.payload),creating=input.id===undefined;
      if(creating&&input.expectedRevision!==0)fail(409,'revision_conflict','Marca nova exige expectedRevision 0.',0);
      const id=creating?null:identifier(input.id,'brandId'),operation=creating?'brand:create':'brand:save';
      return replay(ownerId,id,operation,{...input,payload:value},()=>{
        if(creating){const brandId=identifier(makeId(),'brandId'),revisionId=identifier(makeId(),'brandRevisionId'),createdAt=now();store.insertBrand(ownerId,brandId,value,createdAt);store.insertBrandRevision(ownerId,brandId,revisionId,1,value,createdAt);return store.brand(ownerId,brandId);}
        const current=store.brand(ownerId,id);if(!current)fail(404,'not_found','Marca não encontrada.');
        if(current.revision!==input.expectedRevision)fail(409,'revision_conflict','A marca mudou. Reabra a versão atual.',current.revision);
        const revisionId=identifier(makeId(),'brandRevisionId'),updatedAt=now();
        if(store.updateBrand(ownerId,id,input.expectedRevision,value,updatedAt)!==1)fail(409,'revision_conflict','A marca mudou. Reabra a versão atual.',store.brand(ownerId,id)?.revision);
        store.insertBrandRevision(ownerId,id,revisionId,current.revision+1,value,updatedAt);
        return store.brand(ownerId,id);
      });
    }
    if(input.kind==='brief'){
      keys(input,['kind','brandId','id','expectedRevision','requestId','payload'],'Operação');const brandId=identifier(input.brandId,'brandId'),value=briefPayload(input.payload),creating=input.id===undefined;
      if(creating&&input.expectedRevision!==0)fail(409,'revision_conflict','Pauta nova exige expectedRevision 0.',0);
      const id=creating?null:identifier(input.id,'briefId'),operation=creating?'brief:create':'brief:save';
      return replay(ownerId,brandId,operation,{...input,payload:value},()=>{
        assertBrand(ownerId,brandId);
        if(creating){const briefId=identifier(makeId(),'briefId');store.insertBrief(ownerId,brandId,briefId,value,now());return store.brief(ownerId,brandId,briefId);}
        const current=store.brief(ownerId,brandId,id);if(!current)fail(404,'not_found','Pauta não encontrada.');
        if(current.revision!==input.expectedRevision)fail(409,'revision_conflict','A pauta mudou. Reabra a versão atual.',current.revision);
        if(store.updateBrief(ownerId,brandId,id,input.expectedRevision,value,now())!==1)fail(409,'revision_conflict','A pauta mudou. Reabra a versão atual.',store.brief(ownerId,brandId,id)?.revision);
        return store.brief(ownerId,brandId,id);
      });
    }
    if(input.kind==='revision'){
      keys(input,['kind','brandId','contentId','expectedRevision','requestId','payload'],'Operação');const brandId=identifier(input.brandId,'brandId'),value=revisionPayload(input.payload),creating=input.contentId===undefined;
      if(creating&&input.expectedRevision!==0)fail(409,'revision_conflict','Conteúdo novo exige expectedRevision 0.',0);
      const contentId=creating?null:identifier(input.contentId,'contentId');
      return replay(ownerId,brandId,'revision:save',{...input,payload:value},()=>{
        const brand=assertBrand(ownerId,brandId),brandMemory=store.brandRevisionAt(ownerId,brandId,brand.revision);
        if(!brandMemory)fail(503,'brand_history_unavailable','O histórico da marca não está disponível para esta revisão.');
        const brief=value.briefId?store.brief(ownerId,brandId,value.briefId):null;
        if(value.briefId&&!brief)fail(404,'not_found','Pauta não encontrada nesta marca.');
        if(value.variantOf){const origin=store.item(ownerId,brandId,value.variantOf.contentId),originRevision=store.revision(ownerId,brandId,value.variantOf.revisionId);if(!origin||!originRevision||originRevision.contentId!==origin.id)fail(404,'not_found','Peça de origem da variante não encontrada nesta marca.');}
        const id=contentId||identifier(makeId(),'contentId');let item=store.item(ownerId,brandId,id);
        if(creating){store.insertItem(ownerId,brandId,id,now());item=store.item(ownerId,brandId,id);}
        else if(!item)fail(404,'not_found','Conteúdo não encontrado.');
        if(item.current_sequence!==input.expectedRevision)fail(409,'revision_conflict','O conteúdo mudou. Reabra a versão atual.',item.current_sequence);
        const sequence=item.current_sequence+1,parentRevisionId=item.current_revision_id||null,revisionId=identifier(makeId(),'revisionId');
        const snapshot={briefId:value.briefId,briefRevision:brief?.revision||null,brandRevision:brand.revision,brandRevisionId:brandMemory.id,format:value.format,caption:value.caption,orderedParts:value.orderedParts,sourceIds:value.sourceIds,...(value.workflow?{workflow:value.workflow}:{}),...(value.channel?{channel:value.channel}:{}),...(value.variantOf?{variantOf:value.variantOf}:{}),createdBy:ownerId};
        const manifestHash=digest(snapshot);
        if(!creating)beforeCommit?.({ownerId,brandId,contentId:id});
        store.insertRevision(ownerId,brandId,id,revisionId,sequence,parentRevisionId,manifestHash,snapshot,now());
        if(store.advanceItem(ownerId,brandId,id,input.expectedRevision,revisionId,now())!==1)fail(409,'revision_conflict','O conteúdo mudou. Reabra a versão atual.',store.item(ownerId,brandId,id)?.current_sequence);
        return store.revision(ownerId,brandId,revisionId);
      });
    }
    fail(400,'unknown_operation','Tipo de salvamento desconhecido.');
  }
  function list(ownerInput,query){
    const ownerId=owner(ownerInput);object(query);const max=limit(query.limit);
    if(query.kind==='brands'){keys(query,['kind','limit'],'Consulta');return store.brands(ownerId,max);}
    if(query.kind==='brand-revisions'){keys(query,['kind','brandId','limit'],'Consulta');const brandId=identifier(query.brandId,'brandId');assertBrand(ownerId,brandId);return store.brandRevisions(ownerId,brandId,max);}
    if(query.kind==='briefs'){keys(query,['kind','brandId','limit'],'Consulta');const brandId=identifier(query.brandId,'brandId');assertBrand(ownerId,brandId);return store.briefs(ownerId,brandId,max);}
    if(query.kind==='items'){keys(query,['kind','brandId','limit'],'Consulta');const brandId=identifier(query.brandId,'brandId');assertBrand(ownerId,brandId);return store.items(ownerId,brandId,max).map(item=>itemRecord(ownerId,item).item);}
    if(query.kind==='revisions'){keys(query,['kind','brandId','contentId','limit'],'Consulta');const brandId=identifier(query.brandId,'brandId'),contentId=identifier(query.contentId,'contentId');assertBrand(ownerId,brandId);if(!store.item(ownerId,brandId,contentId))fail(404,'not_found','Conteúdo não encontrado.');return store.revisions(ownerId,brandId,contentId,max);}
    fail(400,'unknown_operation','Tipo de lista desconhecido.');
  }
  function read(ownerInput,query){
    const ownerId=owner(ownerInput);object(query);
    if(query.kind==='brand'){keys(query,['kind','id'],'Consulta');const result=store.brand(ownerId,identifier(query.id,'brandId'));if(!result)fail(404,'not_found','Marca não encontrada.');return result;}
    if(query.kind==='brand-revision'){keys(query,['kind','brandId','id'],'Consulta');const brandId=identifier(query.brandId,'brandId');assertBrand(ownerId,brandId);const result=store.brandRevision(ownerId,brandId,identifier(query.id,'brandRevisionId'));if(!result)fail(503,'brand_history_unavailable','O histórico da marca não está disponível para esta revisão.');return result;}
    if(query.kind==='brief'){keys(query,['kind','brandId','id'],'Consulta');const brandId=identifier(query.brandId,'brandId'),result=store.brief(ownerId,brandId,identifier(query.id,'briefId'));if(!result)fail(404,'not_found','Pauta não encontrada.');return result;}
    if(query.kind==='item'){keys(query,['kind','brandId','id'],'Consulta');const brandId=identifier(query.brandId,'brandId'),item=store.item(ownerId,brandId,identifier(query.id,'contentId'));if(!item)fail(404,'not_found','Conteúdo não encontrado.');return itemRecord(ownerId,item);}
    if(query.kind==='revision'){keys(query,['kind','brandId','id'],'Consulta');const brandId=identifier(query.brandId,'brandId'),result=store.revision(ownerId,brandId,identifier(query.id,'revisionId'));if(!result)fail(404,'not_found','Revisão não encontrada.');return result;}
    fail(400,'unknown_operation','Tipo de leitura desconhecido.');
  }
  return {save,list,read,close:()=>store.close()};
}

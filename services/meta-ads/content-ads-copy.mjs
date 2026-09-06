import {DatabaseSync} from 'node:sqlite';
import {createCipheriv,createDecipheriv,createHash,randomBytes,randomUUID} from 'node:crypto';
import {chmodSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {AppError} from './meta.mjs';

const ID=/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/;
const REQUEST=/^[A-Za-z0-9][A-Za-z0-9_.:-]{7,127}$/;
function fail(status,code,message){const error=new AppError(status,message);error.code=code;error.retryable=false;throw error;}
function plain(value,label){if(!value||typeof value!=='object'||Array.isArray(value)||Object.getPrototypeOf(value)!==Object.prototype)fail(400,'invalid_payload',`${label} inválido.`);return value;}
function fields(value,allowed,label){plain(value,label);if(Object.keys(value).some(key=>!allowed.includes(key)))fail(400,'unknown_field',`${label} contém campos não permitidos.`);}
function identifier(value,label){if(typeof value!=='string'||!ID.test(value))fail(400,'invalid_identifier',`${label} inválido.`);return value;}
function requestId(value){if(typeof value!=='string'||!REQUEST.test(value))fail(400,'invalid_request_id','requestId inválido.');return value;}
function canonical(value){if(Array.isArray(value))return `[${value.map(canonical).join(',')}]`;if(value&&typeof value==='object')return `{${Object.keys(value).sort().map(key=>`${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;return JSON.stringify(value);}
const digest=value=>createHash('sha256').update(canonical(value)).digest('hex');
function clip(value,max){return String(value||'').trim().replace(/\s+/g,' ').slice(0,max);}
function firstLine(value,max){return clip(value.split(/[.!?\n]/,1)[0],max)||'Proposta a revisar';}

// `createLegacyProposal` is intentionally a server-only adapter. It may prepare a
// legacy Ads proposal, but it receives no publication mode, budget or Meta token.
export function createContentAdsCopy({filename=':memory:',key,content,store,createLegacyProposal,assertMember=async()=>{},now=()=>Date.now(),makeId=()=>randomUUID()}={}){
  if(!/^[a-f0-9]{64}$/i.test(key||''))throw new Error('CONTENT_DATA_KEY must contain 32 bytes as hex');
  if(filename!==':memory:')mkdirSync(dirname(filename),{recursive:true,mode:0o700});
  const db=new DatabaseSync(filename);if(filename!==':memory:')chmodSync(filename,0o600);
  db.exec(`PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS content_ads_copy_requests(owner_id TEXT NOT NULL,brand_id TEXT NOT NULL,request_id TEXT NOT NULL,payload_hash TEXT NOT NULL,sealed TEXT NOT NULL,created_at INTEGER NOT NULL,PRIMARY KEY(owner_id,brand_id,request_id));
    CREATE TABLE IF NOT EXISTS content_ads_copy_intents(owner_id TEXT NOT NULL,brand_id TEXT NOT NULL,request_id TEXT NOT NULL,payload_hash TEXT NOT NULL,sealed TEXT NOT NULL,created_at INTEGER NOT NULL,PRIMARY KEY(owner_id,brand_id,request_id));`);
  const secret=Buffer.from(key,'hex'),aad=(owner,brand)=>`content-ads-copy:v1:${owner}:${brand}`;
  function seal(value,scope){const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',secret,iv);cipher.setAAD(Buffer.from(scope));const encrypted=Buffer.concat([cipher.update(JSON.stringify(value),'utf8'),cipher.final()]);return Buffer.concat([iv,cipher.getAuthTag(),encrypted]).toString('base64');}
  function open(value,scope){const raw=Buffer.from(value,'base64'),cipher=createDecipheriv('aes-256-gcm',secret,raw.subarray(0,12));cipher.setAAD(Buffer.from(scope));cipher.setAuthTag(raw.subarray(12,28));return JSON.parse(Buffer.concat([cipher.update(raw.subarray(28)),cipher.final()]).toString('utf8'));}
  function transaction(work){db.exec('BEGIN IMMEDIATE');try{const value=work();db.exec('COMMIT');return value;}catch(error){db.exec('ROLLBACK');throw error;}}
  function authorizedAccount(owner,account){
    if(!store?.get)fail(503,'ads_unavailable','A verificação da conta de anúncios não está configurada.');
    if(typeof account!=='string'||!/^act_[0-9]+$/.test(account))fail(422,'invalid_ads_account','Selecione uma conta de anúncios válida.');
    const current=store.get(owner);if(!current||current.account!==account||current.expires<=Date.now())fail(403,'ads_account_not_authorized','A conta de anúncios selecionada não está autorizada para este proprietário.');
    return current;
  }
  function source(owner,brandId,revisionId){
    if(!content?.read)fail(503,'content_unavailable','O espaço de conteúdo não está configurado neste ambiente.');
    content.read(owner,{kind:'brand',id:brandId});return content.read(owner,{kind:'revision',brandId,id:revisionId});
  }
  return {
    async create(owner,input){
      fields(input,['brandId','revisionId','account','requestId','confirmation'],'Proposta para anúncios');
      if(input.confirmation!=='CRIAR PROPOSTA PARA ANUNCIOS')fail(400,'ads_copy_confirmation_required','Confirme a criação de uma proposta para Gestão de Anúncios. Isso não publica nem impulsiona.');
      const brandId=identifier(input.brandId,'brandId'),revisionId=identifier(input.revisionId,'revisionId'),account=input.account,request=requestId(input.requestId);await assertMember(owner);const connection=authorizedAccount(owner,account),revision=source(owner,brandId,revisionId),payloadHash=digest({brandId,revisionId,account,manifestHash:revision.manifestHash});
      const prior=db.prepare('SELECT * FROM content_ads_copy_requests WHERE owner_id=? AND brand_id=? AND request_id=?').get(owner,brandId,request);if(prior){if(prior.payload_hash!==payloadHash)fail(409,'idempotency_conflict','requestId já foi usado com outro pedido.');return open(prior.sealed,aad(owner,brandId));}
      if(typeof createLegacyProposal!=='function')fail(503,'capability_missing','O adaptador de proposta legada ainda não está configurado. Nenhum anúncio foi criado.');
      const workspace=store.workspace?.(owner,account),destination=workspace?.value?.business?.destination;
      try{if(new URL(destination).protocol!=='https:')throw Error();}catch{fail(422,'ads_workspace_incomplete','Configure um destino HTTPS na conta Ads antes de preparar a cópia.');}
      const prepared=transaction(()=>{const saved=db.prepare('SELECT * FROM content_ads_copy_intents WHERE owner_id=? AND brand_id=? AND request_id=?').get(owner,brandId,request);if(saved){if(saved.payload_hash!==payloadHash)fail(409,'idempotency_conflict','requestId já foi usado com outro pedido.');return open(saved.sealed,aad(owner,brandId));}const value={id:identifier(makeId(),'adsCopyId'),status:'prepared',kind:'text',account,source:{brandId,revisionId,manifestHash:revision.manifestHash},policy:{provider:'manual_content_copy',model:null,billing:'none',credentialRevision:null},content:{headline:firstLine(revision.caption,120),body:clip(revision.caption,4000),description:firstLine(revision.caption,300),rationale:'Cópia preparada a partir de conteúdo orgânico; requer revisão independente para mídia paga.',visualBrief:'Reutilize somente mídia com direitos verificados; nenhuma mídia foi transferida.',claimsToVerify:[],destination:new URL(destination).href},createdAt:now()};db.prepare('INSERT INTO content_ads_copy_intents VALUES(?,?,?,?,?,?)').run(owner,brandId,request,payloadHash,seal(value,aad(owner,brandId)),value.createdAt);return value;});
      // Revalidate ownership after the adapter, then persist only the non-publishing proposal reference.
      const legacy=await createLegacyProposal(owner,{account,requestId:request,prepared,connection:{account:connection.account}});await assertMember(owner);authorizedAccount(owner,account);
      if(legacy?.status!=='prepared')fail(503,'legacy_proposal_unavailable','O módulo Ads não confirmou uma proposta não publicada. Nenhum estado de publicação foi aceito.');
      const result={...prepared,legacyProposal:{id:identifier(legacy?.id,'legacyProposalId'),status:'prepared'},publication:{attempted:false,authorized:false}};
      return transaction(()=>{const concurrent=db.prepare('SELECT * FROM content_ads_copy_requests WHERE owner_id=? AND brand_id=? AND request_id=?').get(owner,brandId,request);if(concurrent){if(concurrent.payload_hash!==payloadHash)fail(409,'idempotency_conflict','requestId já foi usado com outro pedido.');return open(concurrent.sealed,aad(owner,brandId));}db.prepare('INSERT INTO content_ads_copy_requests VALUES(?,?,?,?,?,?)').run(owner,brandId,request,payloadHash,seal(result,aad(owner,brandId)),now());return result;});
    },
    async read(owner,input){fields(input,['brandId','requestId'],'Consulta de proposta');const brandId=identifier(input.brandId,'brandId'),request=requestId(input.requestId);await assertMember(owner);if(!content?.read)fail(503,'content_unavailable','O espaço de conteúdo não está configurado neste ambiente.');content.read(owner,{kind:'brand',id:brandId});const row=db.prepare('SELECT * FROM content_ads_copy_requests WHERE owner_id=? AND brand_id=? AND request_id=?').get(owner,brandId,request);if(!row)fail(404,'not_found','Proposta de anúncios não encontrada.');return open(row.sealed,aad(owner,brandId));},
    close(){db.close();}
  };
}

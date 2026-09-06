import {DatabaseSync} from 'node:sqlite';
import {createCipheriv,createDecipheriv,createHash,randomBytes,randomUUID} from 'node:crypto';
import {chmodSync,mkdirSync} from 'node:fs';
import {dirname,extname} from 'node:path';
import {TextDecoder} from 'node:util';
import {AppError} from './meta.mjs';

const ID=/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/;
const REQUEST=/^[A-Za-z0-9][A-Za-z0-9_.:-]{7,127}$/;
const RIGHTS=new Set(['owned','licensed','unknown']);
const TYPES=new Set(['text','file','link','image']);
const TEXT_TYPES=new Set(['text/plain','text/markdown','text/csv']);

function error(status,code,message){const value=new AppError(status,message);value.code=code;value.retryable=false;return value;}
function fail(status,code,message){throw error(status,code,message);}
function plain(value,label){if(!value||typeof value!=='object'||Array.isArray(value)||Object.getPrototypeOf(value)!==Object.prototype)fail(400,'invalid_payload',`${label} inválido.`);return value;}
function closed(value,allowed,label){plain(value,label);if(Object.keys(value).some(key=>!allowed.includes(key)))fail(400,'unknown_field',`${label} contém campos não permitidos.`);}
function identifier(value,label){if(typeof value!=='string'||!ID.test(value))fail(400,'invalid_identifier',`${label} inválido.`);return value;}
function requestId(value){if(typeof value!=='string'||!REQUEST.test(value))fail(400,'invalid_request_id','requestId inválido.');return value;}
function text(value,label,max,{empty=false}={}){if(typeof value!=='string'||value.length>max||(!empty&&!value.trim()))fail(422,'invalid_source',`${label} inválido.`);return value.trim();}
function canonical(value){if(Array.isArray(value))return `[${value.map(canonical).join(',')}]`;if(value&&typeof value==='object')return `{${Object.keys(value).sort().map(key=>`${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;return JSON.stringify(value);}
const digest=value=>createHash('sha256').update(canonical(value)).digest('hex');

function provenance(value){
  closed(value,['author','date','evidence','rights'],'Proveniência');
  const author=text(value.author,'Autor',512,{empty:true}),date=text(value.date,'Data',32,{empty:true}),evidence=text(value.evidence,'Evidência',4000,{empty:true});
  if(date){const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(date),calendar=match?new Date(`${date}T00:00:00.000Z`):null;if(!calendar||calendar.getUTCFullYear()!==Number(match[1])||calendar.getUTCMonth()+1!==Number(match[2])||calendar.getUTCDate()!==Number(match[3]))fail(422,'invalid_source','Data inválida.');}
  if(!RIGHTS.has(value.rights))fail(422,'invalid_source','Direito de uso inválido.');
  return {author,date,evidence,rights:value.rights};
}
function safeUrl(value){try{const url=new URL(value);if(url.protocol!=='https:'||url.username||url.password||url.port&&url.port!=='443'||!url.hostname)throw Error();return url.href;}catch{fail(422,'invalid_source','Link HTTPS autorizado inválido.');}}
function utf8(bytes){
  if(!Buffer.isBuffer(bytes)||!bytes.length||bytes.length>1024*1024)fail(413,'source_too_large','O arquivo de texto deve ter até 1 MB.');
  try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{fail(422,'invalid_source','O arquivo não está em UTF-8 válido.');}
}
function fileBytes(bytes,bytesBase64){
  if((bytes===undefined)===(bytesBase64===undefined))fail(422,'invalid_source','Envie bytes ou bytesBase64 do arquivo, uma única vez.');
  if(bytesBase64!==undefined){if(typeof bytesBase64!=='string'||!bytesBase64.length||bytesBase64.length>Math.ceil(1024*1024*4/3)+8||!/^[A-Za-z0-9+/]*={0,2}$/.test(bytesBase64))fail(422,'invalid_source','bytesBase64 inválido.');return Buffer.from(bytesBase64,'base64');}
  if(Buffer.isBuffer(bytes))return Buffer.from(bytes);
  if(!Array.isArray(bytes)||bytes.some(byte=>!Number.isInteger(byte)||byte<0||byte>255))fail(422,'invalid_source','Bytes do arquivo inválidos.');return Buffer.from(bytes);
}
function localText(name,mime,bytes){
  const extension=extname(name).toLowerCase(),allowed=TEXT_TYPES.has(mime)&&['.txt','.md','.csv'].includes(extension);
  if(!allowed)fail(503,'capability_missing','A extração deste formato ainda não está disponível.');
  return utf8(bytes);
}
function source(value){
  closed(value,['kind','name','text','bytes','bytesBase64','mime','url','assetId','confidential','publicable','provenance'],'Fonte');
  if(!TYPES.has(value.kind)||typeof value.confidential!=='boolean'||typeof value.publicable!=='boolean')fail(422,'invalid_source','Fonte inválida.');
  const name=text(value.name,'Nome',255),right=provenance(value.provenance);
  if(value.confidential&&value.publicable)fail(422,'invalid_source','Conteúdo confidencial não pode ser marcado como publicável.');
  if(value.publicable&&(right.rights==='unknown'||!right.evidence))fail(422,'invalid_source','Registre direito e evidência antes de marcar a fonte como publicável.');
  if(value.kind==='text'){
    if(value.bytes!==undefined||value.bytesBase64!==undefined||value.mime!==undefined||value.url!==undefined||value.assetId!==undefined)fail(400,'invalid_source','Fonte de texto contém campos incompatíveis.');
    return {kind:'text',name,text:text(value.text,'Texto',500000),mime:'text/plain',url:null,assetId:null,fileBase64:null,confidential:value.confidential,publicable:value.publicable,provenance:right,status:'ready'};
  }
  if(value.kind==='file'){
    if(value.text!==undefined||value.url!==undefined||value.assetId!==undefined||typeof value.mime!=='string')fail(400,'invalid_source','Arquivo contém campos incompatíveis.');
    const bytes=fileBytes(value.bytes,value.bytesBase64),extracted=localText(name,value.mime,bytes);
    return {kind:'file',name,text:extracted,mime:value.mime,url:null,assetId:null,fileBase64:bytes.toString('base64'),confidential:value.confidential,publicable:value.publicable,provenance:right,status:'ready'};
  }
  if(value.kind==='image'){
    if(value.bytes!==undefined||value.bytesBase64!==undefined||value.mime!==undefined||value.url!==undefined)fail(400,'invalid_source','Imagem contém campos incompatíveis.');
    return {kind:'image',name,text:value.text===undefined?'':text(value.text,'Anotação revisada',500000,{empty:true}),mime:null,url:null,assetId:identifier(value.assetId,'assetId'),fileBase64:null,confidential:value.confidential,publicable:value.publicable,provenance:right,status:'ready'};
  }
  if(value.text!==undefined||value.bytes!==undefined||value.bytesBase64!==undefined||value.mime!==undefined)fail(400,'invalid_source','Link contém campos incompatíveis.');
  if(value.assetId!==undefined)fail(400,'invalid_source','Link contém campos incompatíveis.');
  return {kind:'link',name,text:'',mime:null,url:safeUrl(value.url),assetId:null,fileBase64:null,confidential:value.confidential,publicable:value.publicable,provenance:right,status:'pending'};
}

export function createContentSources({filename=':memory:',key,content,assets,fetchLink=null,assertMember=async()=>{},onInvalidate,now=()=>Date.now(),makeId=()=>randomUUID()}={}){
  if(!/^[a-f0-9]{64}$/i.test(key||''))throw new Error('CONTENT_DATA_KEY must contain 32 bytes as hex');
  if(filename!==':memory:')mkdirSync(dirname(filename),{recursive:true,mode:0o700});
  const db=new DatabaseSync(filename);if(filename!==':memory:')chmodSync(filename,0o600);
  db.exec(`PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS content_sources(owner_id TEXT NOT NULL,brand_id TEXT NOT NULL,id TEXT NOT NULL,revision INTEGER NOT NULL,sealed TEXT NOT NULL,created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL,PRIMARY KEY(owner_id,brand_id,id));
    CREATE TABLE IF NOT EXISTS content_source_revisions(owner_id TEXT NOT NULL,brand_id TEXT NOT NULL,source_id TEXT NOT NULL,revision INTEGER NOT NULL,sealed TEXT NOT NULL,created_at INTEGER NOT NULL,PRIMARY KEY(owner_id,brand_id,source_id,revision));
    CREATE TABLE IF NOT EXISTS content_source_requests(owner_id TEXT NOT NULL,brand_id TEXT NOT NULL,operation TEXT NOT NULL,request_id TEXT NOT NULL,payload_hash TEXT NOT NULL,result_sealed TEXT NOT NULL,created_at INTEGER NOT NULL,PRIMARY KEY(owner_id,brand_id,operation,request_id));
    CREATE INDEX IF NOT EXISTS content_sources_recent ON content_sources(owner_id,brand_id,updated_at DESC,id);`);
  const secret=Buffer.from(key,'hex'),aad=(entity,owner,brand)=>`content-sources:v1:${entity}:${owner}:${brand}`;
  function seal(value,scope){const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',secret,iv);cipher.setAAD(Buffer.from(scope));const encrypted=Buffer.concat([cipher.update(JSON.stringify(value),'utf8'),cipher.final()]);return Buffer.concat([iv,cipher.getAuthTag(),encrypted]).toString('base64');}
  function open(value,scope){const raw=Buffer.from(value,'base64'),cipher=createDecipheriv('aes-256-gcm',secret,raw.subarray(0,12));cipher.setAAD(Buffer.from(scope));cipher.setAuthTag(raw.subarray(12,28));return JSON.parse(Buffer.concat([cipher.update(raw.subarray(28)),cipher.final()]).toString('utf8'));}
  function transaction(work){db.exec('BEGIN IMMEDIATE');try{const result=work();db.exec('COMMIT');return result;}catch(cause){db.exec('ROLLBACK');throw cause;}}
  function requireBrand(owner,brand){if(!content?.read)fail(503,'content_unavailable','O espaço de conteúdo não está configurado neste ambiente.');return content.read(owner,{kind:'brand',id:brand});}
  function row(owner,brand,id){return db.prepare('SELECT * FROM content_sources WHERE owner_id=? AND brand_id=? AND id=?').get(owner,brand,id)||null;}
  function decode(rowValue,{summary=false}={}){if(!rowValue)return null;const value=open(rowValue.sealed,aad('source',rowValue.owner_id,rowValue.brand_id)),base={id:rowValue.id,brandId:rowValue.brand_id,revision:rowValue.revision,kind:value.kind,name:value.name,mime:value.mime,url:value.url,assetId:value.assetId||null,status:value.status,confidential:value.confidential,publicable:value.publicable,provenance:value.provenance,createdAt:rowValue.created_at,updatedAt:rowValue.updated_at};return summary?{...base,hasText:!!value.text}: {...base,text:value.text};}
  async function imageAsset(owner,brand,value){
    if(value.kind!=='image')return value;
    if(!assets?.read)fail(503,'asset_library_unavailable','A biblioteca privada de imagens não está configurada neste ambiente.');
    const asset=await assets.read(owner,{brandId:brand,id:value.assetId});
    if(!asset||asset.id!==value.assetId||asset.ownerId!==owner||asset.brandId!==brand||!asset.source)fail(404,'not_found','Imagem privada não encontrada nesta marca.');
    const assetProvenance=provenance({author:asset.source.author,date:asset.source.date,evidence:asset.source.evidence,rights:asset.source.rights});
    if(canonical(assetProvenance)!==canonical(value.provenance))fail(409,'asset_provenance_conflict','A proveniência informada não corresponde à imagem privada. Reabra o arquivo antes de salvar a fonte.');
    if(value.publicable&&!asset.publicable)fail(422,'invalid_source','A imagem privada ainda não tem direito de uso suficiente para ser publicável.');
    return {...value,provenance:assetProvenance};
  }
  function replay(owner,brand,operation,request,payloadHash,work){const saved=db.prepare('SELECT * FROM content_source_requests WHERE owner_id=? AND brand_id=? AND operation=? AND request_id=?').get(owner,brand,operation,request);if(saved){if(saved.payload_hash!==payloadHash)fail(409,'idempotency_conflict','requestId já foi usado com outro pedido.');return open(saved.result_sealed,aad(`request:${operation}`,owner,brand));}return transaction(()=>{const concurrent=db.prepare('SELECT * FROM content_source_requests WHERE owner_id=? AND brand_id=? AND operation=? AND request_id=?').get(owner,brand,operation,request);if(concurrent){if(concurrent.payload_hash!==payloadHash)fail(409,'idempotency_conflict','requestId já foi usado com outro pedido.');return open(concurrent.result_sealed,aad(`request:${operation}`,owner,brand));}const result=work();db.prepare('INSERT INTO content_source_requests VALUES(?,?,?,?,?,?,?)').run(owner,brand,operation,request,payloadHash,seal(result,aad(`request:${operation}`,owner,brand)),now());return result;});}
  function write(owner,brand,id,expected,value){const current=row(owner,brand,id),at=now();if(!current){if(expected!==0)fail(409,'revision_conflict','Fonte nova exige expectedRevision 0.');db.prepare('INSERT INTO content_sources VALUES(?,?,?,?,?,?,?)').run(owner,brand,id,1,seal(value,aad('source',owner,brand)),at,at);db.prepare('INSERT INTO content_source_revisions VALUES(?,?,?,?,?,?)').run(owner,brand,id,1,seal(value,aad('revision',owner,brand)),at);return decode(row(owner,brand,id));}if(current.revision!==expected)fail(409,'revision_conflict','A fonte mudou. Reabra a versão atual.',current.revision);if(onInvalidate?.(owner,{brandId:brand,sourceId:id})?.then)fail(503,'source_invalidation_async','A invalidação deve concluir na transação local.');const revision=current.revision+1;db.prepare('UPDATE content_sources SET revision=?,sealed=?,updated_at=? WHERE owner_id=? AND brand_id=? AND id=? AND revision=?').run(revision,seal(value,aad('source',owner,brand)),at,owner,brand,id,expected);db.prepare('INSERT INTO content_source_revisions VALUES(?,?,?,?,?,?)').run(owner,brand,id,revision,seal(value,aad('revision',owner,brand)),at);return decode(row(owner,brand,id));}
  return {
    async save(owner,input){closed(input,['brandId','id','expectedRevision','requestId','source'],'Operação');const brand=identifier(input.brandId,'brandId'),request=requestId(input.requestId),expected=input.expectedRevision;if(!Number.isSafeInteger(expected)||expected<0)fail(400,'invalid_revision','expectedRevision inválida.');await assertMember(owner);requireBrand(owner,brand);const value=await imageAsset(owner,brand,source(input.source));await assertMember(owner);const creating=input.id===undefined,id=creating?identifier(makeId(),'sourceId'):identifier(input.id,'sourceId'),operation=creating?'source:create':'source:save',payloadHash=digest({id:creating?null:id,expected,source:value});return replay(owner,brand,operation,request,payloadHash,()=>write(owner,brand,id,expected,value));},
    async revise(owner,input){return this.save(owner,input);},
    async extract(owner,input){closed(input,['brandId','id','expectedRevision','requestId'],'Operação');const brand=identifier(input.brandId,'brandId'),id=identifier(input.id,'sourceId'),request=requestId(input.requestId),expected=input.expectedRevision;if(!Number.isSafeInteger(expected)||expected<1)fail(400,'invalid_revision','expectedRevision inválida.');await assertMember(owner);requireBrand(owner,brand);const current=decode(row(owner,brand,id));if(!current)fail(404,'not_found','Fonte não encontrada.');const full=open(row(owner,brand,id).sealed,aad('source',owner,brand));const payloadHash=digest({id,expected,url:full.url});const operation='source:extract';const existing=db.prepare('SELECT * FROM content_source_requests WHERE owner_id=? AND brand_id=? AND operation=? AND request_id=?').get(owner,brand,operation,request);if(existing){if(existing.payload_hash!==payloadHash)fail(409,'idempotency_conflict','requestId já foi usado com outro pedido.');return open(existing.result_sealed,aad(`request:${operation}`,owner,brand));}if(full.kind!=='link')fail(422,'invalid_source','Somente links podem ser extraídos.');if(typeof fetchLink!=='function')fail(503,'capability_missing','A extração segura de links não está disponível neste ambiente.');const extracted=await fetchLink({url:full.url,maxBytes:1024*1024}),extractedText=typeof extracted?.text==='string'?extracted.text:TEXT_TYPES.has(extracted?.mime)?utf8(extracted.bytes):null;if(!extractedText||extractedText.length>500000)fail(502,'source_extraction_failed','Não foi possível extrair texto revisável do link.');await assertMember(owner);const next={...full,text:extractedText.trim(),mime:extracted.mime||'text/plain',url:extracted.url||full.url,status:'ready'};return replay(owner,brand,operation,request,payloadHash,()=>write(owner,brand,id,expected,next));},
    async read(owner,input){closed(input,['brandId','id'],'Consulta');const brand=identifier(input.brandId,'brandId'),id=identifier(input.id,'sourceId');await assertMember(owner);requireBrand(owner,brand);const value=decode(row(owner,brand,id));if(!value)fail(404,'not_found','Fonte não encontrada.');return value;},
    async list(owner,input){closed(input,['brandId'],'Consulta');const brand=identifier(input.brandId,'brandId');await assertMember(owner);requireBrand(owner,brand);return db.prepare('SELECT * FROM content_sources WHERE owner_id=? AND brand_id=? ORDER BY updated_at DESC,id LIMIT 100').all(owner,brand).map(rowValue=>decode(rowValue,{summary:true}));},
    close(){db.close();}
  };
}

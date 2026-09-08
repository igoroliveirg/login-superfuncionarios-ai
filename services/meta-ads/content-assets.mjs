import {DatabaseSync} from 'node:sqlite';
import {createCipheriv,createDecipheriv,createHash,randomBytes,randomUUID} from 'node:crypto';
import {chmodSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {AppError} from './meta.mjs';

export const MAX_ASSET_BYTES=5*1024*1024;
export const DEFAULT_BRAND_ASSET_BYTES=25*1024*1024;
export const DEFAULT_BRAND_ASSET_COUNT=500;
const ID=/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/;
const REQUEST=/^[A-Za-z0-9][A-Za-z0-9_.:-]{7,127}$/;
const RIGHTS=new Set(['owned','licensed','unknown']);
const MIME=new Set(['image/png','image/jpeg','image/webp']);

function fail(status,code,message){const error=new AppError(status,message);error.code=code;error.retryable=false;throw error;}
function identifier(value,label){if(typeof value!=='string'||!ID.test(value))fail(400,'invalid_identifier',`${label} inválido.`);return value;}
function requestId(value){if(typeof value!=='string'||!REQUEST.test(value))fail(400,'invalid_request_id','requestId inválido.');return value;}
function plain(value,label){if(!value||typeof value!=='object'||Array.isArray(value)||Object.getPrototypeOf(value)!==Object.prototype)fail(400,'invalid_payload',`${label} inválido.`);return value;}
function text(value,label,max,{empty=false}={}){if(typeof value!=='string'||value.length>max||(!empty&&!value.trim()))fail(422,'invalid_source',`${label} inválido.`);return value;}
function source(value){
  plain(value,'Fonte');const allowed=['origin','author','date','evidence','rights','url'];
  if(Object.keys(value).some(key=>!allowed.includes(key)))fail(400,'unknown_field','Fonte contém campos não permitidos.');
  const origin=text(value.origin,'Origem',512),author=text(value.author,'Autor',512),date=text(value.date,'Data',32),evidence=text(value.evidence,'Evidência',4000,{empty:true});
  const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(date),calendar=match?new Date(`${date}T00:00:00.000Z`):null;
  if(!calendar||calendar.getUTCFullYear()!==Number(match[1])||calendar.getUTCMonth()+1!==Number(match[2])||calendar.getUTCDate()!==Number(match[3]))fail(422,'invalid_source','Data inválida.');
  if(!RIGHTS.has(value.rights))fail(422,'invalid_source','Direito de uso inválido.');
  let url=null;
  if(value.url!==undefined&&value.url!==null){
    text(value.url,'URL da fonte',2048);
    try{const parsed=new URL(value.url);if(parsed.protocol!=='https:'||parsed.username||parsed.password||!parsed.hostname)fail(422,'invalid_source','URL da fonte inválida.');url=parsed.href;}catch(error){if(error instanceof AppError)throw error;fail(422,'invalid_source','URL da fonte inválida.');}
  }
  return {origin,author,date,evidence,rights:value.rights,url};
}
function assetFilename(value){if(typeof value!=='string'||value.length<1||value.length>255||/[\\/\u0000]/.test(value))fail(422,'invalid_filename','Nome do arquivo inválido.');return value;}
function canonical(value){if(Array.isArray(value))return `[${value.map(canonical).join(',')}]`;if(value&&typeof value==='object')return `{${Object.keys(value).sort().map(key=>`${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;return JSON.stringify(value);}
function digest(value){return createHash('sha256').update(canonical(value)).digest('hex');}
function decoded(value){
  plain(value,'Resultado do decoder');
  if(!MIME.has(value.mime)||!Number.isSafeInteger(value.width)||!Number.isSafeInteger(value.height)||value.width<1||value.height<1||value.width>4096||value.height>4096||value.width*value.height>16_000_000)fail(422,'invalid_image','A imagem decodificada é inválida.');
  return {mime:value.mime,width:value.width,height:value.height};
}

// The default quota is intentionally local and configurable; no provider or URL is contacted here.
export function createContentAssets({filename=':memory:',key,resolveBrand,decodeImage,now=()=>Date.now(),maxFileBytes=MAX_ASSET_BYTES,maxBrandBytes=DEFAULT_BRAND_ASSET_BYTES,maxBrandAssets=DEFAULT_BRAND_ASSET_COUNT}={}){
  if(!/^[a-f0-9]{64}$/i.test(key||''))throw new Error('CONTENT_DATA_KEY must contain 32 bytes as hex');
  if(!Number.isSafeInteger(maxFileBytes)||maxFileBytes<1||maxFileBytes>MAX_ASSET_BYTES||!Number.isSafeInteger(maxBrandBytes)||maxBrandBytes<maxFileBytes||!Number.isSafeInteger(maxBrandAssets)||maxBrandAssets<1||maxBrandAssets>DEFAULT_BRAND_ASSET_COUNT)throw new Error('Invalid content asset limits');
  if(filename!==':memory:')mkdirSync(dirname(filename),{recursive:true,mode:0o700});
  const db=new DatabaseSync(filename);
  if(filename!==':memory:')chmodSync(filename,0o600);
  db.exec(`PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS content_assets(
      owner_id TEXT NOT NULL,brand_id TEXT NOT NULL,id TEXT NOT NULL,metadata_sealed TEXT NOT NULL,bytes_sealed TEXT NOT NULL,created_at INTEGER NOT NULL,
      PRIMARY KEY(owner_id,brand_id,id)
    );
    CREATE TABLE IF NOT EXISTS content_asset_requests(
      owner_id TEXT NOT NULL,brand_id TEXT NOT NULL,request_id TEXT NOT NULL,payload_hash TEXT NOT NULL,result_sealed TEXT NOT NULL,created_at INTEGER NOT NULL,
      PRIMARY KEY(owner_id,brand_id,request_id)
    );
    CREATE INDEX IF NOT EXISTS content_assets_recent ON content_assets(owner_id,brand_id,created_at DESC,id);
    CREATE INDEX IF NOT EXISTS content_asset_requests_recent ON content_asset_requests(owner_id,brand_id,created_at DESC);`);
  const secret=Buffer.from(key,'hex');
  const aad=(entity,owner,brand)=>`content-assets:v1:${entity}:${owner}:${brand}`;
  function seal(value,scope){const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',secret,iv);cipher.setAAD(Buffer.from(scope));const encrypted=Buffer.concat([cipher.update(JSON.stringify(value),'utf8'),cipher.final()]);return Buffer.concat([iv,cipher.getAuthTag(),encrypted]).toString('base64');}
  function open(value,scope){const raw=Buffer.from(value,'base64'),cipher=createDecipheriv('aes-256-gcm',secret,raw.subarray(0,12));cipher.setAAD(Buffer.from(scope));cipher.setAuthTag(raw.subarray(12,28));return JSON.parse(Buffer.concat([cipher.update(raw.subarray(28)),cipher.final()]).toString('utf8'));}
  function transaction(work){db.exec('BEGIN IMMEDIATE');try{const result=work();db.exec('COMMIT');return result;}catch(error){db.exec('ROLLBACK');throw error;}}
  const metadata=row=>row?open(row.metadata_sealed,aad('metadata',row.owner_id,row.brand_id)):null;
  const assetRow=(owner,brand,id)=>db.prepare('SELECT * FROM content_assets WHERE owner_id=? AND brand_id=? AND id=?').get(owner,brand,id);
  const request=(owner,brand,id)=>{const row=db.prepare('SELECT * FROM content_asset_requests WHERE owner_id=? AND brand_id=? AND request_id=?').get(owner,brand,id);return row?{payloadHash:row.payload_hash,result:open(row.result_sealed,aad('request',owner,brand))}:null;};
  async function scoped(owner,brand){
    identifier(owner,'ownerId');identifier(brand,'brandId');
    if(typeof resolveBrand!=='function')fail(503,'brand_resolver_unavailable','A validação de marca não está disponível.');
    const result=await resolveBrand(owner,brand);
    if(!result)fail(404,'not_found','Marca não encontrada.');
  }
  function currentUsage(owner,brand){return db.prepare('SELECT owner_id,brand_id,metadata_sealed FROM content_assets WHERE owner_id=? AND brand_id=?').all(owner,brand).reduce((total,row)=>total+metadata(row).size,0);}
  function currentCount(owner,brand){return db.prepare('SELECT COUNT(*) AS count FROM content_assets WHERE owner_id=? AND brand_id=?').get(owner,brand).count;}
  async function read(owner,input){plain(input,'Consulta');const brandId=identifier(input.brandId,'brandId'),id=identifier(input.id,'assetId');if(Object.keys(input).some(key=>!['brandId','id'].includes(key)))fail(400,'unknown_field','Consulta contém campos não permitidos.');await scoped(owner,brandId);const row=assetRow(owner,brandId,id);if(!row)fail(404,'not_found','Arquivo não encontrado.');return metadata(row);}
  return {
    // beforeCommit is a server-only callback, never part of the upload payload.
    async upload(owner,input,{beforeCommit}={}){
      if(beforeCommit!==undefined&&typeof beforeCommit!=='function')fail(503,'asset_guard_unavailable','A validação da sessão não está disponível.');
      plain(input,'Upload');if(Object.keys(input).some(key=>!['brandId','requestId','bytes','filename','source'].includes(key)))fail(400,'unknown_field','Upload contém campos não permitidos.');const brandId=identifier(input.brandId,'brandId'),idempotency=requestId(input.requestId),name=assetFilename(input.filename),rights=source(input.source);
      if(!Buffer.isBuffer(input.bytes)||!input.bytes.length||input.bytes.length>maxFileBytes)fail(413,'asset_too_large',`Envie uma imagem de até ${Math.floor(maxFileBytes/(1024*1024))} MB.`);
      await scoped(owner,brandId);
      const bytes=Buffer.from(input.bytes),sha256=createHash('sha256').update(bytes).digest('hex'),payloadHash=digest({filename:name,source:rights,sha256}),old=request(owner,brandId,idempotency);
      const guard=async()=>{if(beforeCommit)await beforeCommit();await scoped(owner,brandId);};
      if(old){if(old.payloadHash!==payloadHash)fail(409,'idempotency_conflict','requestId já foi usado com outro payload.');await guard();return old.result;}
      if(typeof decodeImage!=='function')fail(503,'image_decoder_unavailable','O decoder de imagem não está disponível.');
      let image;
      try{image=decoded(await decodeImage(Buffer.from(bytes)));}catch(error){if(error instanceof AppError)throw error;fail(422,'invalid_image','A imagem não pôde ser decodificada.');}
      await guard();
      return transaction(()=>{
        const concurrent=request(owner,brandId,idempotency);
        if(concurrent){if(concurrent.payloadHash!==payloadHash)fail(409,'idempotency_conflict','requestId já foi usado com outro payload.');return concurrent.result;}
        // 413 reports a bounded library or byte quota; malformed provenance/decoder results report 422.
        if(currentCount(owner,brandId)>=maxBrandAssets)fail(413,'asset_count_exceeded','A biblioteca desta marca atingiu o limite de arquivos.');
        if(currentUsage(owner,brandId)+bytes.length>maxBrandBytes)fail(413,'asset_quota_exceeded','O limite de armazenamento desta marca foi atingido.');
        const createdAt=now(),id=randomUUID(),asset={id,ownerId:owner,brandId,filename:name,source:rights,...image,size:bytes.length,sha256,publicable:rights.rights!=='unknown'&&!!rights.evidence.trim(),createdAt};
        db.prepare('INSERT INTO content_assets VALUES(?,?,?,?,?,?)').run(owner,brandId,id,seal(asset,aad('metadata',owner,brandId)),seal(bytes.toString('base64'),aad('bytes',owner,brandId)),createdAt);
        db.prepare('INSERT INTO content_asset_requests VALUES(?,?,?,?,?,?)').run(owner,brandId,idempotency,payloadHash,seal(asset,aad('request',owner,brandId)),createdAt);
        return asset;
      });
    },
    async list(owner,input){plain(input,'Consulta');const brandId=identifier(input.brandId,'brandId');if(Object.keys(input).some(key=>key!=='brandId'))fail(400,'unknown_field','Consulta contém campos não permitidos.');await scoped(owner,brandId);return db.prepare('SELECT owner_id,brand_id,metadata_sealed FROM content_assets WHERE owner_id=? AND brand_id=? ORDER BY created_at DESC,id').all(owner,brandId).map(metadata);},
    read,
    async file(owner,input){const asset=await read(owner,input);const row=assetRow(owner,asset.brandId,asset.id);return {asset,bytes:Buffer.from(open(row.bytes_sealed,aad('bytes',owner,asset.brandId)),'base64')};},
    close(){db.close();}
  };
}

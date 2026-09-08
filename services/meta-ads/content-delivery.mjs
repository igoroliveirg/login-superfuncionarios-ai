import {DatabaseSync} from 'node:sqlite';
import {createHash,createCipheriv,createDecipheriv,randomBytes} from 'node:crypto';
import {mkdirSync,chmodSync} from 'node:fs';
import {dirname} from 'node:path';

export class ContentDeliveryError extends Error{constructor(status,code,message){super(message);this.name='ContentDeliveryError';this.status=status;this.code=code;this.retryable=false;}}
const fail=(status,code,message)=>{throw new ContentDeliveryError(status,code,message);};
const unavailable=()=>fail(404,'DELIVERY_UNAVAILABLE','Arquivo temporário não disponível.');
const ID=v=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(v);
const HASH=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const binding=['ownerId','brandId','profileId','externalProfileId','connectionId','credentialRevision','provider'];
const hash=v=>createHash('sha256').update(v).digest('hex');

// Opaque capability URLs are bearer secrets, scoped to one immutable export and
// attempt. Do not log request URLs on this route. No OAuth token is in the grant.
export function createContentDelivery({filename=':memory:',key,origin,routePrefix='/integracoes/meta/content-delivery/',assets,resolveContext,now=Date.now,ttlMs=3600_000}={}){
  let base;try{base=new URL(origin);}catch{}
  if(typeof key!=='string'||!/^[a-f0-9]{64}$/i.test(key)||!base||base.protocol!=='https:'||base.username||base.password||base.port||base.pathname!=='/'||base.search||base.hash||typeof resolveContext!=='function'||typeof assets?.file!=='function'||typeof now!=='function'||!Number.isSafeInteger(ttlMs)||ttlMs<60_000||ttlMs>24*3600_000||!/^\/[A-Za-z0-9/_-]+\/$/.test(routePrefix))fail(503,'DELIVERY_CONFIGURATION','Configure origem HTTPS, armazenamento e validade da entrega.');
  if(filename!==':memory:')mkdirSync(dirname(filename),{recursive:true,mode:0o700});const db=new DatabaseSync(filename);if(filename!==':memory:')chmodSync(filename,0o600);
  db.exec(`PRAGMA foreign_keys=ON;PRAGMA journal_mode=WAL;PRAGMA busy_timeout=5000;PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS content_delivery_grants(grant_hash TEXT PRIMARY KEY,scope_hash TEXT NOT NULL,expires INTEGER NOT NULL,sealed TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS content_delivery_scope ON content_delivery_grants(scope_hash,expires);`);
  const secret=Buffer.from(key,'hex'),aad=id=>Buffer.from(JSON.stringify(['content-delivery:v1',base.origin,routePrefix,id]));
  function seal(v,id){const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',secret,iv);c.setAAD(aad(id));const bytes=Buffer.concat([c.update(JSON.stringify(v)),c.final()]);return Buffer.concat([iv,c.getAuthTag(),bytes]).toString('base64');}
  function open(row){try{const bytes=Buffer.from(row.sealed,'base64'),c=createDecipheriv('aes-256-gcm',secret,bytes.subarray(0,12));c.setAAD(aad(row.grant_hash));c.setAuthTag(bytes.subarray(12,28));return JSON.parse(Buffer.concat([c.update(bytes.subarray(28)),c.final()]).toString());}catch{unavailable();}}
  function clock(){const at=now();if(!Number.isSafeInteger(at)||at<0)fail(503,'DELIVERY_CLOCK','Horário indisponível.');return at;}
  async function context(scope,attemptId,{mint=false}={}){
    if(!scope||!['ownerId','brandId','profileId'].every(k=>ID(scope[k]))||!ID(attemptId))unavailable();let c;try{c=structuredClone(await resolveContext({ownerId:scope.ownerId,brandId:scope.brandId,profileId:scope.profileId},attemptId));}catch{unavailable();}
    const a=c?.attempt;if(!c||!binding.every(k=>ID(c[k])&&a?.[k]===c[k])||!['ownerId','brandId','profileId'].every(k=>c[k]===scope[k])||a.id!==attemptId||!ID(a.contentRevisionId)||c.status!=='connected'||!Number.isSafeInteger(c.expiresAt)||c.expiresAt<=clock()||!Array.isArray(a.assets))unavailable();
    if(mint&&(a.executionActive!==true||a.effectPending?.operation!=='prepare'||!['image','child'].includes(a.effectPending.step?.kind)))unavailable();
    if(!mint&&(!['preparing','processing','ready_to_publish','sending','verifying','uncertain','published'].includes(a.deliveryState)||(a.stopRequested&&!a.publishStartedAt)))unavailable();
    return c;
  }
  function sameAsset(a,b){return !!a&&!!b&&['assetId','sha256','mime','width','height','size'].every(k=>a[k]===b[k]);}
  async function file(scope,item){
    let f;try{f=await assets.file(scope.ownerId,{brandId:scope.brandId,id:item.assetId});}catch{unavailable();}
    const a=f?.asset,b=f?.bytes;
    if(!a||a.ownerId!==scope.ownerId||a.brandId!==scope.brandId||a.id!==item.assetId||!sameAsset({...a,assetId:a.id},item)||a.publicable!==true||a.mime!=='image/jpeg'||!HASH(a.sha256)||!Buffer.isBuffer(b)||b.length!==a.size||b.length>5*1024*1024||b[0]!==255||b[1]!==216||hash(b)!==a.sha256)unavailable();
    return {asset:a,bytes:Buffer.from(b)};
  }
  function projection(v){return {url:`${base.origin}${routePrefix}${v.grant}`,ownerId:v.ownerId,brandId:v.brandId,attemptId:v.attemptId,assetId:v.asset.assetId,sha256:v.asset.sha256,expiresAt:v.expiresAt,evidenceId:'content-delivery-v1',immutable:true};}
  let closed=false;
  return {
    routePrefix,
    async resolveDelivery(scope,attemptId,asset){
      const c=await context(scope,attemptId,{mint:true}),item=c.attempt.assets[c.attempt.effectPending.step.index];if(!sameAsset(item,asset))unavailable();await file(scope,item);
      const latest=await context(scope,attemptId,{mint:true});if(!binding.every(k=>latest[k]===c[k])||JSON.stringify(latest.attempt)!==JSON.stringify(c.attempt))unavailable();
      const scopeHash=hash(JSON.stringify([...binding.map(k=>c[k]),attemptId,item.assetId,item.sha256])),at=clock();
      db.exec('BEGIN IMMEDIATE');try{
        db.prepare('DELETE FROM content_delivery_grants WHERE expires<=?').run(at);
        const prior=db.prepare('SELECT * FROM content_delivery_grants WHERE scope_hash=? AND expires>? ORDER BY expires DESC LIMIT 1').get(scopeHash,at+Math.max(60_000,Math.floor(ttlMs/2)));
        if(prior){const value=projection(open(prior));db.exec('COMMIT');return value;}
        const grant=randomBytes(32).toString('base64url'),grantHash=hash(grant),value={...Object.fromEntries(binding.map(k=>[k,c[k]])),attemptId,contentRevisionId:c.attempt.contentRevisionId,asset:structuredClone(item),grant,createdAt:at,expiresAt:Math.min(at+ttlMs,c.expiresAt)};
        if(value.expiresAt<at+60_000)unavailable();db.prepare('INSERT INTO content_delivery_grants VALUES(?,?,?,?)').run(grantHash,scopeHash,value.expiresAt,seal(value,grantHash));db.exec('COMMIT');return projection(value);
      }catch(e){db.exec('ROLLBACK');throw e;}
    },
    async readDelivery(input,{method='GET'}={}){
      if(!['GET','HEAD'].includes(method))fail(405,'DELIVERY_METHOD','Método não permitido.');let url;try{url=new URL(input,base.origin);}catch{unavailable();}
      if(url.origin!==base.origin||url.username||url.password||url.search||url.hash||!url.pathname.startsWith(routePrefix))unavailable();const grant=url.pathname.slice(routePrefix.length);if(!/^[A-Za-z0-9_-]{43}$/.test(grant))unavailable();
      const row=db.prepare('SELECT * FROM content_delivery_grants WHERE grant_hash=? AND expires>?').get(hash(grant),clock());if(!row)unavailable();const value=open(row),scope={ownerId:value.ownerId,brandId:value.brandId,profileId:value.profileId},c=await context(scope,value.attemptId);
      if(value.grant!==grant||value.expiresAt!==row.expires||!binding.every(k=>value[k]===c[k])||c.attempt.contentRevisionId!==value.contentRevisionId||!c.attempt.assets.some(a=>sameAsset(a,value.asset)))unavailable();
      const f=await file(scope,value.asset),latest=await context(scope,value.attemptId);
      if(value.expiresAt<=clock()||!binding.every(k=>value[k]===latest[k])||latest.attempt.contentRevisionId!==value.contentRevisionId)unavailable();
      return {status:200,headers:{'Content-Type':'image/jpeg','Content-Length':String(f.bytes.length),'Content-Disposition':'inline; filename="publication.jpg"','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'},bytes:method==='HEAD'?Buffer.alloc(0):f.bytes};
    },
    close(){if(!closed){closed=true;db.close();}}
  };
}

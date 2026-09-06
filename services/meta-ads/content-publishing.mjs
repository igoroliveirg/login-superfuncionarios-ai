import {DatabaseSync} from 'node:sqlite';
import {createHash,createCipheriv,createDecipheriv,randomBytes,randomUUID} from 'node:crypto';
import {mkdirSync,chmodSync} from 'node:fs';
import {dirname} from 'node:path';

export class ContentPublishingError extends Error{constructor(status,code,message){super(message);this.name='ContentPublishingError';this.status=status;this.code=code;this.retryable=false;}}
const fail=(status,code,message)=>{throw new ContentPublishingError(status,code,message);};
const id=v=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(v);
const remote=v=>typeof v==='string'&&/^\d{1,30}$/.test(v);
function fields(v,allowed){if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!allowed.includes(k)))fail(400,'PUBLISH_INVALID_INPUT','Pedido de agenda inválido.');}
function canonical(v){if(Array.isArray(v))return `[${v.map(canonical).join(',')}]`;if(v&&typeof v==='object')return `{${Object.keys(v).sort().map(k=>`${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}`;return JSON.stringify(v);}
const digest=v=>createHash('sha256').update(canonical(v)).digest('hex');
const PLAN=['brandId','revisionId','dueAtUtc','localDateTime','timeZone','offset','requestId','scheduleId','expectedRevision'];
const AUTH=[...PLAN,'approvalId','profileId','manifestHash','mode','maxLatenessSeconds','confirmation'];
const COMMAND=['brandId','scheduleId','expectedRevision','requestId'];
const TERMINAL=['planned','paused','cancelled','failed','blocked','published'];

// All dependencies and tick are SERVER-only. This module never creates timers,
// OAuth sessions or a default network transport. A plan is not authorization.
export function createContentPublishing({filename=':memory:',key,content,review,adapter,assertMember,now=Date.now,leaseMs=30_000,pollMs=60_000}={}){
  if(!/^[a-f0-9]{64}$/i.test(key||'')||typeof content?.read!=='function'||typeof review?.resolveApproval!=='function'||typeof now!=='function'||!Number.isSafeInteger(leaseMs)||leaseMs<100||!Number.isSafeInteger(pollMs)||pollMs<100)fail(503,'PUBLISH_CONFIGURATION','Configure a agenda e suas dependências.');
  if(filename!==':memory:')mkdirSync(dirname(filename),{recursive:true,mode:0o700});
  const db=new DatabaseSync(filename);if(filename!==':memory:')chmodSync(filename,0o600);
  db.exec(`PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS content_publish_schedules(owner TEXT NOT NULL,brand TEXT NOT NULL,id TEXT NOT NULL,revision INTEGER NOT NULL,state TEXT NOT NULL,due INTEGER NOT NULL,next_check INTEGER NOT NULL,lease_until INTEGER NOT NULL,claim INTEGER NOT NULL,sealed TEXT NOT NULL,PRIMARY KEY(owner,brand,id));
    CREATE TABLE IF NOT EXISTS content_publish_history(owner TEXT NOT NULL,brand TEXT NOT NULL,schedule_id TEXT NOT NULL,revision INTEGER NOT NULL,sealed TEXT NOT NULL,PRIMARY KEY(owner,brand,schedule_id,revision),FOREIGN KEY(owner,brand,schedule_id) REFERENCES content_publish_schedules(owner,brand,id));
    CREATE TABLE IF NOT EXISTS content_publish_requests(owner TEXT NOT NULL,brand TEXT NOT NULL,operation TEXT NOT NULL,id TEXT NOT NULL,fingerprint TEXT NOT NULL,sealed TEXT NOT NULL,PRIMARY KEY(owner,brand,operation,id));
    CREATE TABLE IF NOT EXISTS content_publish_attempts(owner TEXT NOT NULL,brand TEXT NOT NULL,id TEXT NOT NULL,schedule_id TEXT NOT NULL,sealed TEXT NOT NULL,PRIMARY KEY(owner,brand,id),FOREIGN KEY(owner,brand,schedule_id) REFERENCES content_publish_schedules(owner,brand,id));
    CREATE TABLE IF NOT EXISTS content_publish_destinations(owner TEXT NOT NULL,brand TEXT NOT NULL,revision_id TEXT NOT NULL,external_id TEXT NOT NULL,schedule_id TEXT NOT NULL,PRIMARY KEY(owner,brand,revision_id,external_id));`);
  const secret=Buffer.from(key,'hex'),aad=(o,b,e,i)=>JSON.stringify(['content-publishing:v1',o,b,e,i]);
  function seal(v,a){const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',secret,iv);c.setAAD(Buffer.from(a));const data=Buffer.concat([c.update(JSON.stringify(v)),c.final()]);return Buffer.concat([iv,c.getAuthTag(),data]).toString('base64');}
  function open(v,a){try{const data=Buffer.from(v,'base64'),c=createDecipheriv('aes-256-gcm',secret,data.subarray(0,12));c.setAAD(Buffer.from(a));c.setAuthTag(data.subarray(12,28));return JSON.parse(Buffer.concat([c.update(data.subarray(28)),c.final()]).toString());}catch{fail(503,'PUBLISH_STORAGE','Não foi possível verificar a agenda.');}}
  function tx(work){db.exec('BEGIN IMMEDIATE');try{const r=work();db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}}
  function clock(){const at=now();if(!Number.isSafeInteger(at)||at<0)fail(503,'PUBLISH_CLOCK','Horário indisponível.');return at;}
  function brand(o,b){if(!id(o)||!id(b))fail(400,'PUBLISH_INVALID_INPUT','Identificador inválido.');const v=content.read(o,{kind:'brand',id:b});if(v?.ownerId!==o||v.id!==b)fail(404,'PUBLISH_NOT_FOUND','Marca não disponível.');}
  function revision(o,b,r){brand(o,b);if(!id(r))fail(400,'PUBLISH_INVALID_INPUT','Revisão inválida.');const v=content.read(o,{kind:'revision',brandId:b,id:r}),item=content.read(o,{kind:'item',brandId:b,id:v.contentId}).item;if(v.ownerId!==o||v.brandId!==b||v.id!==r||item.currentRevisionId!==r)fail(409,'PUBLISH_REVISION_STALE','Use a revisão atual da peça.');return v;}
  function timing(i){
    if(typeof i.dueAtUtc!=='string'||!/(?:Z|\+00:00)$/.test(i.dueAtUtc)||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(i.localDateTime||'')||!/^[-+]\d\d:\d\d$/.test(i.offset||'')||typeof i.timeZone!=='string')fail(422,'PUBLISH_TIME_INVALID','Confirme instante, fuso e offset do horário.');
    const due=Date.parse(i.dueAtUtc),hours=Number(i.offset.slice(1,3)),mins=Number(i.offset.slice(4)),offset=(hours*60+mins)*(i.offset[0]==='-'?-1:1);
    let local;try{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:i.timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(due));const p=Object.fromEntries(parts.map(p=>[p.type,p.value]));local=`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`;}catch{fail(422,'PUBLISH_TIME_INVALID','Fuso ou instante inválido.');}
    if(!Number.isFinite(due)||hours>14||mins>59||(hours===14&&mins!==0)||local!==i.localDateTime||new Date(due+offset*60_000).toISOString().slice(0,19)!==local)fail(422,'PUBLISH_TIME_INVALID','O horário não existe neste fuso ou o offset não corresponde.');
    return {dueAtUtc:new Date(due).toISOString(),localDateTime:local,timeZone:i.timeZone,offset:i.offset};
  }
  function load(o,b,s){const row=db.prepare('SELECT sealed FROM content_publish_schedules WHERE owner=? AND brand=? AND id=?').get(o,b,s);if(!row)fail(404,'PUBLISH_NOT_FOUND','Agenda não disponível nesta marca.');return open(row.sealed,aad(o,b,'schedule',s));}
  function save(s){db.prepare('INSERT INTO content_publish_schedules VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(owner,brand,id) DO UPDATE SET revision=excluded.revision,state=excluded.state,due=excluded.due,next_check=excluded.next_check,lease_until=excluded.lease_until,claim=excluded.claim,sealed=excluded.sealed').run(s.ownerId,s.brandId,s.id,s.revision,s.state,Date.parse(s.dueAtUtc),s.nextCheckAt??Number.MAX_SAFE_INTEGER,s.leaseUntil||0,s.claimToken||0,seal(s,aad(s.ownerId,s.brandId,'schedule',s.id)));}
  function history(s){db.prepare('INSERT INTO content_publish_history VALUES(?,?,?,?,?)').run(s.ownerId,s.brandId,s.id,s.scheduleRevision,seal(s,aad(s.ownerId,s.brandId,'history',`${s.id}:${s.scheduleRevision}`)));}
  function replay(o,i,op){if(!id(i.requestId))fail(400,'PUBLISH_INVALID_INPUT','Pedido sem identificador.');const {requestId,...payload}=i,fingerprint=digest(payload),row=db.prepare('SELECT * FROM content_publish_requests WHERE owner=? AND brand=? AND operation=? AND id=?').get(o,i.brandId,op,i.requestId);if(row&&row.fingerprint!==fingerprint)fail(409,'PUBLISH_REQUEST_CONFLICT','Este pedido já foi usado com outros dados.');return {fingerprint,result:row?open(row.sealed,aad(o,i.brandId,op,i.requestId)):null};}
  function record(o,i,op,h,result){db.prepare('INSERT INTO content_publish_requests VALUES(?,?,?,?,?,?)').run(o,i.brandId,op,i.requestId,h,seal(result,aad(o,i.brandId,op,i.requestId)));}
  function expected(s,i){if(!Number.isSafeInteger(i.expectedRevision)||i.expectedRevision!==s.revision)fail(409,'PUBLISH_REVISION_CONFLICT','A agenda mudou. Atualize antes de continuar.');}
  function publicSchedule(s){const v=structuredClone(s);delete v.claimToken;delete v.leaseUntil;return v;}
  async function valid(s){
    if(typeof assertMember!=='function')fail(503,'PUBLISH_MEMBERSHIP_REQUIRED','Verificação de acesso não configurada.');
    await assertMember(s.ownerId);revision(s.ownerId,s.brandId,s.revisionId);
    const a=await review.resolveApproval(s.ownerId,{brandId:s.brandId,approvalId:s.approvalId,revisionId:s.revisionId,profileId:s.profileId,manifestHash:s.manifestHash});
    if(s.destination&&digest(a.destination)!==digest(s.destination))fail(409,'PUBLISH_DESTINATION_CHANGED','O destino da autorização mudou.');
    return a;
  }
  async function authorize(o,i,reschedule=false){
    fields(i,AUTH);brand(o,i.brandId);const op=reschedule?'reschedule':'authorize',prior=replay(o,i,op);if(prior.result)return prior.result;
    if(i.confirmation!==(reschedule?'REAGENDAR PUBLICACAO':'AUTORIZAR PUBLICACAO')||!['now','scheduled'].includes(i.mode)||!Number.isSafeInteger(i.maxLatenessSeconds)||i.maxLatenessSeconds<0||i.maxLatenessSeconds>86400)fail(400,'PUBLISH_INVALID_INPUT','Confirme versão, destino, modo e tolerância da publicação.');
    const r=revision(o,i.brandId,i.revisionId),time=timing(i),a=await valid({ownerId:o,...i});
    if(r.manifestHash!==i.manifestHash)fail(409,'PUBLISH_MANIFEST_CHANGED','A versão exibida mudou.');
    if(Date.parse(time.dueAtUtc)+i.maxLatenessSeconds*1000<clock()||(i.mode==='now'&&Math.abs(Date.parse(time.dueAtUtc)-clock())>60_000))fail(422,'PUBLISH_TIME_INVALID','Confirme um horário válido para este modo.');
    return tx(()=>{
      const again=replay(o,i,op);if(again.result)return again.result;revision(o,i.brandId,i.revisionId);
      const old=i.scheduleId?load(o,i.brandId,i.scheduleId):null;
      if(reschedule&&!old)fail(400,'PUBLISH_INVALID_INPUT','Informe a agenda a reagendar.');
      if(old){expected(old,i);const a=old.attempt,hasEffect=a&&(a.effectPending||a.publishStartedAt||a.containerId||a.mediaId||a.children?.length);if(hasEffect||(!reschedule&&old.state!=='planned')||['published','uncertain','sending','verifying'].includes(old.state))fail(409,'PUBLISH_ATTEMPT_EXISTS','Esta tentativa exige reconciliação; não pode ser reenviada.');}
      else if(i.expectedRevision!==undefined&&i.expectedRevision!==0)fail(409,'PUBLISH_REVISION_CONFLICT','Autorização nova exige revisão zero.');
      const destination=db.prepare('SELECT schedule_id FROM content_publish_destinations WHERE owner=? AND brand=? AND revision_id=? AND external_id=?').get(o,i.brandId,r.id,a.externalProfileId);
      if(destination&&destination.schedule_id!==old?.id)fail(409,'PUBLISH_DUPLICATE_INTENT','Já existe uma intenção para esta revisão e perfil.');
      const s={id:old?.id||randomUUID(),ownerId:o,brandId:i.brandId,contentId:r.contentId,revisionId:r.id,format:r.format,caption:r.caption,orderedParts:r.orderedParts,...time,mode:i.mode,maxLatenessSeconds:i.maxLatenessSeconds,state:'queued',approvalId:a.id,manifestHash:i.manifestHash,profileId:a.profileId,externalProfileId:a.externalProfileId,destination:a.destination,assets:a.assets,authorizedBy:o,authorizedAt:clock(),revision:(old?.revision||0)+1,scheduleRevision:(old?.scheduleRevision||0)+1,createdAt:old?.createdAt||clock(),updatedAt:clock(),nextCheckAt:Date.parse(time.dueAtUtc),claimToken:(old?.claimToken||0)+1,leaseUntil:0,attempt:null,receipt:null};
      save(s);history(s);db.prepare('INSERT OR IGNORE INTO content_publish_destinations VALUES(?,?,?,?,?)').run(o,i.brandId,r.id,a.externalProfileId,s.id);
      const result=publicSchedule(s);record(o,i,op,again.fingerprint,result);return result;
    });
  }
  function persist(s){s.updatedAt=clock();save(s);if(s.attempt)db.prepare('INSERT INTO content_publish_attempts VALUES(?,?,?,?,?) ON CONFLICT(owner,brand,id) DO UPDATE SET sealed=excluded.sealed').run(s.ownerId,s.brandId,s.attempt.id,s.id,seal(s.attempt,aad(s.ownerId,s.brandId,'attempt',s.attempt.id)));}
  function stop(o,i,state){fields(i,COMMAND);brand(o,i.brandId);return tx(()=>{const prior=replay(o,i,state);if(prior.result)return prior.result;const s=load(o,i.brandId,i.scheduleId);expected(s,i);if(s.state==='published')fail(409,'PUBLISH_ALREADY_PUBLISHED','A publicação confirmada não pode ser cancelada pela agenda.');s.revision++;s.claimToken++;s.leaseUntil=0;s.nextCheckAt=null;
    if(s.attempt?.publishStartedAt||s.state==='uncertain'){s.state='uncertain';s.nextCheckAt=clock()+pollMs;s.stopRequested=state;s.errorCode='PUBLISH_CANCEL_AFTER_SEND';}else{s.state=state;}
    persist(s);const result=publicSchedule(s);record(o,i,state,prior.fingerprint,result);return result;});}
  const scope=s=>({ownerId:s.ownerId,brandId:s.brandId,profileId:s.profileId});
  function retryDelay(a,error){const jitter=parseInt(digest([a.id,a.retryCount]).slice(0,4),16)%501;return Math.max(1000*2**a.retryCount+jitter,Number.isSafeInteger(error.retryAfterMs)?Math.min(error.retryAfterMs,86400_000):0);}
  function change(s,work){return tx(()=>{const current=load(s.ownerId,s.brandId,s.id);if(current.claimToken!==s.claimToken||current.revision!==s.revision||current.leaseUntil<=clock())return null;work(current);current.revision++;current.leaseUntil=clock()+leaseMs;persist(current);return current;});}
  function claim(o,b,id){return tx(()=>{const s=load(o,b,id),at=clock();if(TERMINAL.includes(s.state)||s.nextCheckAt===null||s.nextCheckAt>at||s.leaseUntil>at)return null;
    if(!s.attempt&&Date.parse(s.dueAtUtc)+s.maxLatenessSeconds*1000<at){s.state='blocked';s.errorCode='PUBLISH_TOO_LATE';s.nextCheckAt=null;s.revision++;persist(s);return null;}
    s.claimToken++;s.leaseUntil=at+leaseMs;s.revision++;
    if(s.state==='sending'||s.attempt?.effectPending){s.state='uncertain';s.errorCode='PUBLISH_EFFECT_UNCERTAIN';}
    if(!s.attempt){const attemptId=randomUUID();s.attempt={id:attemptId,...s.destination,scheduleId:s.id,scheduleRevision:s.scheduleRevision,contentRevisionId:s.revisionId,manifestHash:s.manifestHash,format:s.format,caption:s.caption,assets:s.assets,idempotencyKey:digest([o,b,s.id,s.scheduleRevision]),phase:'preparing',phaseRevision:1,children:[],containerId:null,mediaId:null,effectPending:null,publishStartedAt:null,retryCount:0,pollCount:0};s.state='preparing';}
    persist(s);return s;});}
  function receiptValid(s,r){
    if(!r||!['ownerId','brandId','profileId','externalProfileId'].every(k=>r[k]===s[k])||r.attemptId!==s.attempt.id||r.contentRevisionId!==s.revisionId||!remote(r.mediaId)||r.mediaId!==s.attempt.mediaId)return false;
    let url;try{url=new URL(r.permalink);}catch{return false;}
    const p=Date.parse(r.publishedAt),v=Date.parse(r.verifiedAt),e=r.evidence;
    return url.protocol==='https:'&&['www.instagram.com','instagram.com'].includes(url.hostname)&&!url.username&&!url.password&&!url.port&&!url.search&&!url.hash&&/^\/(p|reel|tv)\/[A-Za-z0-9_-]+\/$/.test(url.pathname)&&Number.isFinite(p)&&Number.isFinite(v)&&p<=v&&v<=clock()&&e?.ownerVerified===true&&e.method==='GET'&&e.provider===s.destination.provider&&e.apiVersion===s.destination.apiVersion&&e.capabilitiesId===s.destination.capabilitiesId;
  }
  function poll(s,state,reason){return change(s,x=>{x.state=state;x.errorCode=reason||null;x.attempt.pollCount++;x.nextCheckAt=x.attempt.pollCount>=5?null:clock()+pollMs;x.attempt.phase=state;x.attempt.phaseRevision++;});}
  async function run(s){
    for(let stepCount=0;s&&stepCount<110;stepCount++){
      const a=s.attempt;
      try{
        if(['uncertain','verifying'].includes(s.state)){
          await assertMember?.(s.ownerId);brand(s.ownerId,s.brandId);
          const result=await adapter.reconcile(scope(s),a.id);
          if(result?.state==='published'&&receiptValid(s,result.receipt))s=change(s,x=>{x.state='published';x.receipt={id:randomUUID(),...result.receipt};x.nextCheckAt=null;x.attempt.phase='published';x.attempt.phaseRevision++;x.attempt.effectPending=null;});
          else s=poll(s,s.state,result?.state==='published'?'PUBLISH_RECEIPT_INVALID':'PUBLISH_VERIFICATION_PENDING');
          break;
        }
        if(s.state==='processing'){
          const child=a.processingChild;
          const result=await adapter.inspect(scope(s),a.id,Number.isSafeInteger(child)?{kind:'child',index:child}:undefined);
          if(result?.state==='ready_to_publish')s=change(s,x=>{x.state=Number.isSafeInteger(child)?'preparing':'ready_to_publish';x.attempt.processingChild=null;x.attempt.phase=x.state;x.attempt.phaseRevision++;x.attempt.pollCount=0;});
          else{if(['failed','expired'].includes(result?.state))s=change(s,x=>{x.state='failed';x.errorCode='PUBLISH_CONTAINER_UNAVAILABLE';x.nextCheckAt=null;});else s=poll(s,'processing','PUBLISH_PROCESSING_PENDING');break;}
          continue;
        }
        // Recheck the immutable editorial approval and membership immediately
        // before the durable effect marker. The CAS makes pause/cancel win.
        await valid(s);
        if(!['prepare','inspect','publish','reconcile'].every(k=>typeof adapter?.[k]==='function'))fail(503,'PUBLISH_ADAPTER_REQUIRED','O provedor de publicação não está configurado.');
        let step;
        if(s.state==='preparing'){
          step=s.format==='image'?{kind:'image',index:0}:a.children.length<s.assets.length?{kind:'child',index:a.children.length}:{kind:'carousel',children:[...a.children]};
          s=change(s,x=>{x.attempt.effectPending={operation:'prepare',step,startedAt:clock()};x.attempt.phaseRevision++;});
          if(!s)break;
          const result=await adapter.prepare(scope(s),a.id,step);
          if(!remote(result?.containerId))fail(502,'PUBLISH_RESPONSE_INCOMPLETE','A criação pode ter ocorrido sem identificador verificável.');
          s=change(s,x=>{x.attempt.effectPending=null;x.attempt.phaseRevision++;x.attempt.retryCount=0;if(step.kind==='child'){x.attempt.children.push(result.containerId);x.attempt.processingChild=step.index;}else{x.attempt.containerId=result.containerId;}x.state='processing';x.attempt.phase='processing';});
          continue;
        }
        if(s.state==='ready_to_publish'){
          s=change(s,x=>{x.state='sending';x.attempt.phase='sending';x.attempt.phaseRevision++;x.attempt.publishStartedAt=clock();x.attempt.effectPending={operation:'publish',startedAt:clock()};});
          if(!s)break;
          const result=await adapter.publish(scope(s),a.id);
          if(!remote(result?.mediaId))fail(502,'PUBLISH_RESPONSE_INCOMPLETE','O envio pode ter ocorrido sem identificador verificável.');
          s=change(s,x=>{x.attempt.mediaId=result.mediaId;x.attempt.effectPending=null;x.state='verifying';x.attempt.phase='verifying';x.attempt.phaseRevision++;x.attempt.pollCount=0;});
          continue;
        }
        break;
      }catch(error){
        const effects=s.attempt?.effectPending,code=/^[A-Z][A-Z0-9_]{2,80}$/.test(error?.code||'')?error.code:'PUBLISH_PROVIDER_UNAVAILABLE';
        if(!effects&&['uncertain','verifying','processing'].includes(s.state)){s=poll(s,s.state,code);break;}
        s=change(s,x=>{
          x.errorCode=code;
          if(effects&&error?.noEffect!==true){x.state='uncertain';x.nextCheckAt=clock()+pollMs;}
          else if(effects&&error?.retryable===true&&x.attempt.retryCount<2){x.attempt.retryCount++;x.attempt.effectPending=null;if(effects.operation==='publish'){x.attempt.publishStartedAt=null;x.state='ready_to_publish';}x.nextCheckAt=clock()+retryDelay(x.attempt,error);}
          else{x.state='blocked';x.nextCheckAt=null;x.attempt.effectPending=null;}
          x.attempt.phase=x.state;x.attempt.phaseRevision++;
        });break;
      }
    }
    // Release only our own claim. A stale worker never writes its old snapshot.
    if(s)tx(()=>{const c=load(s.ownerId,s.brandId,s.id);if(c.claimToken===s.claimToken&&c.revision===s.revision){c.leaseUntil=0;persist(c);}});
    return s?publicSchedule(s):null;
  }
  let closed=false;
  return {
    async plan(o,i){fields(i,PLAN);const r=revision(o,i.brandId,i.revisionId),time=timing(i);return tx(()=>{const prior=replay(o,i,'plan');if(prior.result)return prior.result;const old=i.scheduleId?load(o,i.brandId,i.scheduleId):null;if(old){expected(old,i);if(old.state!=='planned')fail(409,'PUBLISH_NOT_PLAN','Uma autorização não pode virar planejamento silenciosamente.');}else if(i.expectedRevision!==undefined&&i.expectedRevision!==0)fail(409,'PUBLISH_REVISION_CONFLICT','Plano novo exige revisão zero.');const s={id:old?.id||randomUUID(),ownerId:o,brandId:i.brandId,contentId:r.contentId,revisionId:r.id,...time,mode:'planned',state:'planned',approvalId:null,revision:(old?.revision||0)+1,scheduleRevision:(old?.scheduleRevision||0)+1,createdAt:old?.createdAt||clock(),updatedAt:clock(),nextCheckAt:null,claimToken:0,leaseUntil:0,attempt:null,receipt:null};save(s);history(s);const result=publicSchedule(s);record(o,i,'plan',prior.fingerprint,result);return result;});},
    async read(o,i){fields(i,['brandId','scheduleId']);brand(o,i.brandId);if(!id(i.scheduleId))fail(400,'PUBLISH_INVALID_INPUT','Agenda inválida.');return publicSchedule(load(o,i.brandId,i.scheduleId));},
    authorize:(o,i)=>authorize(o,i),reschedule:(o,i)=>authorize(o,i,true),
    pause:async(o,i)=>stop(o,i,'paused'),cancel:async(o,i)=>stop(o,i,'cancelled'),
    async list(o,i){fields(i,['brandId','profileId','state','from','to','limit']);brand(o,i.brandId);const limit=i.limit??100;if(!Number.isSafeInteger(limit)||limit<1||limit>100)fail(400,'PUBLISH_INVALID_INPUT','Limite inválido.');return db.prepare('SELECT id FROM content_publish_schedules WHERE owner=? AND brand=? ORDER BY due DESC,id').all(o,i.brandId).map(r=>load(o,i.brandId,r.id)).filter(s=>(!i.profileId||s.profileId===i.profileId)&&(!i.state||s.state===i.state)&&(!i.from||s.dueAtUtc>=i.from)&&(!i.to||s.dueAtUtc<=i.to)).slice(0,limit).map(publicSchedule);},
    async resolveAttempt(scope,attemptId){brand(scope?.ownerId,scope?.brandId);const row=db.prepare('SELECT sealed FROM content_publish_attempts WHERE owner=? AND brand=? AND id=?').get(scope.ownerId,scope.brandId,attemptId);if(!row)fail(404,'PUBLISH_NOT_FOUND','Tentativa indisponível.');const a=open(row.sealed,aad(scope.ownerId,scope.brandId,'attempt',attemptId));if(a.profileId!==scope.profileId)fail(404,'PUBLISH_NOT_FOUND','Tentativa indisponível.');const s=load(scope.ownerId,scope.brandId,a.scheduleId),current=s.attempt?.id===a.id&&s.scheduleRevision===a.scheduleRevision;return {...a,executionActive:current&&s.leaseUntil>clock()&&['preparing','sending'].includes(s.state),deliveryState:current?s.state:'superseded',stopRequested:s.stopRequested||null};},
    async tick(){const rows=db.prepare("SELECT owner,brand,id FROM content_publish_schedules WHERE state NOT IN ('planned','paused','cancelled','failed','blocked','published') AND next_check<=? AND lease_until<=? ORDER BY due,id LIMIT 20").all(clock(),clock()),results=[];for(const row of rows){const s=claim(row.owner,row.brand,row.id);if(s){const result=await run(s);if(result)results.push(result);}}return results;},
    async reconcile(o,i){fields(i,['brandId','scheduleId','requestId']);brand(o,i.brandId);return tx(()=>{const prior=replay(o,i,'reconcile');if(prior.result)return prior.result;const s=load(o,i.brandId,i.scheduleId);if(!['uncertain','verifying'].includes(s.state))fail(409,'PUBLISH_RECONCILE_STATE','Esta agenda não tem confirmação pendente.');if(s.leaseUntil>clock())fail(409,'PUBLISH_WORKER_ACTIVE','Aguarde a consulta em andamento.');s.nextCheckAt=clock();s.attempt.pollCount=0;s.revision++;persist(s);const result=publicSchedule(s);record(o,i,'reconcile',prior.fingerprint,result);return result;});},
    invalidateBrand:(o,b,reason)=>invalidate(o,b,null,reason),
    invalidateContent:(o,b,contentId,reason)=>{if(!id(contentId))fail(400,'PUBLISH_INVALID_INPUT','Peça inválida.');return invalidate(o,b,contentId,reason);},
    close(){if(!closed){closed=true;db.close();}}
  };
  function invalidate(o,b,contentId,reason='PUBLISH_AUTHORIZATION_CHANGED'){brand(o,b);return tx(()=>{const rows=db.prepare('SELECT id FROM content_publish_schedules WHERE owner=? AND brand=?').all(o,b),results=[];for(const row of rows){const s=load(o,b,row.id);if(['published','cancelled','planned'].includes(s.state)||(contentId&&s.contentId!==contentId))continue;s.claimToken++;s.revision++;s.leaseUntil=0;s.errorCode=/^[A-Z][A-Z0-9_]{2,80}$/.test(reason)?reason:'PUBLISH_AUTHORIZATION_CHANGED';s.state=s.attempt?.publishStartedAt?'uncertain':'blocked';s.nextCheckAt=null;persist(s);results.push(publicSchedule(s));}return results;});}
}

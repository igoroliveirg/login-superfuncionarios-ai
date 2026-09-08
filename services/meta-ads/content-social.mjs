import {DatabaseSync} from 'node:sqlite';
import {createCipheriv,createDecipheriv,createHash,randomBytes} from 'node:crypto';
import {chmodSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';

const ID=/^[A-Za-z0-9_-]{1,128}$/;
const PROVIDERS=['instagram_login','facebook_login'];
export class ContentSocialError extends Error{
  constructor(status,code,message){super(message);this.name='ContentSocialError';this.status=status;this.code=code;this.retryable=false;}
}
const fail=(status,code,message)=>{throw new ContentSocialError(status,code,message);};
const invalid=()=>fail(400,'SOCIAL_INVALID_INPUT','Pedido de conexão inválido.');
function fields(value,allowed){if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>!allowed.includes(k)))invalid();}
const identifier=value=>typeof value==='string'&&ID.test(value);
const hash=value=>createHash('sha256').update(value).digest('hex');
const fresh=(value,at)=>Number.isSafeInteger(value)&&value>at;
const uid=()=>`soc_${randomBytes(24).toString('base64url')}`;
const protocolBlocked=()=>fail(503,'SOCIAL_PROTOCOL_UNVERIFIED','O protocolo de conexão Instagram ainda não foi verificado neste ambiente.');
const invalidFlow=()=>fail(409,'SOCIAL_FLOW_INVALID','A conexão expirou ou não corresponde a este navegador.');

// Server-only dependency boundary. No built-in OAuth protocol and no default fetch.
export function createContentSocial({filename=':memory:',key,resolveBrand,resolveAttempt,providers={},transport,allowPublishing=false,onInvalidate,now=Date.now}={}){
  if(!/^[a-f\d]{64}$/i.test(key||'')||typeof resolveBrand!=='function'||typeof transport!=='function'||typeof now!=='function')
    fail(503,'SOCIAL_CONFIGURATION','Configure armazenamento, autorização e transporte da conexão social.');
  if(filename!==':memory:')mkdirSync(dirname(filename),{recursive:true,mode:0o700});
  const db=new DatabaseSync(filename);
  if(filename!==':memory:')chmodSync(filename,0o600);
  db.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA secure_delete=ON;');
  db.exec(`CREATE TABLE IF NOT EXISTS content_social_epochs(owner TEXT NOT NULL,brand TEXT NOT NULL,provider TEXT NOT NULL,epoch INTEGER NOT NULL,PRIMARY KEY(owner,brand,provider));
    CREATE TABLE IF NOT EXISTS content_social_flows(state_hash TEXT PRIMARY KEY,owner TEXT NOT NULL,brand TEXT NOT NULL,provider TEXT NOT NULL,nonce_hash TEXT NOT NULL,epoch INTEGER NOT NULL,expires INTEGER NOT NULL,consumed INTEGER NOT NULL DEFAULT 0,request_id TEXT NOT NULL,payload_hash TEXT NOT NULL,sealed TEXT NOT NULL,UNIQUE(owner,brand,request_id));
    CREATE TABLE IF NOT EXISTS content_social_connections(owner TEXT NOT NULL,brand TEXT NOT NULL,provider TEXT NOT NULL,id TEXT NOT NULL,revision INTEGER NOT NULL,sealed TEXT NOT NULL,PRIMARY KEY(owner,brand,provider),UNIQUE(owner,brand,id));
    CREATE TABLE IF NOT EXISTS content_social_requests(owner TEXT NOT NULL,brand TEXT NOT NULL,operation TEXT NOT NULL,request_id TEXT NOT NULL,payload_hash TEXT NOT NULL,sealed TEXT NOT NULL,PRIMARY KEY(owner,brand,operation,request_id));`);
  const bytes=Buffer.from(key,'hex');
  const aad=(owner,brand,entity,id)=>`content-social:v1:${JSON.stringify([owner,brand,entity,id])}`;
  function seal(value,scope){const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',bytes,iv);cipher.setAAD(Buffer.from(scope));const data=Buffer.concat([cipher.update(JSON.stringify(value)),cipher.final()]);return Buffer.concat([iv,cipher.getAuthTag(),data]).toString('base64');}
  function open(value,scope){try{const raw=Buffer.from(value,'base64'),cipher=createDecipheriv('aes-256-gcm',bytes,raw.subarray(0,12));cipher.setAAD(Buffer.from(scope));cipher.setAuthTag(raw.subarray(12,28));return JSON.parse(Buffer.concat([cipher.update(raw.subarray(28)),cipher.final()]).toString());}catch{fail(503,'SOCIAL_STORAGE_UNAVAILABLE','Não foi possível verificar os dados da conexão.');}}
  function transaction(work){db.exec('BEGIN IMMEDIATE');try{const result=work();db.exec('COMMIT');return result;}catch(error){db.exec('ROLLBACK');throw error;}}
  let closed=false;
  const clock=()=>{const value=now();if(!Number.isSafeInteger(value)||value<0)fail(503,'SOCIAL_CLOCK','Não foi possível verificar o horário.');return value;};
  async function authorize(ownerId,brandId){
    if(!identifier(ownerId)||!identifier(brandId))invalid();
    let brand;try{brand=await resolveBrand(ownerId,brandId);}catch{fail(503,'SOCIAL_AUTH_UNAVAILABLE','Não foi possível verificar este espaço.');}
    if(brand?.ownerId!==ownerId||brand?.brandId!==brandId)fail(404,'SOCIAL_NOT_FOUND','Conexão não disponível neste espaço.');
    return {ownerId,brandId};
  }
  function configured(name){
    if(!PROVIDERS.includes(name))invalid();
    const p=Object.hasOwn(providers,name)?providers[name]:null,e=p?.evidence,at=clock();
    if(!p||!identifier(e?.id)||!/^v\d{1,3}\.0$/.test(e.apiVersion||'')||!Number.isSafeInteger(e.observedAt)||e.observedAt>at||!fresh(e.validUntil,at)||e.validUntil<=e.observedAt||!['authorizationUrl','exchange','inspect'].every(k=>typeof p[k]==='function'))protocolBlocked();
    return p;
  }
  function epoch(owner,brand,provider){return db.prepare('SELECT epoch FROM content_social_epochs WHERE owner=? AND brand=? AND provider=?').get(owner,brand,provider)?.epoch||0;}
  function advanceEpoch(owner,brand,provider){db.prepare('INSERT INTO content_social_epochs VALUES(?,?,?,1) ON CONFLICT(owner,brand,provider) DO UPDATE SET epoch=epoch+1').run(owner,brand,provider);return epoch(owner,brand,provider);}
  function connection(owner,brand,provider){const row=db.prepare('SELECT * FROM content_social_connections WHERE owner=? AND brand=? AND provider=?').get(owner,brand,provider);return row?open(row.sealed,aad(owner,brand,'connection',row.id)):null;}
  function findConnection(owner,brand,id){const row=db.prepare('SELECT * FROM content_social_connections WHERE owner=? AND brand=? AND id=?').get(owner,brand,id);if(!row)fail(404,'SOCIAL_NOT_FOUND','Conexão não disponível neste espaço.');return open(row.sealed,aad(owner,brand,'connection',id));}
  function command(input){fields(input,['brandId','connectionId','expectedRevision','requestId']);if(!identifier(input.connectionId)||!identifier(input.requestId)||!Number.isSafeInteger(input.expectedRevision)||input.expectedRevision<1)invalid();}
  function replay(owner,input,operation){
    const fingerprint=hash(JSON.stringify([input.connectionId,input.expectedRevision]));
    const row=db.prepare('SELECT * FROM content_social_requests WHERE owner=? AND brand=? AND operation=? AND request_id=?').get(owner,input.brandId,operation,input.requestId);
    if(row&&row.payload_hash!==fingerprint)fail(409,'SOCIAL_REQUEST_CONFLICT','Este pedido já foi usado com outros dados.');
    return {fingerprint,result:row?open(row.sealed,aad(owner,input.brandId,operation,input.requestId)):null};
  }
  function record(owner,input,operation,fingerprint,result){db.prepare('INSERT INTO content_social_requests VALUES(?,?,?,?,?,?)').run(owner,input.brandId,operation,input.requestId,fingerprint,seal(result,aad(owner,input.brandId,operation,input.requestId)));}
  function checkRevision(value,expected){if(value.revision!==expected)fail(409,'SOCIAL_REVISION_CONFLICT','A conexão mudou. Atualize antes de continuar.');}
  function validateAuth(auth){if(!auth||typeof auth.token!=='string'||!/^[A-Za-z0-9._~+\/=-]{1,8192}$/.test(auth.token)||!fresh(auth.expiresAt,clock()))fail(502,'SOCIAL_IDENTITY_INVALID','O provedor não comprovou uma credencial válida.');}
  function readTransport(provider,token){
    return async(input,options={})=>{
      const url=new URL(input),host=provider==='instagram_login'?'graph.instagram.com':'graph.facebook.com';
      const pathAllowed=/^\/(?:v\d{1,3}\.0\/)?(?:me|\d{1,30})(?:\/permissions)?$/.test(url.pathname)||(provider==='facebook_login'&&/^\/(?:v\d{1,3}\.0\/)?me\/accounts$/.test(url.pathname));
      if(url.protocol!=='https:'||url.hostname!==host||url.username||url.password||url.port||url.hash||!pathAllowed||(options.method||'GET')!=='GET'||options.body!=null||[...url.searchParams.keys()].some(k=>/token|secret|password/i.test(k)))
        fail(503,'SOCIAL_READ_ONLY','O provedor solicitou uma operação fora da leitura de identidade.');
      return transport(url,{method:'GET',headers:{Authorization:`Bearer ${token}`},redirect:'error',signal:AbortSignal.timeout(20_000)});
    };
  }
  function normalized(auth,observation,binding,protocol){
    const at=clock();
    if(!auth||typeof auth.token!=='string'||!/^[A-Za-z0-9._~+\/=-]{1,8192}$/.test(auth.token)||!fresh(auth.expiresAt,at)||!observation||!/^\d{1,30}$/.test(observation.externalProfileId||'')||!['BUSINESS','CREATOR'].includes(observation.accountType)||typeof observation.handle!=='string'||!/^[A-Za-z0-9._]{1,30}$/.test(observation.handle))
      fail(502,'SOCIAL_IDENTITY_INVALID','O provedor não comprovou uma identidade profissional válida.');
    const grants={},prefix=binding.provider==='instagram_login'?'instagram_business_':'instagram_';
    for(const name of [prefix+'basic',prefix+'content_publish',prefix+'manage_insights',...(binding.provider==='facebook_login'?['pages_read_engagement','pages_show_list']:[])]){
      const grant=observation.grants?.[name];
      if(grant?.status==='granted'&&fresh(grant.expiresAt,at))grants[name]={status:'granted',expiresAt:Math.min(grant.expiresAt,auth.expiresAt)};
    }
    const evidence=observation.capabilities;
    const valid=evidence&&evidence.apiVersion===protocol.apiVersion&&Number.isSafeInteger(evidence.observedAt)&&evidence.observedAt<=at&&fresh(evidence.validUntil,at)&&evidence.validUntil>evidence.observedAt;
    const capabilities={...binding,externalProfileId:observation.externalProfileId,id:uid(),apiVersion:protocol.apiVersion,observedAt:valid?evidence.observedAt:at,validUntil:valid?Math.min(evidence.validUntil,auth.expiresAt,protocol.validUntil):at,operations:{}};
    for(const operation of ['inspect','reconcile','insights']){
      const e=evidence?.operations?.[operation];
      const required=[prefix+'basic',...(binding.provider==='facebook_login'?['pages_read_engagement']:[]),...(operation==='inspect'?[prefix+'content_publish']:[]),...(operation==='insights'?[prefix+'manage_insights']:[])];
      capabilities.operations[operation]=valid&&(operation!=='insights'||protocol.insightsVerified===true)&&e?.status==='supported'&&identifier(e.evidenceId)&&required.every(n=>grants[n])?{status:'supported',evidenceId:e.evidenceId}:{status:'unknown',code:'SOCIAL_CAPABILITY_UNVERIFIED'};
    }
    const writes=allowPublishing===true&&protocol.publicationVerified===true&&valid;
    for(const operation of ['prepare','publish']){
      const e=evidence?.operations?.[operation],required=[prefix+'basic',prefix+'content_publish',...(binding.provider==='facebook_login'?['pages_read_engagement']:[])];
      capabilities.operations[operation]=writes&&e?.status==='supported'&&identifier(e.evidenceId)&&required.every(n=>grants[n])?{status:'supported',evidenceId:e.evidenceId}:{status:allowPublishing?'unknown':'unsupported',code:allowPublishing?'SOCIAL_CAPABILITY_UNVERIFIED':'INSTAGRAM_WRITES_DISABLED'};
    }
    if(writes){capabilities.formats={};for(const format of ['image','carousel']){
      const f=evidence.formats?.[format],c=f?.constraints,ints=['minParts','maxParts','minWidth','maxWidth','minHeight','maxHeight','maxBytes','maxCaptionLength'];
      if(f?.status==='supported'&&identifier(f.evidenceId)&&c&&ints.every(k=>Number.isSafeInteger(c[k])&&c[k]>=1)&&['minAspectRatio','maxAspectRatio'].every(k=>Number.isFinite(c[k])&&c[k]>0)&&Array.isArray(c.mimeTypes)&&c.mimeTypes.length&&c.mimeTypes.every(m=>m==='image/jpeg')&&c.minParts<=c.maxParts&&c.minWidth<=c.maxWidth&&c.minHeight<=c.maxHeight&&c.minAspectRatio<=c.maxAspectRatio)
        capabilities.formats[format]={status:'supported',evidenceId:f.evidenceId,constraints:Object.fromEntries([...ints,'minAspectRatio','maxAspectRatio','mimeTypes'].map(k=>[k,structuredClone(c[k])]))};
      else capabilities.formats[format]={status:'unknown',code:'SOCIAL_FORMAT_UNVERIFIED'};
    }}
    return {...binding,externalProfileId:observation.externalProfileId,handle:observation.handle,accountType:observation.accountType,status:'connected',token:auth.token,expiresAt:auth.expiresAt,grants,capabilities,revision:Number(binding.credentialRevision),updatedAt:at};
  }
  function publicConnection(value){
    const result=structuredClone(value);delete result.token;
    if(!allowPublishing)for(const op of ['prepare','publish'])result.capabilities.operations[op]={status:'unsupported',code:'INSTAGRAM_WRITES_DISABLED'};
    if(result.status==='connected'&&!fresh(result.expiresAt,clock()))result.status='expired';
    if(result.status!=='connected'||!fresh(result.capabilities.validUntil,clock()))for(const op of ['inspect','reconcile','insights',...(allowPublishing?['prepare','publish']:[])])result.capabilities.operations[op]={status:'unknown',code:result.status==='connected'?'SOCIAL_CAPABILITIES_STALE':'SOCIAL_DISCONNECTED'};
    const prefix=result.provider==='instagram_login'?'instagram_business_':'instagram_';
    for(const op of ['inspect','reconcile','insights',...(allowPublishing?['prepare','publish']:[])]){
      const required=[prefix+'basic',...(result.provider==='facebook_login'?['pages_read_engagement']:[]),...(!['reconcile','insights'].includes(op)?[prefix+'content_publish']:[]),...(op==='insights'?[prefix+'manage_insights']:[])];
      if(!required.every(name=>result.grants[name]?.status==='granted'&&fresh(result.grants[name].expiresAt,clock())))result.capabilities.operations[op]={status:'unknown',code:'SOCIAL_GRANTS_REQUIRED'};
    }
    return result;
  }
  return {
    async status(owner,input){
      fields(input,['brandId']);await authorize(owner,input.brandId);
      const connections=PROVIDERS.map(p=>connection(owner,input.brandId,p)).filter(Boolean).map(publicConnection);
      const oauthEnabled=PROVIDERS.filter(p=>{try{configured(p);return true;}catch{return false;}});
      return {connections,oauthEnabled};
    },
    async start(owner,input){
      fields(input,['brandId','provider','requestId','browserNonce']);await authorize(owner,input.brandId);
      if(!identifier(input.requestId)||typeof input.browserNonce!=='string'||!/^[A-Za-z0-9_-]{32,128}$/.test(input.browserNonce))invalid();
      const p=configured(input.provider),at=clock(),fingerprint=hash(JSON.stringify([input.provider,hash(input.browserNonce)]));
      return transaction(()=>{
        const old=db.prepare('SELECT * FROM content_social_flows WHERE owner=? AND brand=? AND request_id=?').get(owner,input.brandId,input.requestId);
        if(old){
          if(old.payload_hash!==fingerprint)fail(409,'SOCIAL_REQUEST_CONFLICT','Este pedido já foi usado com outros dados.');
          if(old.consumed||old.expires<=at||old.epoch!==epoch(owner,input.brandId,old.provider))invalidFlow();
          const stored=open(old.sealed,aad(owner,input.brandId,'flow',old.state_hash));
          if(stored.protocolId!==p.evidence.id)fail(409,'SOCIAL_PROTOCOL_CHANGED','A configuração da conexão mudou. Inicie um novo pedido.');
          return stored.response;
        }
        const state=uid(),stateHash=hash(state),next=advanceEpoch(owner,input.brandId,input.provider);
        let url;try{url=new URL(p.authorizationUrl({state}));}catch{protocolBlocked();}
        const hosts=input.provider==='instagram_login'?['www.instagram.com','api.instagram.com']:['www.facebook.com'];
        if(url.protocol!=='https:'||!hosts.includes(url.hostname)||url.username||url.password||url.port||url.hash||url.searchParams.get('state')!==state||[...url.searchParams.keys()].some(k=>/token|secret|password/i.test(k)))protocolBlocked();
        const result={url:url.href,expiresAt:at+600_000};
        db.prepare('INSERT INTO content_social_flows(state_hash,owner,brand,provider,nonce_hash,epoch,expires,request_id,payload_hash,sealed) VALUES(?,?,?,?,?,?,?,?,?,?)').run(stateHash,owner,input.brandId,input.provider,hash(input.browserNonce),next,result.expiresAt,input.requestId,fingerprint,seal({response:result,protocolId:p.evidence.id},aad(owner,input.brandId,'flow',stateHash)));
        return result;
      });
    },
    async complete(input){
      fields(input,['state','browserNonce','code']);
      if(!identifier(input.state)||typeof input.browserNonce!=='string'||!/^[A-Za-z0-9_-]{32,128}$/.test(input.browserNonce)||typeof input.code!=='string'||!input.code.length||input.code.length>8192)invalidFlow();
      const stateHash=hash(input.state),row=db.prepare('SELECT * FROM content_social_flows WHERE state_hash=?').get(stateHash);
      if(!row||row.nonce_hash!==hash(input.browserNonce)||row.consumed||row.expires<=clock()||row.epoch!==epoch(row.owner,row.brand,row.provider))invalidFlow();
      await authorize(row.owner,row.brand);
      const p=configured(row.provider),protocol=structuredClone(p.evidence);
      if(open(row.sealed,aad(row.owner,row.brand,'flow',stateHash)).protocolId!==protocol.id)fail(409,'SOCIAL_PROTOCOL_CHANGED','A configuração da conexão mudou. Inicie um novo pedido.');
      const claimed=db.prepare('UPDATE content_social_flows SET consumed=1 WHERE state_hash=? AND nonce_hash=? AND consumed=0 AND expires>? AND epoch=(SELECT epoch FROM content_social_epochs WHERE owner=? AND brand=? AND provider=?) AND epoch=?').run(stateHash,hash(input.browserNonce),clock(),row.owner,row.brand,row.provider,row.epoch);
      if(claimed.changes!==1)invalidFlow();
      let auth,observation;
      try{auth=await p.exchange({code:input.code,transport,now:clock});}catch(error){console.warn('Content social provider verification failed',{stage:'exchange',provider:row.provider,code:error?.code||'unknown'});fail(502,'SOCIAL_PROVIDER_UNAVAILABLE','O provedor não concluiu a verificação. Inicie uma nova conexão.');}
      validateAuth(auth);
      try{observation=await p.inspect({token:auth.token,expiresAt:auth.expiresAt,transport:readTransport(row.provider,auth.token),now:clock});}catch(error){console.warn('Content social provider verification failed',{stage:'inspect',provider:row.provider,code:error?.code||'unknown'});fail(502,'SOCIAL_PROVIDER_UNAVAILABLE','O provedor não concluiu a verificação. Inicie uma nova conexão.');}
      await authorize(row.owner,row.brand);
      if(configured(row.provider).evidence.id!==protocol.id)protocolBlocked();
      return transaction(()=>{
        if(row.epoch!==epoch(row.owner,row.brand,row.provider)||row.expires<=clock())fail(409,'SOCIAL_CONTEXT_CHANGED','A conexão mudou ou expirou durante a verificação.');
        const old=connection(row.owner,row.brand,row.provider),revision=(old?.revision||0)+1;
        const binding={ownerId:row.owner,brandId:row.brand,provider:row.provider,connectionId:old?.connectionId||uid(),profileId:old?.profileId||uid(),credentialRevision:String(revision)};
        const value=normalized(auth,observation,binding,protocol);
        if(old&&value.externalProfileId!==old.externalProfileId)fail(409,'SOCIAL_IDENTITY_CHANGED','O perfil retornado é diferente do vínculo existente.');
        if(old&&onInvalidate?.(row.owner,{brandId:row.brand,connectionId:old.connectionId,profileId:old.profileId})?.then)fail(503,'SOCIAL_INVALIDATION_ASYNC','A invalidação deve concluir na transação local.');
        db.prepare('INSERT INTO content_social_connections VALUES(?,?,?,?,?,?) ON CONFLICT(owner,brand,provider) DO UPDATE SET revision=excluded.revision,sealed=excluded.sealed').run(row.owner,row.brand,row.provider,value.connectionId,revision,seal(value,aad(row.owner,row.brand,'connection',value.connectionId)));
        return publicConnection(value);
      });
    },
    // Evidence refresh only. Token renewal is deliberately outside this module.
    async refresh(owner,input){
      command(input);await authorize(owner,input.brandId);
      const previous=replay(owner,input,'refresh');if(previous.result)return previous.result;
      const old=findConnection(owner,input.brandId,input.connectionId);checkRevision(old,input.expectedRevision);
      if(old.status!=='connected'||!old.token||!fresh(old.expiresAt,clock()))fail(409,'SOCIAL_DISCONNECTED','O vínculo social não está ativo.');
      const startEpoch=epoch(owner,input.brandId,old.provider),p=configured(old.provider),protocol=structuredClone(p.evidence);
      let observation;try{observation=await p.inspect({token:old.token,expiresAt:old.expiresAt,transport:readTransport(old.provider,old.token),now:clock});}catch{fail(502,'SOCIAL_PROVIDER_UNAVAILABLE','O provedor não concluiu a verificação das capacidades.');}
      await authorize(owner,input.brandId);
      if(configured(old.provider).evidence.id!==protocol.id)protocolBlocked();
      return transaction(()=>{
        const prior=replay(owner,input,'refresh');if(prior.result)return prior.result;
        const current=findConnection(owner,input.brandId,input.connectionId);
        if(current.revision!==old.revision||epoch(owner,input.brandId,old.provider)!==startEpoch||current.status!=='connected')fail(409,'SOCIAL_CONTEXT_CHANGED','A conexão mudou durante a verificação.');
        const binding=Object.fromEntries(['ownerId','brandId','provider','connectionId','profileId','credentialRevision'].map(k=>[k,old[k]]));
        const value=normalized({token:old.token,expiresAt:old.expiresAt},observation,binding,protocol);value.revision=old.revision+1;
        if(value.externalProfileId!==old.externalProfileId)fail(409,'SOCIAL_IDENTITY_CHANGED','O perfil retornado é diferente do vínculo existente.');
        if(onInvalidate?.(owner,{brandId:input.brandId,connectionId:value.connectionId,profileId:value.profileId})?.then)fail(503,'SOCIAL_INVALIDATION_ASYNC','A invalidação deve concluir na transação local.');
        db.prepare('UPDATE content_social_connections SET revision=?,sealed=? WHERE owner=? AND brand=? AND id=?').run(value.revision,seal(value,aad(owner,input.brandId,'connection',value.connectionId)),owner,input.brandId,value.connectionId);
        const result=publicConnection(value);record(owner,input,'refresh',prior.fingerprint,result);return result;
      });
    },
    async disconnect(owner,input){
      command(input);await authorize(owner,input.brandId);
      return transaction(()=>{
        const prior=replay(owner,input,'disconnect');if(prior.result)return prior.result;
        const value=findConnection(owner,input.brandId,input.connectionId);checkRevision(value,input.expectedRevision);
        if(value.status==='connected'&&onInvalidate?.(owner,{brandId:input.brandId,connectionId:value.connectionId,profileId:value.profileId})?.then)fail(503,'SOCIAL_INVALIDATION_ASYNC','A invalidação deve concluir na transação local.');
        advanceEpoch(owner,input.brandId,value.provider);
        db.prepare('UPDATE content_social_flows SET consumed=1 WHERE owner=? AND brand=? AND provider=?').run(owner,input.brandId,value.provider);
        delete value.token;value.status='disconnected';value.expiresAt=0;value.grants={};value.revision++;value.credentialRevision=String(value.revision);value.updatedAt=clock();
        value.capabilities.validUntil=clock();value.capabilities.credentialRevision=value.credentialRevision;
        for(const op of ['inspect','reconcile','insights',...(allowPublishing?['prepare','publish']:[])])value.capabilities.operations[op]={status:'unknown',code:'SOCIAL_DISCONNECTED'};
        db.prepare('UPDATE content_social_connections SET revision=?,sealed=? WHERE owner=? AND brand=? AND id=?').run(value.revision,seal(value,aad(owner,input.brandId,'connection',value.connectionId)),owner,input.brandId,value.connectionId);
        const result=publicConnection(value);record(owner,input,'disconnect',prior.fingerprint,result);return result;
      });
    },
    async resolvePublishingContext(scope,attemptId){
      fields(scope,['ownerId','brandId','profileId']);await authorize(scope.ownerId,scope.brandId);
      if(!identifier(scope.profileId)||(attemptId!==undefined&&!identifier(attemptId)))invalid();
      const value=PROVIDERS.map(p=>connection(scope.ownerId,scope.brandId,p)).find(v=>v?.profileId===scope.profileId);
      if(!value)fail(404,'SOCIAL_NOT_FOUND','Conexão não disponível neste espaço.');
      if(value.status!=='connected'||!value.token||!fresh(value.expiresAt,clock()))fail(409,'SOCIAL_DISCONNECTED','O vínculo social não está ativo.');
      if(attemptId!==undefined){
        if(typeof resolveAttempt!=='function')fail(503,'SOCIAL_ATTEMPT_UNAVAILABLE','A persistência das tentativas não está integrada.');
        let attempt;try{attempt=await resolveAttempt(structuredClone(scope),attemptId);}catch{fail(503,'SOCIAL_ATTEMPT_UNAVAILABLE','Não foi possível verificar a tentativa.');}
        const keys=['ownerId','brandId','profileId','externalProfileId','connectionId','credentialRevision','provider'];
        if(!attempt||attempt.id!==attemptId||!identifier(attempt.contentRevisionId)||!keys.every(k=>attempt[k]===value[k])||['containerId','mediaId'].some(k=>attempt[k]!=null&&!/^\d{1,30}$/.test(attempt[k])))
          fail(409,'SOCIAL_ATTEMPT_MISMATCH','A tentativa não pertence a este vínculo e revisão.');
        await authorize(scope.ownerId,scope.brandId);
        const current=connection(scope.ownerId,scope.brandId,value.provider);
        if(!current||current.revision!==value.revision||current.credentialRevision!==value.credentialRevision||current.status!=='connected')fail(409,'SOCIAL_CONTEXT_CHANGED','A conexão mudou durante a consulta.');
        value.attempt=Object.fromEntries([...keys,'id','contentRevisionId','containerId','mediaId','scheduleId','scheduleRevision','manifestHash','format','caption','assets','children','effectPending','publishStartedAt','phase','phaseRevision','executionActive','deliveryState','stopRequested'].filter(k=>attempt[k]!==undefined).map(k=>[k,attempt[k]]));
      }
      return {...publicConnection(value),token:value.token};
    },
    close(){if(!closed){closed=true;db.close();}}
  };
}

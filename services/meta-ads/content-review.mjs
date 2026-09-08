// Local technical/readiness review only: declared rights are not a legal or
// factual certification. Approval is neither a schedule nor a publishing lease.
//
// Public contract (all owner arguments must come from authenticated server code):
// validate(owner,{brandId,revisionId,profileId}) -> {valid,manifestHash,issues,
//   destination?,assets?}; does not persist approval or change editorial stage.
// approve(owner,{brandId,revisionId,profileId,expectedManifestHash,requestId,
//   confirmation:'APROVAR ESTA VERSAO'}) -> immutable approval snapshot.
// revoke(owner,{brandId,approvalId,requestId}) -> immutable revocation event.
// read(owner,{brandId,approvalId}) -> {approval,revocation}; historical, not a
//   readiness check. Idempotent approve/revoke replay also returns history.
// resolveApproval(owner,{brandId,approvalId,revisionId,profileId,manifestHash})
//   -> approval only after live local checks; contains no token or asset bytes.
// close() closes only this module's DB; dependencies remain caller-owned.
//
// Dependencies are trusted SERVER instances, never objects assembled from HTTP:
// content.read is the synchronous local Content interface; assets.file returns
// private bytes + decoder-validated metadata from ContentAssets. Re-hashing those
// immutable bytes preserves the decoder attestation; this module does not decode
// again or prove that pixels semantically match a supplied composition.
// resolveProfile(owner,{brandId,profileId}) is async. Existing T13 adaptation:
//   (owner,scope) => social.resolvePublishingContext({ownerId:owner,...scope})
// T13 currently exposes publish=unsupported and no verified format constraints;
// it intentionally cannot yield an approval. A future verified server provider
// must supply capabilities.formats[image|carousel] = {status:'supported',
// evidenceId,constraints:{minParts,maxParts,mimeTypes,minWidth,maxWidth,minHeight,
// maxHeight,minAspectRatio,maxAspectRatio,maxBytes,maxCaptionLength}} along with
// fresh publish evidence, grants and the existing exact T13 destination binding.
// No remote format/count defaults are inferred, including the editor's local 20.
// No provider/network/OAuth/scheduling/publication implementation exists here.
//
// Partial T14: valid means technical readiness + declared usage rights, NOT
// fact-checking of claims, proof of legal ownership or a completed human QA.
// Source/factual review from T7/T12 and UI/HTTP integration remain outstanding.
// A future rights registry must expose revocations/expiry via trusted assets.file;
// the current immutable asset library does not implement a rights-edit operation.
// Independent SQLite dependencies do not share a transaction. Double observation
// and final current-revision checks reject observed races, not future changes.
// Publishing must revalidate and CAS its own authorization/lease immediately
// before effects; atomic schedule suspension is a separate integration gate.
import {DatabaseSync} from 'node:sqlite';
import {createHash,createCipheriv,createDecipheriv,randomBytes,randomUUID} from 'node:crypto';
import {mkdirSync,chmodSync} from 'node:fs';
import {dirname} from 'node:path';
import {validateContentComposition,contentFormats} from './public/content-composition.js';
const ID=/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/;
export class ContentReviewError extends Error{
  constructor(status,code,message){super(message);this.name='ContentReviewError';this.status=status;this.code=code;this.retryable=false;}
}
const fail=(status,code,message)=>{throw new ContentReviewError(status,code,message);};
const identifier=value=>typeof value==='string'&&ID.test(value);
function fields(input,allowed){if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!allowed.includes(k)))fail(400,'REVIEW_INVALID_INPUT','Pedido de revisão inválido.');}
function canonical(value){if(Array.isArray(value))return `[${value.map(canonical).join(',')}]`;if(value&&typeof value==='object')return `{${Object.keys(value).sort().map(k=>`${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`;return JSON.stringify(value);}
const digest=value=>createHash('sha256').update(canonical(value)).digest('hex');
const hash=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
const fresh=(value,at)=>Number.isSafeInteger(value)&&value>at;
const BINDING=['ownerId','brandId','profileId','externalProfileId','connectionId','credentialRevision','provider'];

export function createContentReview({filename=':memory:',key,content,assets,resolveProfile,resolveSources,onInvalidate,now=Date.now}={}){
  if(!/^[a-f0-9]{64}$/i.test(key||'')||typeof content?.read!=='function'||typeof assets?.file!=='function'||typeof resolveProfile!=='function'||typeof now!=='function')fail(503,'REVIEW_CONFIGURATION','Configure armazenamento e verificadores de revisão.');
  if(filename!==':memory:')mkdirSync(dirname(filename),{recursive:true,mode:0o700});
  const db=new DatabaseSync(filename);if(filename!==':memory:')chmodSync(filename,0o600);
  db.exec(`PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS content_review_approvals(owner TEXT NOT NULL,brand TEXT NOT NULL,id TEXT NOT NULL,sealed TEXT NOT NULL,PRIMARY KEY(owner,brand,id));
    CREATE TABLE IF NOT EXISTS content_review_requests(owner TEXT NOT NULL,brand TEXT NOT NULL,operation TEXT NOT NULL,id TEXT NOT NULL,payload_hash TEXT NOT NULL,sealed TEXT NOT NULL,PRIMARY KEY(owner,brand,operation,id));
    CREATE TABLE IF NOT EXISTS content_review_revocations(owner TEXT NOT NULL,brand TEXT NOT NULL,approval_id TEXT NOT NULL,sealed TEXT NOT NULL,PRIMARY KEY(owner,brand,approval_id),FOREIGN KEY(owner,brand,approval_id) REFERENCES content_review_approvals(owner,brand,id) ON DELETE RESTRICT);
    CREATE TABLE IF NOT EXISTS content_review_changes(owner TEXT NOT NULL,brand TEXT NOT NULL,id TEXT NOT NULL,content_id TEXT NOT NULL,revision_id TEXT NOT NULL,created INTEGER NOT NULL,sealed TEXT NOT NULL,PRIMARY KEY(owner,brand,id));
    CREATE INDEX IF NOT EXISTS content_review_changes_item ON content_review_changes(owner,brand,content_id,created DESC,id);`);
  const secret=Buffer.from(key,'hex'),aad=(owner,brand,entity,id)=>JSON.stringify(['content-review:v1',owner,brand,entity,id]);
  function seal(value,scope){const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',secret,iv);cipher.setAAD(Buffer.from(scope));const bytes=Buffer.concat([cipher.update(JSON.stringify(value)),cipher.final()]);return Buffer.concat([iv,cipher.getAuthTag(),bytes]).toString('base64');}
  function open(value,scope){try{const raw=Buffer.from(value,'base64'),cipher=createDecipheriv('aes-256-gcm',secret,raw.subarray(0,12));cipher.setAAD(Buffer.from(scope));cipher.setAuthTag(raw.subarray(12,28));return JSON.parse(Buffer.concat([cipher.update(raw.subarray(28)),cipher.final()]).toString());}catch{fail(503,'REVIEW_STORAGE_UNAVAILABLE','Não foi possível verificar o histórico de revisão.');}}
  function transaction(work){db.exec('BEGIN IMMEDIATE');try{const result=work();db.exec('COMMIT');return result;}catch(error){db.exec('ROLLBACK');throw error;}}
  function clock(){const value=now();if(!Number.isSafeInteger(value)||value<0)fail(503,'REVIEW_CLOCK','Não foi possível verificar o horário.');return value;}
  function authorize(owner,brandId){
    if(!identifier(owner)||!identifier(brandId))fail(400,'REVIEW_INVALID_INPUT','Identificador inválido.');
    const brand=content.read(owner,{kind:'brand',id:brandId});
    if(brand?.ownerId!==owner||brand.id!==brandId)fail(404,'REVIEW_NOT_FOUND','Marca não disponível.');
  }
  function current(owner,input){
    authorize(owner,input.brandId);
    const revision=content.read(owner,{kind:'revision',brandId:input.brandId,id:input.revisionId});
    if(revision.ownerId!==owner||revision.brandId!==input.brandId||revision.id!==input.revisionId)fail(404,'REVIEW_NOT_FOUND','Revisão não disponível neste espaço.');
    const snapshot=Object.fromEntries(['briefId','briefRevision','brandRevision','brandRevisionId','format','caption','orderedParts','sourceIds','workflow','channel','variantOf','createdBy'].filter(k=>revision[k]!==undefined).map(k=>[k,revision[k]]));
    if(!hash(revision.manifestHash)||digest(snapshot)!==revision.manifestHash)fail(409,'REVIEW_MANIFEST_CHANGED','O manifesto da revisão não pôde ser verificado.');
    const {item}=content.read(owner,{kind:'item',brandId:input.brandId,id:revision.contentId});
    if(item.brandId!==input.brandId||item.id!==revision.contentId)fail(404,'REVIEW_NOT_FOUND','Peça não disponível neste espaço.');
    return {revision,isCurrent:item.currentRevisionId===revision.id};
  }
  function request(owner,input,operation){
    if(!identifier(input.requestId))fail(400,'REVIEW_INVALID_INPUT','Identificador do pedido inválido.');
    const {requestId,...payload}=input,fingerprint=digest(payload);
    const row=db.prepare('SELECT * FROM content_review_requests WHERE owner=? AND brand=? AND operation=? AND id=?').get(owner,input.brandId,operation,requestId);
    if(row&&row.payload_hash!==fingerprint)fail(409,'REVIEW_REQUEST_CONFLICT','O pedido já foi usado com outros dados.');
    return {fingerprint,result:row?open(row.sealed,aad(owner,input.brandId,operation,requestId)):null};
  }
  function record(owner,input,operation,fingerprint,result){db.prepare('INSERT INTO content_review_requests VALUES(?,?,?,?,?,?)').run(owner,input.brandId,operation,input.requestId,fingerprint,seal(result,aad(owner,input.brandId,operation,input.requestId)));}
  function stored(owner,input){const row=db.prepare('SELECT * FROM content_review_approvals WHERE owner=? AND brand=? AND id=?').get(owner,input.brandId,input.approvalId);if(!row)fail(404,'REVIEW_NOT_FOUND','Aprovação não disponível neste espaço.');return open(row.sealed,aad(owner,input.brandId,'approval',input.approvalId));}
  function revoked(owner,input){const row=db.prepare('SELECT * FROM content_review_revocations WHERE owner=? AND brand=? AND approval_id=?').get(owner,input.brandId,input.approvalId);return row?open(row.sealed,aad(owner,input.brandId,'revocation',input.approvalId)):null;}
  function active(owner,input){if(revoked(owner,input))fail(409,'REVIEW_APPROVAL_REVOKED','A aprovação foi revogada.');}
  function reviewAnchor(value,revision){
    if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(key=>!['kind','partIndex'].includes(key))||!['caption','media','part'].includes(value.kind))fail(400,'REVIEW_INVALID_INPUT','Escolha onde a alteração deve ser feita.');
    if(value.kind==='caption'&&value.partIndex!==undefined)fail(400,'REVIEW_INVALID_INPUT','A legenda não usa número de parte.');
    if(value.kind!=='caption'&&(!Number.isSafeInteger(value.partIndex)||value.partIndex<0||value.partIndex>=revision.orderedParts.length))fail(400,'REVIEW_INVALID_INPUT','A parte indicada não existe nesta revisão.');
    return value.kind==='caption'?{kind:'caption'}:{kind:value.kind,partIndex:value.partIndex};
  }
  async function sources(owner,input,revision){
    if(!Array.isArray(revision.sourceIds)||!revision.sourceIds.every(identifier))fail(422,'REVIEW_SOURCE_UNAVAILABLE','Fontes da revisão inválidas.');
    if(!revision.sourceIds.length)return [];
    if(typeof resolveSources!=='function')fail(422,'REVIEW_SOURCE_UNAVAILABLE','As fontes desta revisão precisam ser verificadas.');
    let values;try{values=await resolveSources(owner,{brandId:input.brandId,sourceIds:[...revision.sourceIds]});}catch{fail(422,'REVIEW_SOURCE_UNAVAILABLE','As fontes não estão disponíveis nesta marca.');}
    if(!Array.isArray(values)||values.length!==revision.sourceIds.length)fail(422,'REVIEW_SOURCE_UNAVAILABLE','O conjunto de fontes está incompleto.');
    return revision.sourceIds.map(sourceId=>{
      const s=values.find(v=>v?.id===sourceId);
      if(!s||s.brandId!==input.brandId||(s.ownerId!==undefined&&s.ownerId!==owner)||!Number.isSafeInteger(s.revision)||s.revision<1||s.status!=='ready'||typeof s.text!=='string'||!s.text.trim())fail(422,'REVIEW_SOURCE_UNAVAILABLE','Uma fonte está pendente ou fora do escopo.');
      if(s.confidential!==false||s.publicable!==true||!['owned','licensed'].includes(s.provenance?.rights)||typeof s.provenance?.evidence!=='string'||!s.provenance.evidence.trim())fail(422,'REVIEW_SOURCE_RIGHTS_REQUIRED','Uma fonte não tem autorização publicável.');
      return {id:s.id,revision:s.revision,textHash:digest(s.text),provenanceHash:digest(s.provenance),confidential:s.confidential,publicable:s.publicable,status:s.status};
    });
  }
  async function media(owner,input,revision){
    if(!Array.isArray(revision.orderedParts)||!revision.orderedParts.length||revision.orderedParts.length>100)fail(422,'REVIEW_ASSET_INVALID','A peça precisa de exportações verificáveis.');
    const result=[];
    async function file(id,expectedHash){
      if(!identifier(id)||!hash(expectedHash))fail(422,'REVIEW_ASSET_INVALID','O vínculo da mídia está incompleto.');
      let value;try{value=await assets.file(owner,{brandId:input.brandId,id});}catch{fail(422,'REVIEW_ASSET_UNAVAILABLE','A mídia não está disponível nesta marca.');}
      const a=value?.asset,bytes=value?.bytes;
      if(!a||a.ownerId!==owner||a.brandId!==input.brandId||a.id!==id||a.sha256!==expectedHash||!Buffer.isBuffer(bytes)||!bytes.length||bytes.length!==a.size||createHash('sha256').update(bytes).digest('hex')!==a.sha256||!['image/png','image/jpeg','image/webp'].includes(a.mime)||!Number.isSafeInteger(a.width)||!Number.isSafeInteger(a.height)||a.width<1||a.height<1)fail(422,'REVIEW_ASSET_INVALID','A mídia não corresponde aos bytes e metadados verificados.');
      const s=a.source;
      if(a.publicable!==true||!s||!['owned','licensed'].includes(s.rights)||!['origin','author','date','evidence'].every(k=>typeof s[k]==='string'&&s[k].trim())||s.status==='revoked'||(s.validUntil!==undefined&&!fresh(s.validUntil,clock())))fail(422,'REVIEW_RIGHTS_REQUIRED','Confira os direitos declarados da origem e da exportação.');
      return a;
    }
    for(const part of revision.orderedParts){
      if(!part||part.assetId===part.sourceAssetId)fail(422,'REVIEW_ASSET_INVALID','Mantenha original e exportação distintos.');
      const output=await file(part.assetId,part.sha256),original=await file(part.sourceAssetId,part.sourceSha256);
      let composition;try{composition=validateContentComposition(part.composition);}catch{fail(422,'REVIEW_ASSET_INVALID','A composição de origem não é verificável.');}
      const dimensions=contentFormats[composition.format];
      if(composition.sourceId!==original.id||output.width!==dimensions[0]||output.height!==dimensions[1]||part.width!==output.width||part.height!==output.height||part.mime!==output.mime)fail(422,'REVIEW_ASSET_INVALID','A exportação não corresponde à composição e ao original.');
      result.push({assetId:output.id,sourceAssetId:original.id,sha256:output.sha256,sourceSha256:original.sha256,mime:output.mime,width:output.width,height:output.height,size:output.size,rightsHash:digest([output.source,original.source]),compositionHash:digest(composition)});
    }
    if(new Set(result.map(p=>`${p.width}x${p.height}`)).size!==1)fail(422,'REVIEW_ASSET_INVALID','As partes precisam compartilhar as dimensões do editor.');
    return result;
  }
  async function destination(owner,input,revision,mediaSnapshot){
    let p;try{p=structuredClone(await resolveProfile(owner,{brandId:input.brandId,profileId:input.profileId}));}catch{fail(503,'REVIEW_PROFILE_UNAVAILABLE','Não foi possível verificar o perfil.');}
    const at=clock(),c=p?.capabilities;
    if(!p||p.ownerId!==owner||p.brandId!==input.brandId||p.profileId!==input.profileId||!BINDING.every(k=>identifier(p[k]))||!/^\d{1,30}$/.test(p.externalProfileId)||!['instagram_login','facebook_login'].includes(p.provider)||!['BUSINESS','CREATOR'].includes(p.accountType)||p.status!=='connected'||!fresh(p.expiresAt,at))fail(422,'REVIEW_PROFILE_UNAVAILABLE','O perfil não está elegível ou conectado.');
    if(!c||!identifier(c.id)||!BINDING.every(k=>c[k]===p[k])||!/^v\d{1,3}\.0$/.test(c.apiVersion||'')||!Number.isSafeInteger(c.observedAt)||c.observedAt>at||!fresh(c.validUntil,at)||c.validUntil<=c.observedAt||c.operations?.publish?.status!=='supported'||!identifier(c.operations.publish.evidenceId))fail(422,'REVIEW_CAPABILITY_UNVERIFIED','A publicação precisa de capacidade comprovada para este vínculo.');
    const prefix=p.provider==='instagram_login'?'instagram_business_':'instagram_';
    const grants=[prefix+'basic',prefix+'content_publish',...(p.provider==='facebook_login'?['pages_read_engagement']:[])];
    if(!grants.every(name=>p.grants?.[name]?.status==='granted'&&fresh(p.grants[name].expiresAt,at)))fail(422,'REVIEW_GRANTS_REQUIRED','As permissões efetivas estão ausentes ou expiradas.');
    const format=c.formats?.[revision.format],limits=format?.constraints;
    const integers=['minParts','maxParts','minWidth','maxWidth','minHeight','maxHeight','maxBytes','maxCaptionLength'];
    if(!['image','carousel'].includes(revision.format)||format?.status!=='supported'||!identifier(format.evidenceId)||!limits||!integers.every(k=>Number.isSafeInteger(limits[k])&&limits[k]>=1)||!['minAspectRatio','maxAspectRatio'].every(k=>Number.isFinite(limits[k])&&limits[k]>0)||!Array.isArray(limits.mimeTypes)||!limits.mimeTypes.length||!limits.mimeTypes.every(m=>['image/png','image/jpeg','image/webp'].includes(m))||limits.minParts>limits.maxParts||limits.minWidth>limits.maxWidth||limits.minHeight>limits.maxHeight||limits.minAspectRatio>limits.maxAspectRatio)fail(422,'REVIEW_FORMAT_UNVERIFIED','Os limites deste formato não foram comprovados.');
    const parts=revision.orderedParts;
    if(!Array.isArray(parts)||!parts.length||parts.length>100||(revision.format==='image'&&parts.length!==1)||(revision.format==='carousel'&&parts.length<2)||parts.length<limits.minParts||parts.length>limits.maxParts||typeof revision.caption!=='string'||[...revision.caption].length>limits.maxCaptionLength)fail(422,'REVIEW_FORMAT_LIMIT','A peça não atende aos limites comprovados do formato.');
    for(const [index,part] of parts.entries()){
      if(!limits.mimeTypes.includes(part.mime)||!Number.isSafeInteger(part.width)||!Number.isSafeInteger(part.height)||part.width<limits.minWidth||part.width>limits.maxWidth||part.height<limits.minHeight||part.height>limits.maxHeight||part.width/part.height<limits.minAspectRatio||part.width/part.height>limits.maxAspectRatio)fail(422,'REVIEW_FORMAT_LIMIT','A mídia não atende aos limites comprovados do formato.');
      if(mediaSnapshot[index].size>limits.maxBytes)fail(422,'REVIEW_FORMAT_LIMIT','O arquivo ultrapassa o limite comprovado do formato.');
    }
    const constraints=Object.fromEntries([...integers,'minAspectRatio','maxAspectRatio','mimeTypes'].map(k=>[k,structuredClone(limits[k])]));
    return {...Object.fromEntries(BINDING.map(k=>[k,p[k]])),capabilitiesId:c.id,apiVersion:c.apiVersion,observedAt:c.observedAt,validUntil:Math.min(c.validUntil,p.expiresAt,...grants.map(n=>p.grants[n].expiresAt)),publishEvidenceId:c.operations.publish.evidenceId,formatEvidenceId:format.evidenceId,constraints};
  }
  async function validate(owner,input){
      fields(input,['brandId','revisionId','profileId']);
      if(!identifier(input.revisionId)||!identifier(input.profileId))fail(400,'REVIEW_INVALID_INPUT','Identificador inválido.');
      const {revision,isCurrent}=current(owner,input);
      if(!isCurrent)return {valid:false,manifestHash:revision.manifestHash,issues:[{code:'REVIEW_REVISION_STALE'}]};
      try{
        const sourceSnapshot=await sources(owner,input,revision),mediaSnapshot=await media(owner,input,revision),target=await destination(owner,input,revision,mediaSnapshot);
        const latest=current(owner,input);
        if(!latest.isCurrent||latest.revision.manifestHash!==revision.manifestHash)return {valid:false,manifestHash:revision.manifestHash,issues:[{code:'REVIEW_REVISION_STALE'}]};
        return {valid:true,manifestHash:revision.manifestHash,destination:target,assets:mediaSnapshot,sources:sourceSnapshot,issues:[]};
      }
      catch(error){if(error instanceof ContentReviewError&&error.status===422)return {valid:false,manifestHash:revision.manifestHash,issues:[{code:error.code,message:error.message}]};throw error;}
  }
  let closed=false;
  return {
    validate,
    async approve(owner,input){
      fields(input,['brandId','revisionId','profileId','expectedManifestHash','requestId','confirmation']);
      if(input.confirmation!=='APROVAR ESTA VERSAO'||!hash(input.expectedManifestHash))fail(400,'REVIEW_INVALID_INPUT','Confirme a versão exata antes de aprovar.');
      authorize(owner,input.brandId);
      const prior=request(owner,input,'approve');if(prior.result)return prior.result;
      const check=await validate(owner,{brandId:input.brandId,revisionId:input.revisionId,profileId:input.profileId});
      if(check.manifestHash!==input.expectedManifestHash)fail(409,'REVIEW_MANIFEST_CHANGED','A versão exibida não corresponde à revisão atual.');
      if(!check.valid)fail(check.issues[0].code==='REVIEW_REVISION_STALE'?409:422,check.issues[0].code,'Resolva os impedimentos antes de aprovar.');
      const confirmed=await validate(owner,{brandId:input.brandId,revisionId:input.revisionId,profileId:input.profileId});
      if(!confirmed.valid||digest(confirmed)!==digest(check))fail(409,'REVIEW_CONTEXT_CHANGED','A peça, mídia ou conexão mudou durante a aprovação.');
      return transaction(()=>{
        const concurrent=request(owner,input,'approve');if(concurrent.result)return concurrent.result;
        const {revision,isCurrent}=current(owner,input);if(!isCurrent||revision.manifestHash!==check.manifestHash)fail(409,'REVIEW_REVISION_STALE','A revisão mudou durante a aprovação.');
        const approval={id:randomUUID(),...check.destination,destination:check.destination,assets:check.assets,sources:check.sources,contentId:revision.contentId,contentRevisionId:revision.id,manifestHash:revision.manifestHash,approvedBy:owner,approvedAt:clock()};
        db.prepare('INSERT INTO content_review_approvals VALUES(?,?,?,?)').run(owner,input.brandId,approval.id,seal(approval,aad(owner,input.brandId,'approval',approval.id)));
        record(owner,input,'approve',concurrent.fingerprint,approval);return approval;
      });
    },
    async revoke(owner,input){
      fields(input,['brandId','approvalId','requestId']);authorize(owner,input.brandId);if(!identifier(input.approvalId))fail(400,'REVIEW_INVALID_INPUT','Identificador inválido.');
      return transaction(()=>{
        const prior=request(owner,input,'revoke');if(prior.result)return prior.result;
        const approval=stored(owner,input);
        let event=revoked(owner,input);
        if(!event){
          if(onInvalidate?.(owner,{brandId:input.brandId,contentId:approval.contentId,approvalId:approval.id})?.then)fail(503,'REVIEW_INVALIDATION_ASYNC','A invalidação deve concluir na transação local.');
          event={id:randomUUID(),ownerId:owner,brandId:input.brandId,approvalId:input.approvalId,revokedBy:owner,revokedAt:clock()};db.prepare('INSERT INTO content_review_revocations VALUES(?,?,?,?)').run(owner,input.brandId,input.approvalId,seal(event,aad(owner,input.brandId,'revocation',input.approvalId)));}
        record(owner,input,'revoke',prior.fingerprint,event);return event;
      });
    },
    async requestChanges(owner,input){
      fields(input,['brandId','revisionId','anchor','note','requestId','confirmation']);
      if(input.confirmation!=='PEDIR ALTERACAO'||typeof input.note!=='string'||!input.note.trim()||input.note.length>1000)fail(400,'REVIEW_INVALID_INPUT','Descreva a alteração solicitada.');
      authorize(owner,input.brandId);const prior=request(owner,input,'requestChanges');if(prior.result)return prior.result;
      const {revision,isCurrent}=current(owner,input);if(!isCurrent)fail(409,'REVIEW_REVISION_STALE','A revisão mudou antes do pedido de alteração.');
      const anchor=reviewAnchor(input.anchor,revision);
      return transaction(()=>{
        const concurrent=request(owner,input,'requestChanges');if(concurrent.result)return concurrent.result;
        const latest=current(owner,input);if(!latest.isCurrent||latest.revision.manifestHash!==revision.manifestHash)fail(409,'REVIEW_REVISION_STALE','A revisão mudou durante o pedido de alteração.');
        const change={id:randomUUID(),ownerId:owner,brandId:input.brandId,contentId:revision.contentId,revisionId:revision.id,anchor,note:input.note.trim(),requestedBy:owner,requestedAt:clock()};
        db.prepare('INSERT INTO content_review_changes VALUES(?,?,?,?,?,?,?)').run(owner,input.brandId,change.id,change.contentId,change.revisionId,change.requestedAt,seal(change,aad(owner,input.brandId,'change',change.id)));
        record(owner,input,'requestChanges',concurrent.fingerprint,change);return change;
      });
    },
    async listChanges(owner,input){
      fields(input,['brandId','contentId','revisionId','limit']);authorize(owner,input.brandId);
      const limit=input.limit??50;if(!identifier(input.contentId)||!Number.isSafeInteger(limit)||limit<1||limit>100||(input.revisionId!==undefined&&!identifier(input.revisionId)))fail(400,'REVIEW_INVALID_INPUT','Consulta de alterações inválida.');
      const {item}=content.read(owner,{kind:'item',brandId:input.brandId,id:input.contentId});if(item.id!==input.contentId||item.brandId!==input.brandId)fail(404,'REVIEW_NOT_FOUND','Peça não disponível neste espaço.');
      const rows=input.revisionId===undefined?db.prepare('SELECT * FROM content_review_changes WHERE owner=? AND brand=? AND content_id=? ORDER BY created DESC,id LIMIT ?').all(owner,input.brandId,input.contentId,limit):db.prepare('SELECT * FROM content_review_changes WHERE owner=? AND brand=? AND content_id=? AND revision_id=? ORDER BY created DESC,id LIMIT ?').all(owner,input.brandId,input.contentId,input.revisionId,limit);
      return rows.map(row=>open(row.sealed,aad(owner,input.brandId,'change',row.id)));
    },
    async read(owner,input){fields(input,['brandId','approvalId']);authorize(owner,input.brandId);if(!identifier(input.approvalId))fail(400,'REVIEW_INVALID_INPUT','Identificador inválido.');return {approval:stored(owner,input),revocation:revoked(owner,input)};},
    async resolveApproval(owner,input){
      fields(input,['brandId','approvalId','revisionId','profileId','manifestHash']);authorize(owner,input.brandId);
      if(!['approvalId','revisionId','profileId'].every(k=>identifier(input[k]))||!hash(input.manifestHash))fail(400,'REVIEW_INVALID_INPUT','Identificadores da aprovação inválidos.');
      const approval=stored(owner,input);active(owner,input);
      if(approval.contentRevisionId!==input.revisionId||approval.profileId!==input.profileId||approval.manifestHash!==input.manifestHash)fail(409,'REVIEW_APPROVAL_MISMATCH','A aprovação não corresponde à versão e ao destino.');
      const check=await validate(owner,{brandId:input.brandId,revisionId:input.revisionId,profileId:input.profileId});
      if(!check.valid)fail(409,check.issues[0].code,'A aprovação não está operacionalmente válida.');
      if(digest(check.destination)!==digest(approval.destination))fail(409,'REVIEW_DESTINATION_CHANGED','O vínculo ou as capacidades mudaram desde a aprovação.');
      if(digest(check.assets)!==digest(approval.assets))fail(409,'REVIEW_ASSET_CHANGED','A mídia ou os direitos mudaram desde a aprovação.');
      if(digest(check.sources)!==digest(approval.sources||[]))fail(409,'REVIEW_SOURCE_CHANGED','As fontes ou seus direitos mudaram desde a aprovação.');
      const confirmed=await validate(owner,{brandId:input.brandId,revisionId:input.revisionId,profileId:input.profileId});
      if(!confirmed.valid||digest(confirmed)!==digest(check))fail(409,'REVIEW_CONTEXT_CHANGED','A peça, mídia ou conexão mudou durante a consulta.');
      if(!current(owner,{brandId:input.brandId,revisionId:input.revisionId}).isCurrent)fail(409,'REVIEW_REVISION_STALE','A revisão mudou durante a consulta.');
      active(owner,input);
      return approval;
    },
    close(){if(!closed){closed=true;db.close();}}
  };
}

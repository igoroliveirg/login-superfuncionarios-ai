import {DatabaseSync} from 'node:sqlite';
import {createHash,createCipheriv,createDecipheriv,randomBytes,randomUUID} from 'node:crypto';
import {mkdirSync,chmodSync} from 'node:fs';
import {dirname} from 'node:path';

export class ContentResultsError extends Error{constructor(status,code,message){super(message);this.name='ContentResultsError';this.status=status;this.code=code;this.retryable=false;}}
const fail=(status,code,message)=>{throw new ContentResultsError(status,code,message);};
const id=v=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(v);
function fields(v,keys){if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!keys.includes(k)))fail(400,'METRICS_INVALID_INPUT','Pedido de resultados inválido.');}
function canonical(v){if(Array.isArray(v))return `[${v.map(canonical).join(',')}]`;if(v&&typeof v==='object')return `{${Object.keys(v).sort().map(k=>`${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}`;return JSON.stringify(v);}
const hash=v=>createHash('sha256').update(canonical(v)).digest('hex');

export function createContentResults({filename=':memory:',key,content,publishing,provider,now=Date.now}={}){
  if(!/^[a-f0-9]{64}$/i.test(key||'')||typeof content?.read!=='function'||typeof publishing?.read!=='function'||typeof now!=='function')fail(503,'METRICS_CONFIGURATION','Configure armazenamento e recibos de resultados.');
  if(filename!==':memory:')mkdirSync(dirname(filename),{recursive:true,mode:0o700});const db=new DatabaseSync(filename);if(filename!==':memory:')chmodSync(filename,0o600);
  db.exec(`PRAGMA foreign_keys=ON;PRAGMA journal_mode=WAL;PRAGMA busy_timeout=5000;PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS content_metrics_snapshots(owner TEXT NOT NULL,brand TEXT NOT NULL,id TEXT NOT NULL,schedule TEXT NOT NULL,created INTEGER NOT NULL,sealed TEXT NOT NULL,PRIMARY KEY(owner,brand,id));
    CREATE TABLE IF NOT EXISTS content_metrics_requests(owner TEXT NOT NULL,brand TEXT NOT NULL,id TEXT NOT NULL,fingerprint TEXT NOT NULL,snapshot TEXT NOT NULL,PRIMARY KEY(owner,brand,id),FOREIGN KEY(owner,brand,snapshot) REFERENCES content_metrics_snapshots(owner,brand,id));`);
  const secret=Buffer.from(key,'hex'),aad=(o,b,i)=>Buffer.from(JSON.stringify(['content-results:v1',o,b,i]));
  function seal(v){const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',secret,iv);c.setAAD(aad(v.ownerId,v.brandId,v.id));const data=Buffer.concat([c.update(JSON.stringify(v)),c.final()]);return Buffer.concat([iv,c.getAuthTag(),data]).toString('base64');}
  function open(row){try{const bytes=Buffer.from(row.sealed,'base64'),c=createDecipheriv('aes-256-gcm',secret,bytes.subarray(0,12));c.setAAD(aad(row.owner,row.brand,row.id));c.setAuthTag(bytes.subarray(12,28));return JSON.parse(Buffer.concat([c.update(bytes.subarray(28)),c.final()]).toString());}catch{fail(503,'METRICS_STORAGE','Não foi possível verificar os resultados.');}}
  function tx(fn){db.exec('BEGIN IMMEDIATE');try{const r=fn();db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}}
  function clock(){const at=now();if(!Number.isSafeInteger(at)||at<0)fail(503,'METRICS_CLOCK','Horário indisponível.');return at;}
  function brand(o,b){if(!id(o)||!id(b))fail(400,'METRICS_INVALID_INPUT','Escopo inválido.');const v=content.read(o,{kind:'brand',id:b});if(v.ownerId!==o||v.id!==b)fail(404,'METRICS_NOT_FOUND','Marca não disponível.');}
  function read(o,b,i){const row=db.prepare('SELECT * FROM content_metrics_snapshots WHERE owner=? AND brand=? AND id=?').get(o,b,i);if(!row)fail(404,'METRICS_NOT_FOUND','Snapshot não disponível.');return open(row);}
  function save(s){db.prepare('INSERT INTO content_metrics_snapshots VALUES(?,?,?,?,?,?) ON CONFLICT(owner,brand,id) DO UPDATE SET sealed=excluded.sealed').run(s.ownerId,s.brandId,s.id,s.scheduleId,s.collectedAt,seal(s));}
  function result(raw,s){
    if(!raw||hash(raw.period)!==hash(s.period)||!['organic','mixed','unknown'].includes(raw.paidSeparation)||!Number.isSafeInteger(raw.observedAt)||raw.observedAt<Date.parse(s.period.end)||raw.observedAt>clock()||!raw.source||raw.source.provider!==s.publicationProvider||!['provider','apiVersion','evidenceId'].every(k=>id(raw.source[k]))||!raw.metrics||typeof raw.metrics!=='object'||Array.isArray(raw.metrics))fail(422,'METRICS_EVIDENCE_INVALID','Janela ou origem das métricas não comprovada.');
    const metrics={};for(const [name,m] of Object.entries(raw.metrics)){
      if(!/^[a-z][a-z0-9_]{0,63}$/.test(name)||!m||!id(m.unit)||(m.value!==null&&(!Number.isFinite(m.value)||m.value<0))||(m.denominator!==null&&(!Number.isFinite(m.denominator)||m.denominator<=0))||(m.value===null&&!id(m.reason)))fail(422,'METRICS_EVIDENCE_INVALID','Métrica sem unidade ou indisponibilidade explícita.');
      metrics[name]={value:m.value,unit:m.unit,denominator:m.denominator,...(m.value===null?{reason:m.reason}:{})};
    }
    let window={windowKind:'exact',comparisonEligible:true};
    if(raw.windowKind!==undefined){
      if(raw.windowKind!=='observed_cumulative'||raw.comparisonEligible!==false||raw.observationPeriod?.start!==s.period.start||Date.parse(raw.observationPeriod?.end)!==raw.observedAt||!id(raw.windowUnavailableReason))fail(422,'METRICS_EVIDENCE_INVALID','O período observado não está explicitamente identificado.');
      window={windowKind:'observed_cumulative',comparisonEligible:false,observationPeriod:{start:raw.observationPeriod.start,end:raw.observationPeriod.end},windowUnavailableReason:raw.windowUnavailableReason};
    }
    return {metrics,source:{provider:raw.source.provider,apiVersion:raw.source.apiVersion,evidenceId:raw.source.evidenceId},paidSeparation:raw.paidSeparation,observedAt:raw.observedAt,...window,status:Object.values(metrics).some(m=>m.value!==null)?Object.values(metrics).some(m=>m.value===null)?'partial':'available':'unavailable',reason:Object.keys(metrics).length?null:'METRICS_NO_DATA'};
  }
  let closed=false;
  return {
    async collect(o,i){
      fields(i,['brandId','scheduleId','requestId','windowSeconds']);brand(o,i.brandId);if(!id(i.scheduleId)||!id(i.requestId)||!Number.isSafeInteger(i.windowSeconds)||i.windowSeconds<1||i.windowSeconds>90*86400)fail(400,'METRICS_INVALID_INPUT','Informe publicação, pedido e janela válida.');
      const fingerprint=hash({scheduleId:i.scheduleId,windowSeconds:i.windowSeconds}),replay=()=>{const r=db.prepare('SELECT * FROM content_metrics_requests WHERE owner=? AND brand=? AND id=?').get(o,i.brandId,i.requestId);if(r&&r.fingerprint!==fingerprint)fail(409,'METRICS_REQUEST_CONFLICT','Este pedido foi usado com outros dados.');return r?read(o,i.brandId,r.snapshot):null;};
      const prior=replay();if(prior)return prior;const schedule=await publishing.read(o,{brandId:i.brandId,scheduleId:i.scheduleId}),r=schedule.receipt;
      if(schedule.state!=='published'||!r?.id||r.ownerId!==o||r.brandId!==i.brandId||r.contentRevisionId!==schedule.revisionId)fail(409,'METRICS_RECEIPT_REQUIRED','Métricas exigem publicação confirmada.');
      const start=Date.parse(r.publishedAt),end=start+i.windowSeconds*1000;if(end>clock())fail(422,'METRICS_WINDOW_PENDING','A janela após publicação ainda não terminou.');
      let fresh=false;const s=tx(()=>{const concurrent=replay();if(concurrent)return concurrent;fresh=true;const s={id:randomUUID(),ownerId:o,brandId:i.brandId,scheduleId:schedule.id,receiptId:r.id,revisionId:schedule.revisionId,format:schedule.format,profileId:schedule.profileId,mediaId:r.mediaId,publicationProvider:r.evidence.provider,windowSeconds:i.windowSeconds,period:{start:new Date(start).toISOString(),end:new Date(end).toISOString()},collectedAt:clock(),status:'collecting',metrics:{},source:null,paidSeparation:'unknown',reason:null};save(s);db.prepare('INSERT INTO content_metrics_requests VALUES(?,?,?,?,?)').run(o,i.brandId,i.requestId,fingerprint,s.id);return s;});
      if(!fresh)return s;
      try{if(typeof provider?.collect!=='function'){s.status='unavailable';s.reason='METRICS_PROVIDER_UNAVAILABLE';}else Object.assign(s,result(await provider.collect({ownerId:o,brandId:i.brandId,profileId:s.profileId},{receipt:structuredClone(r),period:s.period,windowSeconds:s.windowSeconds}),s));}
      catch(e){s.status='unavailable';s.reason=e instanceof ContentResultsError?e.code:'METRICS_PROVIDER_UNAVAILABLE';s.metrics={};}
      s.collectedAt=clock();tx(()=>save(s));return structuredClone(s);
    },
    async read(o,i){fields(i,['brandId','snapshotId']);brand(o,i.brandId);if(!id(i.snapshotId))fail(400,'METRICS_INVALID_INPUT','Snapshot inválido.');return read(o,i.brandId,i.snapshotId);},
    async list(o,i){fields(i,['brandId','scheduleId','limit']);brand(o,i.brandId);const limit=i.limit??100;if(!Number.isSafeInteger(limit)||limit<1||limit>100)fail(400,'METRICS_INVALID_INPUT','Limite inválido.');return (i.scheduleId?db.prepare('SELECT * FROM content_metrics_snapshots WHERE owner=? AND brand=? AND schedule=? ORDER BY created DESC,id LIMIT ?').all(o,i.brandId,i.scheduleId,limit):db.prepare('SELECT * FROM content_metrics_snapshots WHERE owner=? AND brand=? ORDER BY created DESC,id LIMIT ?').all(o,i.brandId,limit)).map(open);},
    async compare(o,i){fields(i,['brandId','snapshotIds','metric']);brand(o,i.brandId);if(!Array.isArray(i.snapshotIds)||!i.snapshotIds.length||i.snapshotIds.length>100||!i.snapshotIds.every(id)||!id(i.metric))fail(400,'METRICS_INVALID_INPUT','Selecione snapshots e uma métrica.');
      const snapshots=[...new Set(i.snapshotIds)].map(id=>read(o,i.brandId,id)),seen=new Set(),included=[],excluded=[];let base;
      for(const s of snapshots){const m=s.metrics[i.metric];let reason;if(seen.has(s.receiptId))reason='duplicate_publication';else if(s.comparisonEligible===false)reason='observed_cumulative_not_exact_window';else if(s.paidSeparation!=='organic')reason='organic_separation_unverified';else if(!m||m.value===null)reason='metric_unavailable';else if(base&&(base.format!==s.format||base.windowSeconds!==s.windowSeconds||base.metrics[i.metric].unit!==m.unit||base.source.provider!==s.source.provider))reason='incompatible_window_format_or_source';if(reason)excluded.push({snapshotId:s.id,reason});else{base??=s;seen.add(s.receiptId);included.push(s);}}
      const sampleSize=included.length,common={metric:i.metric,sampleSize,excluded,snapshotIds:included.map(s=>s.id),windowSeconds:base?.windowSeconds??null,format:base?.format??null,unit:base?.metrics[i.metric].unit??null};
      if(sampleSize<3)return {...common,status:'insufficient',reason:'Ao menos três publicações compatíveis com dados orgânicos verificáveis são necessárias.',observation:null,hypothesis:null,recommendation:null};
      const values=included.map(s=>s.metrics[i.metric].value);return {...common,status:'available',observation:{minimum:Math.min(...values),maximum:Math.max(...values),mean:values.reduce((a,b)=>a+b,0)/sampleSize},hypothesis:'A variação observada pode orientar um experimento editorial; esta amostra não demonstra causalidade.',recommendation:'Compare uma mudança editorial por vez, usando a mesma janela e o mesmo formato.'};
    },
    close(){if(!closed){closed=true;db.close();}}
  };
}

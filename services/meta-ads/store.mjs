import { DatabaseSync } from 'node:sqlite';
import { createCipheriv, createDecipheriv, randomBytes, createHash } from 'node:crypto';
import { mkdirSync, chmodSync } from 'node:fs';
import { dirname } from 'node:path';
import { AppError } from './meta.mjs';
import { defaultWorkspace } from './workspace.mjs';
import {emptyWorkbench} from './workbench.mjs';
import {automationStore} from './automation-store.mjs';
import {auditStore} from './audit-store.mjs';
import {creativeTagStore} from './creative-tag-store.mjs';
import {validateComposition,formats} from './public/visual-composition.js';
import {recommendationStore} from './recommendation-store.mjs';

export const hash = value => createHash('sha256').update(value).digest('hex');

export function createStore(filename, key) {
  if (!/^[a-f0-9]{64}$/i.test(key || '')) throw new Error('META_TOKEN_KEY must contain 32 bytes as hex');
  if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(filename);
  if (filename !== ':memory:') chmodSync(filename, 0o600);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS states (id TEXT PRIMARY KEY, owner TEXT NOT NULL, nonce TEXT NOT NULL, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS connections (owner TEXT PRIMARY KEY, meta_user TEXT NOT NULL, sealed TEXT NOT NULL, expires INTEGER NOT NULL, account TEXT, created INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY, owner TEXT NOT NULL, action TEXT NOT NULL, at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS rates (owner TEXT NOT NULL, minute INTEGER NOT NULL, count INTEGER NOT NULL, PRIMARY KEY(owner, minute));
    CREATE TABLE IF NOT EXISTS workspaces (owner TEXT NOT NULL, account TEXT NOT NULL, sealed TEXT NOT NULL, revision INTEGER NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY(owner,account));
    CREATE TABLE IF NOT EXISTS drafts (id TEXT PRIMARY KEY, owner TEXT NOT NULL, account TEXT NOT NULL, request_id TEXT NOT NULL, fingerprint TEXT NOT NULL, sealed TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1, status TEXT NOT NULL DEFAULT 'draft', created INTEGER NOT NULL, updated INTEGER NOT NULL, UNIQUE(owner,account,request_id));
    CREATE TABLE IF NOT EXISTS executions (draft_id TEXT PRIMARY KEY, owner TEXT NOT NULL, account TEXT NOT NULL, approved_revision INTEGER NOT NULL, status TEXT NOT NULL, result TEXT NOT NULL DEFAULT '{}', created INTEGER NOT NULL, updated INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS budget_observations (draft_id TEXT NOT NULL, owner TEXT NOT NULL, account TEXT NOT NULL, sealed TEXT NOT NULL, PRIMARY KEY(draft_id,owner,account));
    CREATE TABLE IF NOT EXISTS creative_proposals (id TEXT PRIMARY KEY, owner TEXT NOT NULL, account TEXT NOT NULL, request_id TEXT NOT NULL, fingerprint TEXT NOT NULL, sealed TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1, status TEXT NOT NULL, created INTEGER NOT NULL, updated INTEGER NOT NULL, UNIQUE(owner,account,request_id));
    CREATE TABLE IF NOT EXISTS generation_usage (day TEXT PRIMARY KEY, count INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS user_ai_credentials (owner TEXT PRIMARY KEY, sealed TEXT NOT NULL, revision TEXT NOT NULL, updated INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS user_ai_usage (id TEXT NOT NULL, owner TEXT NOT NULL, kind TEXT NOT NULL, fingerprint TEXT NOT NULL, status TEXT NOT NULL, created INTEGER NOT NULL, input_tokens INTEGER, output_tokens INTEGER, PRIMARY KEY(owner,id));
    CREATE TABLE IF NOT EXISTS creative_media (id TEXT PRIMARY KEY, owner TEXT NOT NULL, account TEXT NOT NULL, sha256 TEXT NOT NULL, metadata TEXT NOT NULL, size INTEGER NOT NULL, sealed TEXT NOT NULL, created INTEGER NOT NULL, UNIQUE(owner,account,sha256));
    CREATE TABLE IF NOT EXISTS publications (id TEXT PRIMARY KEY, owner TEXT NOT NULL, account TEXT NOT NULL, creative_id TEXT NOT NULL, revision INTEGER NOT NULL, status TEXT NOT NULL, sealed TEXT NOT NULL, created INTEGER NOT NULL, updated INTEGER NOT NULL, UNIQUE(owner,account,creative_id,revision));`);
  db.exec(`CREATE TABLE IF NOT EXISTS workbenches (owner TEXT NOT NULL, account TEXT NOT NULL, sealed TEXT NOT NULL, revision INTEGER NOT NULL, PRIMARY KEY(owner,account));
    CREATE TRIGGER IF NOT EXISTS purge_workbench AFTER DELETE ON connections BEGIN DELETE FROM workbenches WHERE owner=OLD.owner; END;`);
  const bytes = Buffer.from(key, 'hex');
  db.exec(`CREATE TABLE IF NOT EXISTS experiments(owner TEXT NOT NULL, account TEXT NOT NULL, id TEXT NOT NULL, request_id TEXT NOT NULL, revision INTEGER NOT NULL, sealed TEXT NOT NULL, PRIMARY KEY(owner,account,id), UNIQUE(owner,account,request_id));
    CREATE TRIGGER IF NOT EXISTS purge_experiments AFTER DELETE ON connections BEGIN DELETE FROM experiments WHERE owner=OLD.owner; END;`);
  function seal(token, owner) {
    const iv = randomBytes(12), cipher = createCipheriv('aes-256-gcm', bytes, iv);
    cipher.setAAD(Buffer.from(owner));
    const data = Buffer.concat([cipher.update(token, 'utf8'), cipher.final()]);
    return Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64');
  }
  function open(sealed, owner) {
    const raw = Buffer.from(sealed, 'base64'), cipher = createDecipheriv('aes-256-gcm', bytes, raw.subarray(0, 12));
    cipher.setAAD(Buffer.from(owner)); cipher.setAuthTag(raw.subarray(12, 28));
    return Buffer.concat([cipher.update(raw.subarray(28)), cipher.final()]).toString('utf8');
  }
  function audit(owner, action) { db.prepare('INSERT INTO audit(owner,action,at) VALUES(?,?,?)').run(owner, action, Date.now()); }
  const scope=(owner,account)=>owner+'|'+account;
  function draftRow(row){return row?{id:row.id,revision:row.revision,status:row.status,created:row.created,updated:row.updated,proposal:JSON.parse(open(row.sealed,scope(row.owner,row.account)))}:null;}
  function purgeWorkspace(owner){db.prepare('DELETE FROM budget_observations WHERE owner=?').run(owner);db.prepare('DELETE FROM workspaces WHERE owner=?').run(owner);db.prepare('DELETE FROM drafts WHERE owner=?').run(owner);db.prepare('DELETE FROM executions WHERE owner=?').run(owner);db.prepare('DELETE FROM creative_proposals WHERE owner=?').run(owner);db.prepare('DELETE FROM creative_media WHERE owner=?').run(owner);db.prepare('DELETE FROM publications WHERE owner=?').run(owner);}
  return {
    ...automationStore(db,seal,open),
    ...auditStore(db,seal,open),
    ...creativeTagStore(db,seal,open),
    ...recommendationStore(db,{seal,open,scope}),
    experiments(owner,account){return db.prepare('SELECT sealed FROM experiments WHERE owner=? AND account=? ORDER BY rowid DESC').all(owner,account).map(row=>JSON.parse(open(row.sealed,scope(owner,account))));},
    saveExperiment(owner,account,requestId,value,expected=null){
      db.exec('BEGIN IMMEDIATE');try{
        if(expected===null){
          const old=db.prepare('SELECT sealed FROM experiments WHERE owner=? AND account=? AND request_id=?').get(owner,account,requestId);
          if(old){const saved=JSON.parse(open(old.sealed,scope(owner,account)));if(['adId','variantId','hypothesis','criterion','minResults'].some(k=>saved[k]!==value[k]))throw new AppError(409,'Esta solicitação já foi usada para outro teste.');db.exec('COMMIT');return saved;}
          if(db.prepare('SELECT count(*) AS n FROM experiments WHERE owner=? AND account=?').get(owner,account).n>=200)throw new AppError(422,'Limite de 200 testes nesta conta.');
          db.prepare('INSERT INTO experiments VALUES(?,?,?,?,?,?)').run(owner,account,value.id,requestId,value.revision,seal(JSON.stringify(value),scope(owner,account)));
        }else{
          const result=db.prepare('UPDATE experiments SET sealed=?,revision=? WHERE owner=? AND account=? AND id=? AND revision=?').run(seal(JSON.stringify(value),scope(owner,account)),value.revision,owner,account,value.id,expected);
          if(result.changes!==1)throw new AppError(409,'O teste mudou. Reabra a versão atual.');
        }
        db.exec('COMMIT');return value;
      }catch(error){db.exec('ROLLBACK');throw error;}
    },
    workbench(owner,account){const row=db.prepare('SELECT * FROM workbenches WHERE owner=? AND account=?').get(owner,account);return row?{value:JSON.parse(open(row.sealed,scope(owner,account))),revision:row.revision}:{value:emptyWorkbench(),revision:0};},
    saveWorkbench(owner,account,value,revision){
      db.exec('BEGIN IMMEDIATE');
      try{
        const current=db.prepare('SELECT revision FROM workbenches WHERE owner=? AND account=?').get(owner,account);
        if((current?.revision||0)!==revision)throw new AppError(409,'As visões mudaram em outra janela. Atualize antes de salvar.');
        const previous=this.workbench(owner,account).value.decisions;
        for(const decision of value.decisions)if(!previous.some(p=>p.key===decision.key&&p.reason===decision.reason))this.decisionEvent(owner,account,decision.key,'dismissed',decision.reason);
        for(const decision of previous)if(!value.decisions.some(p=>p.key===decision.key))this.decisionEvent(owner,account,decision.key,'reopened','');
        db.prepare('INSERT INTO workbenches VALUES(?,?,?,?) ON CONFLICT(owner,account) DO UPDATE SET sealed=excluded.sealed,revision=excluded.revision').run(owner,account,seal(JSON.stringify(value),scope(owner,account)),revision+1);
        db.exec('COMMIT');return {value,revision:revision+1};
      }catch(error){db.exec('ROLLBACK');throw error;}
    },
    close: () => db.close(),
    aiCredential(owner){
      const row=db.prepare('SELECT * FROM user_ai_credentials WHERE owner=?').get(owner);
      return row?{...JSON.parse(open(row.sealed,'ai:'+owner+':openai')),revision:row.revision,updated:row.updated}:null;
    },
    saveAiCredential(owner,value,expectedRevision){
      db.exec('BEGIN IMMEDIATE');
      try{
        const previous=db.prepare('SELECT revision FROM user_ai_credentials WHERE owner=?').get(owner);
        if((previous?.revision||null)!==expectedRevision)throw new AppError(409,'A conexão mudou. Atualize a página antes de salvar.');
        db.prepare('INSERT INTO user_ai_credentials VALUES(?,?,?,?) ON CONFLICT(owner) DO UPDATE SET sealed=excluded.sealed,revision=excluded.revision,updated=excluded.updated').run(owner,seal(JSON.stringify(value),'ai:'+owner+':openai'),randomBytes(16).toString('hex'),Date.now());
        audit(owner,'own_openai_connected');db.exec('COMMIT');
      }catch(e){db.exec('ROLLBACK');throw e;}
    },
    removeAiCredential(owner,revision){
      const result=db.prepare('DELETE FROM user_ai_credentials WHERE owner=? AND revision=?').run(owner,revision);
      if(!result.changes)throw new AppError(409,'A conexão mudou. Atualize antes de remover.');
      audit(owner,'own_openai_removed');
    },
    aiUsage(owner){
      const start=new Date().setUTCHours(0,0,0,0);
      return {day:new Date(start).toISOString().slice(0,10),counts:Object.fromEntries(db.prepare('SELECT kind,COUNT(*) AS count FROM user_ai_usage WHERE owner=? AND created>=? GROUP BY kind').all(owner,start).map(r=>[r.kind,r.count])),recent:db.prepare('SELECT kind,status,created,input_tokens,output_tokens FROM user_ai_usage WHERE owner=? ORDER BY created DESC LIMIT 20').all(owner)};
    },
    claimAiUsage(owner,id,kind,fingerprint,revision){
      db.exec('BEGIN IMMEDIATE');
      try{
        const credential=this.aiCredential(owner);
        if(!credential||credential.revision!==revision)throw new AppError(409,'Sua chave foi removida ou alterada. Confira sua conexão OpenAI.');
        if(db.prepare('SELECT id FROM user_ai_usage WHERE owner=? AND id=?').get(owner,id))throw new AppError(409,'Esta solicitação já foi recebida. Confira o resultado antes de tentar outra geração.');
        if(!['text','image'].includes(kind))throw new AppError(400,'Tipo de geração inválido.');
        const activeSince=Date.now()-240000;
        if(db.prepare("SELECT COUNT(*) AS n FROM user_ai_usage WHERE owner=? AND status='pending' AND created>=?").get(owner,activeSince).n>=2||db.prepare("SELECT COUNT(*) AS n FROM user_ai_usage WHERE status='pending' AND created>=?").get(activeSince).n>=8)throw new AppError(429,'Há gerações em andamento. Aguarde a conclusão antes de iniciar outra.');
        const start=new Date().setUTCHours(0,0,0,0),limit=kind==='image'?credential.imageLimit:credential.textLimit;
        const count=db.prepare('SELECT COUNT(*) AS count FROM user_ai_usage WHERE owner=? AND kind=? AND created>=?').get(owner,kind,start).count;
        if(count>=limit)throw new AppError(429,'Seu limite diário de solicitações foi atingido. Ele reinicia à meia-noite UTC.');
        db.prepare("INSERT INTO user_ai_usage(id,owner,kind,fingerprint,status,created) VALUES(?,?,?,?,'pending',?)").run(id,owner,kind,fingerprint,Date.now());
        db.exec('COMMIT');
      }catch(e){db.exec('ROLLBACK');throw e;}
    },
    finishAiUsage(owner,id,status,usage={}){
      const valid=v=>Number.isSafeInteger(v)&&v>=0?v:null;
      db.prepare('UPDATE user_ai_usage SET status=?,input_tokens=?,output_tokens=? WHERE owner=? AND id=?').run(status,valid(usage.input_tokens),valid(usage.output_tokens),owner,id);
    },
    saveMedia(owner,account,metadata,bytes){
      db.exec('BEGIN IMMEDIATE');
      try{
        const old=db.prepare('SELECT id,metadata,created FROM creative_media WHERE owner=? AND account=? AND sha256=?').get(owner,account,metadata.sha256);
        if(old){db.exec('COMMIT');return {id:old.id,...JSON.parse(old.metadata),created:old.created};}
        const usage=db.prepare('SELECT COALESCE(SUM(size),0) AS size,COUNT(*) AS count FROM creative_media WHERE owner=?').get(owner);
        if(usage.size+bytes.length>25*1024*1024||usage.count>=20)throw new AppError(413,'Limite de mídias atingido: até 20 imagens e 25 MB por usuário.');
        if(db.prepare('SELECT COALESCE(SUM(size),0) AS size FROM creative_media').get().size+bytes.length>500*1024*1024)throw new AppError(507,'O armazenamento de imagens está cheio.');
        const id=randomBytes(16).toString('hex'),created=Date.now();
        db.prepare('INSERT INTO creative_media VALUES(?,?,?,?,?,?,?,?)').run(id,owner,account,metadata.sha256,JSON.stringify(metadata),bytes.length,seal(bytes.toString('base64'),scope(owner,account)),created);
        audit(owner,'creative_media_uploaded');db.exec('COMMIT');return {id,...metadata,created};
      }catch(error){db.exec('ROLLBACK');throw error;}
    },
    mediaList(owner,account){return db.prepare('SELECT id,metadata,created FROM creative_media WHERE owner=? AND account=? ORDER BY created DESC LIMIT 20').all(owner,account).map(row=>({id:row.id,...JSON.parse(row.metadata),created:row.created}));},
    media(owner,account,id){const row=db.prepare('SELECT * FROM creative_media WHERE owner=? AND account=? AND id=?').get(owner,account,id);return row?{id:row.id,...JSON.parse(row.metadata),bytes:Buffer.from(open(row.sealed,scope(owner,account)),'base64')}:null;},
    attachMedia(owner,account,id,revision,mediaId,compositionInput){
      db.exec('BEGIN IMMEDIATE');
      try{
        const current=this.creative(owner,account,id),media=db.prepare('SELECT id,metadata FROM creative_media WHERE owner=? AND account=? AND id=?').get(owner,account,mediaId);
        if(!media)throw new AppError(404,'Imagem não encontrada nesta conta.');
        if(!current||current.status!=='ready'||current.revision!==revision||this.publicationFor(owner,account,id,revision))throw new AppError(409,'Esta proposta mudou ou entrou em publicação. Reabra a versão atual.');
        let composition=null;
        if(compositionInput){
          try{composition=validateComposition(compositionInput);}catch(error){throw new AppError(400,error.message);}
          if(!this.media(owner,account,composition.sourceId))throw new AppError(403,'Imagem de origem fora desta conta.');
          const metadata=JSON.parse(media.metadata),[w,h]=formats[composition.format];
          if(metadata.width!==w||metadata.height!==h)throw new AppError(400,'A imagem exportada não corresponde ao formato da composição.');
        }
        const history=[...(current.proposal.visualHistory||[]),...(current.proposal.media?[{revision:current.revision,media:current.proposal.media,composition:current.proposal.composition||null,at:Date.now()}]:[])].slice(-10);
        const proposal={...current.proposal,media:{id:media.id,...JSON.parse(media.metadata)},composition,visualHistory:history,reviewed:false};
        db.prepare('UPDATE creative_proposals SET sealed=?,revision=revision+1,updated=? WHERE id=? AND owner=? AND account=?').run(seal(JSON.stringify(proposal),scope(owner,account)),Date.now(),id,owner,account);
        audit(owner,'creative_media_attached');db.exec('COMMIT');return this.creative(owner,account,id);
      }catch(error){db.exec('ROLLBACK');throw error;}
    },
    publication(owner,account,id){return draftRow(db.prepare('SELECT * FROM publications WHERE owner=? AND account=? AND id=?').get(owner,account,id));},
    publicationFor(owner,account,id,revision){return draftRow(db.prepare('SELECT * FROM publications WHERE owner=? AND account=? AND creative_id=? AND revision=?').get(owner,account,id,revision));},
    publications(owner,account){return db.prepare('SELECT * FROM publications WHERE owner=? AND account=? ORDER BY created DESC LIMIT 100').all(owner,account).map(draftRow);},
    beginPublication(owner,account,creativeId,revision,proposal){
      db.exec('BEGIN IMMEDIATE');
      try{
        const old=this.publicationFor(owner,account,creativeId,revision);
        if(old){if(old.proposal.fingerprint!==hash(JSON.stringify(proposal)))throw new AppError(409,'Esta versão já foi confirmada com outro destino.');db.exec('COMMIT');return {started:false,record:old};}
        const creative=this.creative(owner,account,creativeId);
        if(!creative||creative.status!=='ready'||creative.revision!==revision||!creative.proposal.media)throw new AppError(409,'Reabra a proposta atual e confira a imagem antes de publicar.');
        const id=randomBytes(16).toString('hex'),now=Date.now(),value={...proposal,fingerprint:hash(JSON.stringify(proposal)),remote:{}};
        db.prepare("INSERT INTO publications VALUES(?,?,?,?,?,'checking',?,?,?)").run(id,owner,account,creativeId,revision,seal(JSON.stringify(value),scope(owner,account)),now,now);
        audit(owner,'publication_confirmed');db.exec('COMMIT');return {started:true,record:this.publication(owner,account,id)};
      }catch(error){db.exec('ROLLBACK');throw error;}
    },
    transitionPublication(owner,account,id,expected,status,proposal){
      const row=db.prepare(`UPDATE publications SET status=?,sealed=?,updated=? WHERE owner=? AND account=? AND id=? AND status IN (${expected.map(()=>'?').join(',')}) RETURNING id`).get(status,seal(JSON.stringify(proposal),scope(owner,account)),Date.now(),owner,account,id,...expected);
      if(row)audit(owner,'publication_'+status);return Boolean(row);
    },
    creative(owner,account,id){return draftRow(db.prepare('SELECT * FROM creative_proposals WHERE id=? AND owner=? AND account=?').get(id,owner,account));},
    creatives(owner,account){
      // A crashed worker must not look permanently active. Never retry a paid request automatically.
      for(const row of db.prepare("SELECT * FROM creative_proposals WHERE owner=? AND account=? AND status='generating'").all(owner,account)){
        const timeout=draftRow(row).proposal.kind==='image'?240000:90000;
        if(row.updated<Date.now()-timeout)db.prepare("UPDATE creative_proposals SET status='uncertain',updated=? WHERE id=? AND status='generating'").run(Date.now(),row.id);
      }
      return db.prepare('SELECT * FROM creative_proposals WHERE owner=? AND account=? ORDER BY created DESC LIMIT 100').all(owner,account).map(draftRow);
    },
    // Manual content-copy proposals are deliberately outside the paid-generation
    // quota. They are only legacy creative records: this method never creates a
    // publication, remote object, budget operation, or provider request.
    prepareContentCopy(owner,account,requestId,proposal){
      if(typeof account!=='string'||!/^act_[0-9]+$/.test(account)||typeof requestId!=='string'||!/^[A-Za-z0-9_-]{16,80}$/.test(requestId)||!proposal||typeof proposal!=='object'||Array.isArray(proposal))throw new AppError(400,'Proposta de conteúdo inválida.');
      const connection=this.get(owner);if(!connection||connection.account!==account||connection.expires<=Date.now())throw new AppError(403,'A conta de anúncios selecionada não está autorizada para este proprietário.');
      if(proposal.remote!==undefined||proposal.publication!==undefined||proposal.budget!==undefined)throw new AppError(400,'A cópia de conteúdo não pode definir publicação ou orçamento.');
      const fingerprint=hash(JSON.stringify(proposal));db.exec('BEGIN IMMEDIATE');
      try{
        const previous=db.prepare('SELECT * FROM creative_proposals WHERE owner=? AND account=? AND request_id=?').get(owner,account,requestId);
        if(previous){if(previous.fingerprint!==fingerprint)throw new AppError(409,'Esta solicitação já foi usada para outra proposta.');db.exec('COMMIT');return draftRow(previous);}
        const id=randomBytes(16).toString('hex'),at=Date.now(),value={...proposal,origin:'content_copy',reviewed:false,remote:undefined};
        db.prepare("INSERT INTO creative_proposals(id,owner,account,request_id,fingerprint,sealed,status,created,updated) VALUES(?,?,?,?,?,?,'ready',?,?)").run(id,owner,account,requestId,fingerprint,seal(JSON.stringify(value),scope(owner,account)),at,at);
        audit(owner,'content_copy_prepared');db.exec('COMMIT');return this.creative(owner,account,id);
      }catch(error){db.exec('ROLLBACK');throw error;}
    },
    beginCreative(owner,account,requestId,proposal,dailyLimit,bucket='text'){
      if(!Number.isInteger(dailyLimit)||dailyLimit<1)throw new AppError(503,'Limite de geração não configurado.');
      if(!['text','image'].includes(bucket))throw new Error('Invalid quota bucket');
      const fingerprint=hash(JSON.stringify(proposal)),day=(proposal.policy?.billing==='user_openai'?'user:'+owner+':':'')+(bucket==='image'?'image:':'')+new Date().toISOString().slice(0,10);
      db.exec('BEGIN IMMEDIATE');
      try{
        const previous=db.prepare('SELECT * FROM creative_proposals WHERE owner=? AND account=? AND request_id=?').get(owner,account,requestId);
        if(previous){if(previous.fingerprint!==fingerprint)throw new AppError(409,'Esta solicitação já foi usada para outra proposta.');db.exec('COMMIT');return {started:false,record:draftRow(previous)};}
        if(db.prepare("SELECT id FROM creative_proposals WHERE owner=? AND account=? AND status='generating'").get(owner,account))throw new AppError(409,'Já existe uma geração em andamento. Consulte as propostas antes de iniciar outra.');
        if((db.prepare('SELECT count FROM generation_usage WHERE day=?').get(day)?.count||0)>=dailyLimit)throw new AppError(429,'O limite diário de geração foi atingido. Tente no próximo dia UTC.');
        db.prepare('INSERT INTO generation_usage VALUES(?,1) ON CONFLICT(day) DO UPDATE SET count=count+1').run(day);
        const id=randomBytes(16).toString('hex'),now=Date.now();
        db.prepare("INSERT INTO creative_proposals(id,owner,account,request_id,fingerprint,sealed,status,created,updated) VALUES(?,?,?,?,?,?,'generating',?,?)").run(id,owner,account,requestId,fingerprint,seal(JSON.stringify(proposal),scope(owner,account)),now,now);
        audit(owner,'creative_generation_started');db.exec('COMMIT');return {started:true,record:this.creative(owner,account,id)};
      }catch(error){db.exec('ROLLBACK');throw error;}
    },
    finishCreative(owner,account,id,status,proposal){
      if(!['ready','failed','uncertain'].includes(status))throw new Error('Invalid creative state');
      const row=db.prepare("UPDATE creative_proposals SET status=?,sealed=?,updated=? WHERE id=? AND owner=? AND account=? AND status IN ('generating','uncertain') RETURNING id").get(status,seal(JSON.stringify(proposal),scope(owner,account)),Date.now(),id,owner,account);
      if(row)audit(owner,'creative_generation_'+status);
      return this.creative(owner,account,id);
    },
    editCreative(owner,account,id,revision,content){
      db.exec('BEGIN IMMEDIATE');
      try{
        const current=this.creative(owner,account,id);
        if(!current||current.status!=='ready'||current.revision!==revision||this.publicationFor(owner,account,id,revision))throw new AppError(409,'Esta proposta mudou ou entrou em publicação. Reabra a versão atual.');
        const proposal={...current.proposal,content,reviewed:false};
        db.prepare('UPDATE creative_proposals SET sealed=?,revision=revision+1,updated=? WHERE id=? AND owner=? AND account=?').run(seal(JSON.stringify(proposal),scope(owner,account)),Date.now(),id,owner,account);
        audit(owner,'creative_edited');db.exec('COMMIT');return this.creative(owner,account,id);
      }catch(error){db.exec('ROLLBACK');throw error;}
    },
    workspace(owner,account){
      const row=db.prepare('SELECT * FROM workspaces WHERE owner=? AND account=?').get(owner,account);
      return row?{revision:row.revision,updated:row.updated,value:JSON.parse(open(row.sealed,scope(owner,account)))}:{revision:0,updated:null,value:defaultWorkspace()};
    },
    saveWorkspace(owner,account,value,revision){
      const sealed=seal(JSON.stringify(value),scope(owner,account));
      db.exec('BEGIN IMMEDIATE');
      try{
        const current=db.prepare('SELECT revision FROM workspaces WHERE owner=? AND account=?').get(owner,account)?.revision||0;
        if(current!==revision)throw new AppError(409,'A configuração mudou em outra janela. Atualize antes de salvar.');
        db.prepare(`INSERT INTO workspaces VALUES(?,?,?,1,?) ON CONFLICT(owner,account) DO UPDATE SET sealed=excluded.sealed,revision=workspaces.revision+1,updated=excluded.updated`).run(owner,account,sealed,Date.now());
        db.exec('COMMIT');
      }catch(error){db.exec('ROLLBACK');throw error;}
      audit(owner,'workspace_saved');return this.workspace(owner,account);
    },
    createDraft(owner,account,requestId,proposal){
      // capturedAt is server freshness metadata, not part of request identity.
      const {capturedAt,...identity}=proposal,fingerprint=hash(JSON.stringify(identity));
      const existing=db.prepare('SELECT * FROM drafts WHERE owner=? AND account=? AND request_id=?').get(owner,account,requestId);
      if(existing){if(existing.fingerprint!==fingerprint)throw new AppError(409,'Esta solicitação já foi usada para outro ajuste.');return draftRow(existing);}
      const id=randomBytes(16).toString('hex'),now=Date.now();
      db.prepare('INSERT INTO drafts(id,owner,account,request_id,fingerprint,sealed,created,updated) VALUES(?,?,?,?,?,?,?,?)').run(id,owner,account,requestId,fingerprint,seal(JSON.stringify(proposal),scope(owner,account)),now,now);
      audit(owner,'draft_created');return this.draft(owner,account,id);
    },
    draft(owner,account,id){return draftRow(db.prepare('SELECT * FROM drafts WHERE id=? AND owner=? AND account=?').get(id,owner,account));},
    editDraft(owner,account,id,revision,proposal){
      db.exec('BEGIN IMMEDIATE');
      try{
        const current=this.draft(owner,account,id);
        if(!current||current.status!=='draft'||current.revision!==revision||this.execution(owner,account,id))throw new AppError(409,'O rascunho mudou ou já entrou em execução. Reabra a revisão atual.');
        for(const key of ['kind','level','assetId','period'])if(proposal[key]!==current.proposal[key])throw new AppError(400,'A edição não pode trocar o item ou o período da proposta.');
        db.prepare('UPDATE drafts SET sealed=?,revision=revision+1,updated=? WHERE id=? AND owner=? AND account=?').run(seal(JSON.stringify(proposal),scope(owner,account)),Date.now(),id,owner,account);
        audit(owner,'draft_edited');db.exec('COMMIT');
      }catch(error){db.exec('ROLLBACK');throw error;}
      return this.draft(owner,account,id);
    },
    drafts(owner,account){return db.prepare('SELECT * FROM drafts WHERE owner=? AND account=? ORDER BY created DESC LIMIT 100').all(owner,account).map(draftRow);},
    execution(owner,account,id){
      const row=db.prepare('SELECT * FROM executions WHERE owner=? AND account=? AND draft_id=?').get(owner,account,id);
      return row?{draftId:row.draft_id,approvedRevision:row.approved_revision,status:row.status,result:JSON.parse(row.result),created:row.created,updated:row.updated}:null;
    },
    budgetObservations(owner,account,id){
      const row=db.prepare('SELECT sealed FROM budget_observations WHERE owner=? AND account=? AND draft_id=?').get(owner,account,id);
      return row?JSON.parse(open(row.sealed,scope(owner,account))):[];
    },
    observeBudget(owner,account,id,snapshot){
      if(this.execution(owner,account,id)?.status!=='succeeded')throw new AppError(409,'Ajuste não confirmado nesta conta.');
      const observations=[snapshot,...this.budgetObservations(owner,account,id).filter(s=>s.start!==snapshot.start||s.end!==snapshot.end)].slice(0,30);
      db.prepare('INSERT INTO budget_observations VALUES(?,?,?,?) ON CONFLICT(draft_id,owner,account) DO UPDATE SET sealed=excluded.sealed').run(id,owner,account,seal(JSON.stringify(observations),scope(owner,account)));
      return observations;
    },
    beginExecution(owner,account,id,revision){
      db.exec('BEGIN IMMEDIATE');
      try{
        const previous=this.execution(owner,account,id);
        if(previous){if(previous.approvedRevision!==revision)throw new AppError(409,'A versão confirmada não corresponde à operação.');db.exec('COMMIT');return {started:false};}
        const row=db.prepare("UPDATE drafts SET status='checking',updated=? WHERE id=? AND owner=? AND account=? AND revision=? AND status='draft' RETURNING id").get(Date.now(),id,owner,account,revision);
        if(!row)throw new AppError(409,'Este rascunho mudou ou não pode mais ser executado.');
        db.prepare("INSERT INTO executions(draft_id,owner,account,approved_revision,status,created,updated) VALUES(?,?,?,?,'checking',?,?)").run(id,owner,account,revision,Date.now(),Date.now());
        audit(owner,'budget_execution_confirmed');db.exec('COMMIT');return {started:true};
      }catch(error){db.exec('ROLLBACK');throw error;}
    },
    markSending(owner,account,id){
      db.exec('BEGIN IMMEDIATE');
      try{
        const draft=this.draft(owner,account,id);
        if(draft?.proposal.level==='campaign'&&db.prepare("SELECT id FROM automation_actions WHERE account=? AND asset_id=? AND status IN ('sending','uncertain')").get(account,draft.proposal.assetId))throw new AppError(409,'Há um ajuste automático sem confirmação nesta campanha. Verifique-o antes de enviar outro.');
        const row=db.prepare("UPDATE executions SET status='sending',updated=? WHERE draft_id=? AND owner=? AND account=? AND status='checking' RETURNING draft_id").get(Date.now(),id,owner,account);
        if(row)db.prepare("UPDATE drafts SET status='sending',updated=? WHERE id=? AND owner=? AND account=?").run(Date.now(),id,owner,account);
        db.exec('COMMIT');return Boolean(row);
      }catch(error){db.exec('ROLLBACK');throw error;}
    },
    finishExecution(owner,account,id,status,result,expected){
      if(!['succeeded','failed','uncertain'].includes(status)||!Array.isArray(expected)||!expected.length)throw new Error('Invalid execution transition');
      const marks=expected.map(()=>'?').join(',');
      db.exec('BEGIN IMMEDIATE');
      try{
        const row=db.prepare(`UPDATE executions SET status=?,result=?,updated=? WHERE draft_id=? AND owner=? AND account=? AND status IN (${marks}) RETURNING draft_id`).get(status,JSON.stringify(result),Date.now(),id,owner,account,...expected);
        if(row){db.prepare('UPDATE drafts SET status=?,updated=? WHERE id=? AND owner=? AND account=?').run(status,Date.now(),id,owner,account);audit(owner,'budget_execution_'+status);}
        db.exec('COMMIT');return Boolean(row);
      }catch(error){db.exec('ROLLBACK');throw error;}
    },
    cancelDraft(owner,account,id,revision){
      const row=db.prepare("UPDATE drafts SET status='cancelled',revision=revision+1,updated=? WHERE id=? AND owner=? AND account=? AND revision=? AND status='draft' RETURNING id").get(Date.now(),id,owner,account,revision);
      if(!row)throw new AppError(409,'O rascunho mudou ou não está disponível. Atualize antes de continuar.');
      audit(owner,'draft_cancelled');return this.draft(owner,account,id);
    },
    begin(owner, nonce) {
      const id = randomBytes(32).toString('base64url');
      db.prepare('DELETE FROM states WHERE expires < ? OR owner = ?').run(Date.now(), owner);
      db.prepare('INSERT INTO states VALUES(?,?,?,?)').run(hash(id), owner, hash(nonce), Date.now() + 600_000);
      return id;
    },
    consume(id, nonce) {
      if (!id || !nonce) return null;
      return db.prepare('DELETE FROM states WHERE id = ? AND nonce = ? AND expires > ? RETURNING owner').get(hash(id), hash(nonce), Date.now())?.owner || null;
    },
    save(owner, metaUser, token, expires) {
      db.prepare(`INSERT INTO connections VALUES(?,?,?,?,NULL,?) ON CONFLICT(owner) DO UPDATE SET meta_user=excluded.meta_user,sealed=excluded.sealed,expires=excluded.expires,account=NULL,created=excluded.created`).run(owner, metaUser, seal(token, owner), expires, Date.now());
      audit(owner, 'connected');
    },
    get(owner) {
      const row = db.prepare('SELECT * FROM connections WHERE owner = ?').get(owner);
      return row ? { ...row, token: open(row.sealed, owner) } : null;
    },
    select(owner, account) { db.prepare('UPDATE connections SET account = ? WHERE owner = ?').run(account, owner); audit(owner, 'account_selected'); },
    remove(owner) { db.prepare('DELETE FROM connections WHERE owner = ?').run(owner); db.prepare('DELETE FROM states WHERE owner = ?').run(owner); purgeWorkspace(owner); audit(owner, 'disconnected'); },
    removeMetaUser(id) {
      const rows = db.prepare('DELETE FROM connections WHERE meta_user = ? RETURNING owner').all(id);
      for (const row of rows) { db.prepare('DELETE FROM states WHERE owner = ?').run(row.owner); purgeWorkspace(row.owner); audit(row.owner, 'meta_deauthorized'); }
    },
    rate(owner,readOnly=false) {
      const bucket=owner+(readOnly?':read':':write');
      const minute = Math.floor(Date.now() / 60_000);
      db.prepare('DELETE FROM rates WHERE minute < ?').run(minute - 1);
      const row = db.prepare('INSERT INTO rates VALUES(?,?,1) ON CONFLICT(owner,minute) DO UPDATE SET count=count+1 RETURNING count').get(bucket, minute);
      return row.count <= (readOnly?180:30);
    }
  };
}

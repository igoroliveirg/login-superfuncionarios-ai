import {randomUUID} from 'node:crypto';
import {AppError} from './meta.mjs';

export function automationStore(db,seal,open){
  db.exec(`CREATE TABLE IF NOT EXISTS automations(owner TEXT NOT NULL,account TEXT NOT NULL,id TEXT PRIMARY KEY,revision INTEGER NOT NULL,status TEXT NOT NULL,next_at INTEGER NOT NULL,sealed TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS automation_runs(id TEXT PRIMARY KEY,rule_id TEXT NOT NULL,owner TEXT NOT NULL,account TEXT NOT NULL,revision INTEGER NOT NULL,scheduled_at INTEGER NOT NULL,started_at INTEGER NOT NULL,status TEXT NOT NULL,sealed TEXT NOT NULL,UNIQUE(rule_id,scheduled_at));
    CREATE INDEX IF NOT EXISTS automation_due ON automations(status,next_at);
    CREATE TRIGGER IF NOT EXISTS purge_automations AFTER DELETE ON connections BEGIN DELETE FROM automation_runs WHERE owner=OLD.owner; DELETE FROM automations WHERE owner=OLD.owner; END;`);
  const scope=(o,a)=>o+'|'+a;
  db.exec(`CREATE TABLE IF NOT EXISTS automation_actions(id TEXT PRIMARY KEY,run_id TEXT NOT NULL,rule_id TEXT NOT NULL,owner TEXT NOT NULL,account TEXT NOT NULL,asset_id TEXT NOT NULL,status TEXT NOT NULL,sealed TEXT NOT NULL,created INTEGER NOT NULL,UNIQUE(run_id,asset_id));
    CREATE UNIQUE INDEX IF NOT EXISTS automation_asset_pending ON automation_actions(owner,account,asset_id) WHERE status IN ('sending','uncertain');
    CREATE UNIQUE INDEX IF NOT EXISTS automation_account_asset_pending ON automation_actions(account,asset_id) WHERE status IN ('sending','uncertain');
    CREATE TABLE IF NOT EXISTS automation_versions(rule_id TEXT NOT NULL,owner TEXT NOT NULL,account TEXT NOT NULL,revision INTEGER NOT NULL,sealed TEXT NOT NULL,PRIMARY KEY(rule_id,revision));
    CREATE TRIGGER IF NOT EXISTS purge_automation_actions AFTER DELETE ON connections BEGIN DELETE FROM automation_actions WHERE owner=OLD.owner; DELETE FROM automation_versions WHERE owner=OLD.owner; END;`);
  db.exec(`CREATE TABLE IF NOT EXISTS automation_ai_reservations(run_id TEXT PRIMARY KEY,owner TEXT NOT NULL,account TEXT NOT NULL,audit_id TEXT NOT NULL,created INTEGER NOT NULL);
    CREATE TRIGGER IF NOT EXISTS purge_automation_ai AFTER DELETE ON connections BEGIN DELETE FROM automation_ai_reservations WHERE owner=OLD.owner; END;`);
  const decode=r=>r?{id:r.id,revision:r.revision,status:r.status,nextAt:r.next_at,value:JSON.parse(open(r.sealed,scope(r.owner,r.account)))}:null;
  const transaction=fn=>{db.exec('BEGIN IMMEDIATE');try{const value=fn();db.exec('COMMIT');return value;}catch(e){db.exec('ROLLBACK');throw e;}};
  return {
    automations(owner,account){return db.prepare('SELECT * FROM automations WHERE owner=? AND account=? ORDER BY rowid DESC').all(owner,account).map(decode);},
    automation(owner,account,id){return decode(db.prepare('SELECT * FROM automations WHERE owner=? AND account=? AND id=?').get(owner,account,id));},
    editAutomation(owner,account,id,revision,value,now=Date.now()){
      return transaction(()=>{
        const r=this.automation(owner,account,id);if(!r||r.revision!==revision)throw new AppError(409,'A rotina mudou. Atualize a página.');
        const used=r.value.totalChangeMinor||0;
        if(value.budget&&value.budget.maxTotalChangeMinor<used)throw new AppError(400,'O teto acumulado não pode ser menor que o valor já reservado.');
        const totalChangeCurrency=r.value.totalChangeCurrency||r.value.budget?.currency;
        if(used&&value.budget&&value.budget.currency!==totalChangeCurrency)throw new AppError(400,'Não é possível trocar a moeda de valores já reservados.');
        db.prepare('INSERT OR IGNORE INTO automation_versions VALUES(?,?,?,?,?)').run(id,owner,account,r.revision,seal(JSON.stringify(r),scope(owner,account)));
        if(value.action==='audit'&&value.maxAiCalls<(r.value.aiCalls||0))throw new AppError(400,'O limite de IA não pode ser menor que as chamadas já reservadas.');
        const updated={...value,createdAt:r.value.createdAt,editedAt:now,runCount:r.value.runCount,aiCalls:r.value.aiCalls||0,totalChangeMinor:used,...(totalChangeCurrency?{totalChangeCurrency}:{})};
        db.prepare("UPDATE automations SET revision=revision+1,status='suspended',sealed=? WHERE id=?").run(seal(JSON.stringify(updated),scope(owner,account)),id);
        return this.automation(owner,account,id);
      });
    },
    automationVersions(owner,account,id){return db.prepare('SELECT * FROM automation_versions WHERE owner=? AND account=? AND rule_id=? ORDER BY revision DESC LIMIT 100').all(owner,account,id).map(r=>JSON.parse(open(r.sealed,scope(owner,account))));},
    reserveAutomationAi(run,auditId,token,credentialRevision,now=Date.now()){
      return transaction(()=>{
        if(!this.automationStillAuthorized(run))throw new AppError(409,'Rotina suspensa ou alterada.');
        const r=this.automation(run.owner,run.account,run.rule.id),c=this.get(run.owner),ai=this.aiCredential(run.owner);
        if(r.value.action!=='audit'||!c||c.token!==token||c.account!==run.account||c.expires<=now||!ai||ai.revision!==credentialRevision||r.value.authorization?.credentialRevision!==credentialRevision)throw new AppError(409,'A chave ou conexão autorizada mudou.');
        if((r.value.aiCalls||0)>=r.value.maxAiCalls)throw new AppError(429,'Limite de chamadas de IA desta rotina atingido.');
        db.prepare('INSERT INTO automation_ai_reservations VALUES(?,?,?,?,?)').run(run.id,run.owner,run.account,auditId,now);
        db.prepare('UPDATE automations SET sealed=? WHERE id=?').run(seal(JSON.stringify({...r.value,aiCalls:(r.value.aiCalls||0)+1}),scope(run.owner,run.account)),r.id);
      });
    },
    reserveAutomationAction(run,assetId,beforeMinor,afterMinor,currency,now=Date.now(),token){
      return transaction(()=>{
        if(!this.automationStillAuthorized(run))throw new AppError(409,'A autorização foi suspensa ou alterada.');
        const connection=this.get(run.owner);if(!token||!connection||connection.token!==token||connection.account!==run.account||connection.expires<=now)throw new AppError(409,'A conexão foi revogada ou alterada.');
        const r=this.automation(run.owner,run.account,run.rule.id),b=r.value.budget,delta=Math.abs(afterMinor-beforeMinor);
        if(b&&afterMinor!==Math.round(beforeMinor*(1+b.percent/100)))throw new AppError(409,'Percentual fora da autorização.');
        if(r.value.action!=='budget'||!r.value.campaignIds.includes(assetId)||!b||currency!==b.currency||![beforeMinor,afterMinor,delta].every(Number.isSafeInteger)||afterMinor<1||afterMinor>b.maxDailyMinor||delta<1||delta>b.maxChangeMinor||(r.value.totalChangeMinor||0)+delta>b.maxTotalChangeMinor)throw new AppError(409,'O ajuste ultrapassa a autorização ou seus tetos.');
        if(db.prepare("SELECT id FROM automation_actions WHERE account=? AND asset_id=? AND status IN ('sending','uncertain')").get(run.account,assetId))throw new AppError(409,'Há um ajuste sem confirmação para esta campanha.');
        const pending=db.prepare("SELECT d.sealed,e.owner FROM executions e JOIN drafts d ON d.id=e.draft_id WHERE e.account=? AND e.status IN ('sending','uncertain')").all(run.account);
        if(pending.some(p=>{const v=JSON.parse(open(p.sealed,scope(p.owner,run.account)));return v.level==='campaign'&&v.assetId===assetId;}))throw new AppError(409,'Há um ajuste manual sem confirmação nesta campanha.');
        const id=randomUUID(),value={beforeMinor,afterMinor,currency,delta,revision:run.rule.revision};
        db.prepare("INSERT INTO automation_actions VALUES(?,?,?,?,?,?,'sending',?,?)").run(id,run.id,run.rule.id,run.owner,run.account,assetId,seal(JSON.stringify(value),scope(run.owner,run.account)),now);
        db.prepare('UPDATE automations SET sealed=? WHERE id=?').run(seal(JSON.stringify({...r.value,totalChangeMinor:(r.value.totalChangeMinor||0)+delta,totalChangeCurrency:currency}),scope(run.owner,run.account)),r.id);
        return {id,assetId,...value};
      });
    },
    finishAutomationAction(owner,account,id,status,result){
      if(!['verified','uncertain'].includes(status))throw new Error('Invalid automation action status');
      return transaction(()=>{
        const row=db.prepare("SELECT * FROM automation_actions WHERE owner=? AND account=? AND id=? AND status IN ('sending','uncertain')").get(owner,account,id);if(!row)return false;
        db.prepare('UPDATE automation_actions SET status=?,sealed=? WHERE id=?').run(status,seal(JSON.stringify({...JSON.parse(open(row.sealed,scope(owner,account))),...result}),scope(owner,account)),id);return true;
      });
    },
    automationActions(owner,account,id){return db.prepare("SELECT * FROM automation_actions WHERE owner=? AND account=? AND rule_id=? ORDER BY CASE WHEN status IN ('sending','uncertain') THEN 0 ELSE 1 END,created DESC,rowid DESC LIMIT 100").all(owner,account,id).map(r=>({id:r.id,runId:r.run_id,assetId:r.asset_id,status:r.status,created:r.created,...JSON.parse(open(r.sealed,scope(owner,account)))}));},
    createAutomation(owner,account,value,now=Date.now()){
      return transaction(()=>{
        if(db.prepare('SELECT count(*) AS n FROM automations WHERE owner=? AND account=?').get(owner,account).n>=50)throw new AppError(422,'Limite de 50 rotinas por conta.');
        const id=randomUUID();db.prepare('INSERT INTO automations VALUES(?,?,?,1,?,?,?)').run(owner,account,id,'suspended',now,seal(JSON.stringify({...value,createdAt:now,runCount:0}),scope(owner,account)));
        return this.automation(owner,account,id);
      });
    },
    setAutomationStatus(owner,account,id,revision,status,now=Date.now(),credentialRevision){
      if(!['active','suspended'].includes(status))throw new AppError(400,'Estado inválido.');
      return transaction(()=>{
        const r=this.automation(owner,account,id);if(!r||r.revision!==revision)throw new AppError(409,'A rotina mudou. Atualize a página.');
        if(status==='active'&&r.value.runCount>=r.value.maxRuns)throw new AppError(409,'O limite de execuções foi atingido. Crie uma nova autorização.');
        const last=db.prepare('SELECT max(scheduled_at) AS at FROM automation_runs WHERE rule_id=?').get(id).at;
        if(status==='active'&&r.value.action==='audit'&&(!credentialRevision||this.aiCredential(owner)?.revision!==credentialRevision))throw new AppError(409,'Autorize uma chave OpenAI própria válida.');
        const value={...r.value,authorization:status==='active'?{at:now,revision:revision+1,...(r.value.action==='audit'?{credentialRevision}:{})}:null};
        db.prepare('UPDATE automations SET revision=revision+1,status=?,next_at=?,sealed=? WHERE id=?').run(status,status==='active'?Math.max(now,(last??-1)+1):r.nextAt,seal(JSON.stringify(value),scope(owner,account)),id);
        return this.automation(owner,account,id);
      });
    },
    claimAutomation(now=Date.now()){
      return transaction(()=>{
        // A lost worker is never replayed. Keep its occurrence visible and block its schedule.
        const stale=db.prepare("SELECT * FROM automation_runs WHERE status='running' AND started_at<?").all(now-300000);
        for(const run of stale){
          db.prepare("UPDATE automation_runs SET status='interrupted',sealed=? WHERE id=?").run(seal(JSON.stringify({...JSON.parse(open(run.sealed,scope(run.owner,run.account))),message:'Processo interrompido; esta ocorrência não foi repetida.'}),scope(run.owner,run.account)),run.id);
          db.prepare("UPDATE automations SET status='blocked',revision=revision+1 WHERE id=? AND status='active' AND revision=?").run(run.rule_id,run.revision);
        }
        const raw=db.prepare("SELECT * FROM automations WHERE status='active' AND next_at<=? AND NOT EXISTS(SELECT 1 FROM automation_runs WHERE rule_id=automations.id AND status='running') ORDER BY next_at LIMIT 1").get(now);
        if(!raw)return null;const rule=decode(raw),id=randomUUID();
        db.prepare("INSERT INTO automation_runs VALUES(?,?,?,?,?,?,?,'running',?)").run(id,rule.id,raw.owner,raw.account,rule.revision,rule.nextAt,now,seal(JSON.stringify({authorizedRule:rule.value}),scope(raw.owner,raw.account)));
        const value={...rule.value,runCount:rule.value.runCount+1};
        // Missed intervals collapse into one run, avoiding catch-up bursts after downtime.
        db.prepare('UPDATE automations SET next_at=?,sealed=? WHERE id=?').run(now+value.intervalMinutes*60000,seal(JSON.stringify(value),scope(raw.owner,raw.account)),rule.id);
        return {id,owner:raw.owner,account:raw.account,rule:{...rule,value}};
      });
    },
    automationStillAuthorized(run){
      const row=db.prepare('SELECT status,revision FROM automations WHERE id=? AND owner=? AND account=?').get(run.rule.id,run.owner,run.account);
      const occurrence=db.prepare('SELECT status FROM automation_runs WHERE id=?').get(run.id);
      return row?.status==='active'&&row.revision===run.rule.revision&&occurrence?.status==='running';
    },
    finishAutomation(run,status,result,now=Date.now()){
      return transaction(()=>{
        const live=this.automationStillAuthorized(run);
        const finalStatus=live?status:'cancelled';
        const finalResult=live?result:{message:'Autorização suspensa ou alterada antes da conclusão.'};
        const existing=db.prepare('SELECT sealed FROM automation_runs WHERE id=?').get(run.id);if(!existing)return false;
        const snapshot=JSON.parse(open(existing.sealed,scope(run.owner,run.account)));
        const changed=db.prepare("UPDATE automation_runs SET status=?,sealed=? WHERE id=? AND status='running'").run(finalStatus,seal(JSON.stringify({...snapshot,...finalResult,finishedAt:now}),scope(run.owner,run.account)),run.id);
        if(!changed.changes)return false;
        if(live&&(status==='blocked'||run.rule.value.runCount>=run.rule.value.maxRuns))db.prepare('UPDATE automations SET status=?,revision=revision+1 WHERE id=? AND revision=?').run(status==='blocked'?'blocked':'completed',run.rule.id,run.rule.revision);
        return true;
      });
    },
    automationRuns(owner,account,id){return db.prepare('SELECT * FROM automation_runs WHERE owner=? AND account=? AND rule_id=? ORDER BY started_at DESC,rowid DESC LIMIT 100').all(owner,account,id).map(r=>({id:r.id,revision:r.revision,status:r.status,scheduledAt:r.scheduled_at,startedAt:r.started_at,...JSON.parse(open(r.sealed,scope(owner,account)))}));}
  };
}

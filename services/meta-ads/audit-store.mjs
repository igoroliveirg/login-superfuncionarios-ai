import {randomUUID} from 'node:crypto';
import {AppError} from './meta.mjs';
export function auditStore(db,seal,open){
  db.exec(`CREATE TABLE IF NOT EXISTS campaign_audits(owner TEXT NOT NULL,account TEXT NOT NULL,id TEXT PRIMARY KEY,fingerprint TEXT NOT NULL,status TEXT NOT NULL,created INTEGER NOT NULL,sealed TEXT NOT NULL,UNIQUE(owner,account,fingerprint));
    CREATE TRIGGER IF NOT EXISTS purge_campaign_audits AFTER DELETE ON connections BEGIN DELETE FROM campaign_audits WHERE owner=OLD.owner; END;`);
  const scope=(o,a)=>o+'|'+a;
  const decode=r=>r?{id:r.id,status:r.status,created:r.created,...JSON.parse(open(r.sealed,scope(r.owner,r.account)))}:null;
  return {
    abandonCampaignAudit(owner,account,id){db.prepare("DELETE FROM campaign_audits WHERE owner=? AND account=? AND id=? AND status='generating'").run(owner,account,id);},
    campaignAudits(owner,account){return db.prepare('SELECT * FROM campaign_audits WHERE owner=? AND account=? ORDER BY created DESC,rowid DESC LIMIT 50').all(owner,account).map(decode);},
    claimCampaignAudit(owner,account,fingerprint,snapshot,now=Date.now()){
      db.exec('BEGIN IMMEDIATE');try{
        const previous=db.prepare('SELECT * FROM campaign_audits WHERE owner=? AND account=? AND fingerprint=?').get(owner,account,fingerprint);
        if(previous){db.exec('COMMIT');return {started:false,audit:decode(previous)};}
        if(db.prepare('SELECT count(*) AS n FROM campaign_audits WHERE owner=? AND account=?').get(owner,account).n>=500)throw new AppError(422,'Limite de 500 análises nesta conta.');
        const id=randomUUID(),value={snapshot,model:'gpt-4.1-mini',version:1,billing:'user_openai'};
        db.prepare("INSERT INTO campaign_audits VALUES(?,?,?,?,'generating',?,?)").run(owner,account,id,fingerprint,now,seal(JSON.stringify(value),scope(owner,account)));
        db.exec('COMMIT');return {started:true,audit:{id,status:'generating',created:now,...value}};
      }catch(e){db.exec('ROLLBACK');throw e;}
    },
    finishCampaignAudit(owner,account,id,status,result){
      if(!['ready','uncertain'].includes(status))throw new Error('Invalid audit status');
      const r=db.prepare('SELECT * FROM campaign_audits WHERE owner=? AND account=? AND id=?').get(owner,account,id);if(!r)return null;
      db.prepare("UPDATE campaign_audits SET status=?,sealed=? WHERE id=? AND status='generating'").run(status,seal(JSON.stringify({...JSON.parse(open(r.sealed,scope(owner,account))),...result}),scope(owner,account)),id);
      return decode(db.prepare('SELECT * FROM campaign_audits WHERE id=?').get(id));
    }
  };
}

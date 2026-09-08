import {randomUUID} from 'node:crypto';
import {AppError} from './meta.mjs';
export function creativeTagStore(db,seal,open){
  db.exec(`CREATE TABLE IF NOT EXISTS creative_annotations(owner TEXT NOT NULL,account TEXT NOT NULL,subject TEXT NOT NULL,revision INTEGER NOT NULL,sealed TEXT NOT NULL,PRIMARY KEY(owner,account,subject));
    CREATE TABLE IF NOT EXISTS creative_tag_requests(id TEXT PRIMARY KEY,owner TEXT NOT NULL,account TEXT NOT NULL,subject TEXT NOT NULL,signature TEXT NOT NULL,status TEXT NOT NULL,sealed TEXT NOT NULL,UNIQUE(owner,account,subject,signature));
    CREATE TRIGGER IF NOT EXISTS purge_creative_tags AFTER DELETE ON connections BEGIN DELETE FROM creative_annotations WHERE owner=OLD.owner; DELETE FROM creative_tag_requests WHERE owner=OLD.owner; END;`);
  const scope=(o,a)=>o+'|'+a;
  return {
    creativeAnnotation(owner,account,subject){const r=db.prepare('SELECT * FROM creative_annotations WHERE owner=? AND account=? AND subject=?').get(owner,account,subject);return r?{revision:r.revision,value:JSON.parse(open(r.sealed,scope(owner,account)))}:null;},
    saveCreativeAnnotation(owner,account,source,revision,patch){
      db.exec('BEGIN IMMEDIATE');try{
        const current=this.creativeAnnotation(owner,account,source.subject);if((current?.revision||0)!==revision)throw new AppError(409,'A classificação mudou. Reabra a peça antes de salvar.');
        const history=[...(current?.value.history||[]),...(current?[{revision:current.revision,source:current.value.source,manual:current.value.manual,suggestion:current.value.suggestion,at:Date.now()}]:[])].slice(-20);
        const same=current?.value.source.signature===source.signature;
        const value={source,manual:same?current.value.manual:null,suggestion:same?current.value.suggestion:null,...patch,history};
        db.prepare('INSERT INTO creative_annotations VALUES(?,?,?,?,?) ON CONFLICT(owner,account,subject) DO UPDATE SET revision=excluded.revision,sealed=excluded.sealed').run(owner,account,source.subject,revision+1,seal(JSON.stringify(value),scope(owner,account)));
        db.exec('COMMIT');return {revision:revision+1,value};
      }catch(e){db.exec('ROLLBACK');throw e;}
    },
    claimTagSuggestion(owner,account,source){
      const signature=source.signature+':gpt-4.1-mini:1';
      db.exec('BEGIN IMMEDIATE');try{
        const old=db.prepare('SELECT * FROM creative_tag_requests WHERE owner=? AND account=? AND subject=? AND signature=?').get(owner,account,source.subject,signature);
        if(old){db.exec('COMMIT');return {started:false,id:old.id,status:old.status,value:JSON.parse(open(old.sealed,scope(owner,account)))};}
        if(db.prepare('SELECT count(*) AS n FROM creative_tag_requests WHERE owner=? AND account=?').get(owner,account).n>=1000)throw new AppError(422,'Limite de sugestões nesta conta atingido.');
        const id=randomUUID();db.prepare("INSERT INTO creative_tag_requests VALUES(?,?,?,?,?,'generating',?)").run(id,owner,account,source.subject,signature,seal('{}',scope(owner,account)));db.exec('COMMIT');return {id,started:true};
      }catch(e){db.exec('ROLLBACK');throw e;}
    },
    finishTagSuggestion(owner,account,id,status,value){db.prepare("UPDATE creative_tag_requests SET status=?,sealed=? WHERE owner=? AND account=? AND id=? AND status='generating'").run(status,seal(JSON.stringify(value),scope(owner,account)),owner,account,id);}
  };
}

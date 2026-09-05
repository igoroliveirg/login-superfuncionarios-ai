import {createHash} from 'node:crypto';
export function recommendationIdentity(item,contextRevision){return createHash('sha256').update(JSON.stringify({version:1,contextRevision,item})).digest('hex');}
export function recommendationStore(db,{seal,open,scope}){
  db.exec(`CREATE TABLE IF NOT EXISTS recommendation_snapshots(owner TEXT NOT NULL,account TEXT NOT NULL,id TEXT NOT NULL,sealed TEXT NOT NULL,created INTEGER NOT NULL,seen INTEGER NOT NULL,PRIMARY KEY(owner,account,id));
    CREATE TRIGGER IF NOT EXISTS clear_recommendation_snapshots AFTER DELETE ON connections BEGIN DELETE FROM recommendation_snapshots WHERE owner=OLD.owner; END;`);
  return {
    recommendation(owner,account,key){const row=db.prepare('SELECT * FROM recommendation_snapshots WHERE owner=? AND account=? AND id=?').get(owner,account,key);return row?{key:row.id,created:row.created,...JSON.parse(open(row.sealed,scope(owner,account)))}:null;},
    rememberRecommendations(owner,account,items,contextRevision,now=Date.now()){
      const insert=db.prepare('INSERT INTO recommendation_snapshots VALUES(?,?,?,?,?,?) ON CONFLICT(owner,account,id) DO UPDATE SET seen=excluded.seen');
      db.exec('BEGIN IMMEDIATE');try{
        const result=items.map(item=>{const key=recommendationIdentity(item,contextRevision);insert.run(owner,account,key,seal(JSON.stringify({snapshot:item,contextRevision,events:[]}),scope(owner,account)),now,now);return {...item,key};});
        db.prepare('DELETE FROM recommendation_snapshots WHERE owner=? AND account=? AND id NOT IN (SELECT id FROM recommendation_snapshots WHERE owner=? AND account=? ORDER BY seen DESC,created DESC LIMIT 500)').run(owner,account,owner,account);db.exec('COMMIT');return result;
      }catch(error){db.exec('ROLLBACK');throw error;}
    },
    recommendationHistory(owner,account){return db.prepare('SELECT * FROM recommendation_snapshots WHERE owner=? AND account=? ORDER BY seen DESC,created DESC LIMIT 100').all(owner,account).map(row=>({key:row.id,created:row.created,lastSeen:row.seen,...JSON.parse(open(row.sealed,scope(owner,account)))}));},
    decisionEvent(owner,account,key,status,reason,now=Date.now()){
      const row=db.prepare('SELECT sealed FROM recommendation_snapshots WHERE owner=? AND account=? AND id=?').get(owner,account,key);if(!row)return;
      const value=JSON.parse(open(row.sealed,scope(owner,account)));value.events=[...value.events,{status,reason,at:now}].slice(-20);
      db.prepare('UPDATE recommendation_snapshots SET sealed=? WHERE owner=? AND account=? AND id=?').run(seal(JSON.stringify(value),scope(owner,account)),owner,account,key);
    }
  };
}

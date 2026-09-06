import {DatabaseSync} from 'node:sqlite';
import {createCipheriv,createDecipheriv,randomBytes,randomUUID} from 'node:crypto';
import {chmodSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';

const OWNER_SCOPE='@owner';

export function createContentStore(filename,key){
  if(!/^[a-f0-9]{64}$/i.test(key||''))throw new Error('CONTENT_DATA_KEY must contain 32 bytes as hex');
  if(filename!==':memory:')mkdirSync(dirname(filename),{recursive:true,mode:0o700});
  const db=new DatabaseSync(filename);
  if(filename!==':memory:')chmodSync(filename,0o600);
  db.exec(`PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS content_brands(
      owner_id TEXT NOT NULL,id TEXT NOT NULL,revision INTEGER NOT NULL CHECK(revision>=1),sealed TEXT NOT NULL,
      created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL,PRIMARY KEY(owner_id,id)
    );
    CREATE TABLE IF NOT EXISTS content_brand_revisions(
      owner_id TEXT NOT NULL,brand_id TEXT NOT NULL,id TEXT NOT NULL,revision INTEGER NOT NULL CHECK(revision>=1),sealed TEXT NOT NULL,created_at INTEGER NOT NULL,
      PRIMARY KEY(owner_id,brand_id,id),UNIQUE(owner_id,brand_id,revision),
      FOREIGN KEY(owner_id,brand_id) REFERENCES content_brands(owner_id,id) ON DELETE RESTRICT
    );
    CREATE TABLE IF NOT EXISTS content_briefs(
      owner_id TEXT NOT NULL,brand_id TEXT NOT NULL,id TEXT NOT NULL,revision INTEGER NOT NULL CHECK(revision>=1),sealed TEXT NOT NULL,
      created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL,PRIMARY KEY(owner_id,brand_id,id),
      FOREIGN KEY(owner_id,brand_id) REFERENCES content_brands(owner_id,id) ON DELETE RESTRICT
    );
    CREATE TABLE IF NOT EXISTS content_items(
      owner_id TEXT NOT NULL,brand_id TEXT NOT NULL,id TEXT NOT NULL,current_sequence INTEGER NOT NULL CHECK(current_sequence>=0),
      current_revision_id TEXT,stage TEXT NOT NULL DEFAULT 'producing',created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL,PRIMARY KEY(owner_id,brand_id,id),
      FOREIGN KEY(owner_id,brand_id) REFERENCES content_brands(owner_id,id) ON DELETE RESTRICT
    );
    CREATE TABLE IF NOT EXISTS content_revisions(
      owner_id TEXT NOT NULL,brand_id TEXT NOT NULL,content_id TEXT NOT NULL,id TEXT NOT NULL,
      sequence INTEGER NOT NULL CHECK(sequence>=1),parent_revision_id TEXT,manifest_hash TEXT NOT NULL,sealed TEXT NOT NULL,created_at INTEGER NOT NULL,
      PRIMARY KEY(owner_id,brand_id,content_id,id),UNIQUE(owner_id,brand_id,id),UNIQUE(owner_id,brand_id,content_id,sequence),
      FOREIGN KEY(owner_id,brand_id,content_id) REFERENCES content_items(owner_id,brand_id,id) ON DELETE RESTRICT
    );
    CREATE TABLE IF NOT EXISTS content_requests(
      owner_id TEXT NOT NULL,brand_scope TEXT NOT NULL,operation TEXT NOT NULL,request_id TEXT NOT NULL,
      payload_hash TEXT NOT NULL,result_sealed TEXT NOT NULL,created_at INTEGER NOT NULL,
      PRIMARY KEY(owner_id,brand_scope,operation,request_id)
    );
    CREATE INDEX IF NOT EXISTS content_briefs_recent ON content_briefs(owner_id,brand_id,updated_at DESC,id);
    CREATE INDEX IF NOT EXISTS content_brand_revisions_recent ON content_brand_revisions(owner_id,brand_id,revision DESC);
    CREATE INDEX IF NOT EXISTS content_items_recent ON content_items(owner_id,brand_id,updated_at DESC,id);
    CREATE INDEX IF NOT EXISTS content_revisions_recent ON content_revisions(owner_id,brand_id,content_id,sequence DESC);
    CREATE INDEX IF NOT EXISTS content_requests_recent ON content_requests(owner_id,created_at DESC);`);
  if(!db.prepare('PRAGMA table_info(content_items)').all().some(column=>column.name==='stage'))db.exec("ALTER TABLE content_items ADD COLUMN stage TEXT NOT NULL DEFAULT 'producing'");
  if(db.prepare('PRAGMA foreign_keys').get().foreign_keys!==1){db.close();throw new Error('SQLite foreign-key enforcement is required');}
  const bytes=Buffer.from(key,'hex');
  const aad=(entity,owner,brand=OWNER_SCOPE)=>`content:v1:${entity}:${owner}:${brand}`;
  function seal(value,scope){
    const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',bytes,iv);
    cipher.setAAD(Buffer.from(scope));
    const data=Buffer.concat([cipher.update(JSON.stringify(value),'utf8'),cipher.final()]);
    return Buffer.concat([iv,cipher.getAuthTag(),data]).toString('base64');
  }
  function open(value,scope){
    const raw=Buffer.from(value,'base64'),cipher=createDecipheriv('aes-256-gcm',bytes,raw.subarray(0,12));
    cipher.setAAD(Buffer.from(scope));cipher.setAuthTag(raw.subarray(12,28));
    return JSON.parse(Buffer.concat([cipher.update(raw.subarray(28)),cipher.final()]).toString('utf8'));
  }
  function transaction(work){
    db.exec('BEGIN IMMEDIATE');
    try{const result=work();db.exec('COMMIT');return result;}catch(error){db.exec('ROLLBACK');throw error;}
  }
  const decodeBrand=row=>row?{...open(row.sealed,aad('brand',row.owner_id,row.id)),id:row.id,ownerId:row.owner_id,revision:row.revision,createdAt:row.created_at,updatedAt:row.updated_at}:null;
  const decodeBrandRevision=row=>row?{...open(row.sealed,aad('brand-revision',row.owner_id,row.brand_id)),id:row.id,ownerId:row.owner_id,brandId:row.brand_id,revision:row.revision,createdAt:row.created_at}:null;
  const decodeBrief=row=>row?{...open(row.sealed,aad('brief',row.owner_id,row.brand_id)),id:row.id,ownerId:row.owner_id,brandId:row.brand_id,revision:row.revision,createdAt:row.created_at,updatedAt:row.updated_at}:null;
  const decodeRevision=row=>row?{...open(row.sealed,aad('revision',row.owner_id,row.brand_id)),id:row.id,ownerId:row.owner_id,brandId:row.brand_id,contentId:row.content_id,sequence:row.sequence,parentRevisionId:row.parent_revision_id,manifestHash:row.manifest_hash,createdAt:row.created_at}:null;
  transaction(()=>{
    const missing=db.prepare(`SELECT b.* FROM content_brands b WHERE NOT EXISTS(SELECT 1 FROM content_brand_revisions r WHERE r.owner_id=b.owner_id AND r.brand_id=b.id AND r.revision=b.revision)`).all();
    const insert=db.prepare('INSERT INTO content_brand_revisions VALUES(?,?,?,?,?,?)');
    for(const row of missing){
      const value=open(row.sealed,aad('brand',row.owner_id,row.id));
      insert.run(row.owner_id,row.id,randomUUID(),row.revision,seal(value,aad('brand-revision',row.owner_id,row.id)),row.updated_at);
    }
  });
  return {
    transaction,
    request(owner,brand,operation,requestId){
      const row=db.prepare('SELECT * FROM content_requests WHERE owner_id=? AND brand_scope=? AND operation=? AND request_id=?').get(owner,brand||OWNER_SCOPE,operation,requestId);
      return row?{payloadHash:row.payload_hash,result:open(row.result_sealed,aad(`request:${operation}`,owner,brand||OWNER_SCOPE))}:null;
    },
    saveRequest(owner,brand,operation,requestId,payloadHash,result,createdAt){
      db.prepare('INSERT INTO content_requests VALUES(?,?,?,?,?,?,?)').run(owner,brand||OWNER_SCOPE,operation,requestId,payloadHash,seal(result,aad(`request:${operation}`,owner,brand||OWNER_SCOPE)),createdAt);
    },
    brand(owner,id){return decodeBrand(db.prepare('SELECT * FROM content_brands WHERE owner_id=? AND id=?').get(owner,id));},
    brands(owner,limit){return db.prepare('SELECT * FROM content_brands WHERE owner_id=? ORDER BY updated_at DESC,id LIMIT ?').all(owner,limit).map(decodeBrand);},
    insertBrand(owner,id,value,now){db.prepare('INSERT INTO content_brands VALUES(?,?,1,?,?,?)').run(owner,id,seal(value,aad('brand',owner,id)),now,now);},
    updateBrand(owner,id,expected,value,now){return db.prepare('UPDATE content_brands SET revision=revision+1,sealed=?,updated_at=? WHERE owner_id=? AND id=? AND revision=?').run(seal(value,aad('brand',owner,id)),now,owner,id,expected).changes;},
    insertBrandRevision(owner,brand,id,revision,value,createdAt){db.prepare('INSERT INTO content_brand_revisions VALUES(?,?,?,?,?,?)').run(owner,brand,id,revision,seal(value,aad('brand-revision',owner,brand)),createdAt);},
    brandRevision(owner,brand,id){return decodeBrandRevision(db.prepare('SELECT * FROM content_brand_revisions WHERE owner_id=? AND brand_id=? AND id=?').get(owner,brand,id));},
    brandRevisionAt(owner,brand,revision){return decodeBrandRevision(db.prepare('SELECT * FROM content_brand_revisions WHERE owner_id=? AND brand_id=? AND revision=?').get(owner,brand,revision));},
    brandRevisions(owner,brand,limit){return db.prepare('SELECT * FROM content_brand_revisions WHERE owner_id=? AND brand_id=? ORDER BY revision DESC LIMIT ?').all(owner,brand,limit).map(decodeBrandRevision);},
    brief(owner,brand,id){return decodeBrief(db.prepare('SELECT * FROM content_briefs WHERE owner_id=? AND brand_id=? AND id=?').get(owner,brand,id));},
    briefs(owner,brand,limit){return db.prepare('SELECT * FROM content_briefs WHERE owner_id=? AND brand_id=? ORDER BY updated_at DESC,id LIMIT ?').all(owner,brand,limit).map(decodeBrief);},
    insertBrief(owner,brand,id,value,now){db.prepare('INSERT INTO content_briefs VALUES(?,?,?,1,?,?,?)').run(owner,brand,id,seal(value,aad('brief',owner,brand)),now,now);},
    updateBrief(owner,brand,id,expected,value,now){return db.prepare('UPDATE content_briefs SET revision=revision+1,sealed=?,updated_at=? WHERE owner_id=? AND brand_id=? AND id=? AND revision=?').run(seal(value,aad('brief',owner,brand)),now,owner,brand,id,expected).changes;},
    item(owner,brand,id){return db.prepare('SELECT * FROM content_items WHERE owner_id=? AND brand_id=? AND id=?').get(owner,brand,id)||null;},
    items(owner,brand,limit){return db.prepare('SELECT * FROM content_items WHERE owner_id=? AND brand_id=? ORDER BY updated_at DESC,id LIMIT ?').all(owner,brand,limit);},
    insertItem(owner,brand,id,now){db.prepare("INSERT INTO content_items(owner_id,brand_id,id,current_sequence,current_revision_id,stage,created_at,updated_at) VALUES(?,?,?,0,NULL,'producing',?,?)").run(owner,brand,id,now,now);},
    advanceItem(owner,brand,id,expected,revisionId,now){return db.prepare('UPDATE content_items SET current_sequence=current_sequence+1,current_revision_id=?,updated_at=? WHERE owner_id=? AND brand_id=? AND id=? AND current_sequence=?').run(revisionId,now,owner,brand,id,expected).changes;},
    revision(owner,brand,id){return decodeRevision(db.prepare('SELECT * FROM content_revisions WHERE owner_id=? AND brand_id=? AND id=?').get(owner,brand,id));},
    revisions(owner,brand,contentId,limit){return db.prepare('SELECT * FROM content_revisions WHERE owner_id=? AND brand_id=? AND content_id=? ORDER BY sequence DESC LIMIT ?').all(owner,brand,contentId,limit).map(decodeRevision);},
    insertRevision(owner,brand,contentId,id,sequence,parentRevisionId,manifestHash,value,now){db.prepare('INSERT INTO content_revisions VALUES(?,?,?,?,?,?,?,?,?)').run(owner,brand,contentId,id,sequence,parentRevisionId,manifestHash,seal(value,aad('revision',owner,brand)),now);},
    close(){db.close();}
  };
}

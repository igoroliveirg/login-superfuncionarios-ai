import { DatabaseSync } from 'node:sqlite';
import { createCipheriv, createDecipheriv, randomBytes, createHash } from 'node:crypto';
import { mkdirSync, chmodSync } from 'node:fs';
import { dirname } from 'node:path';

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
    CREATE TABLE IF NOT EXISTS rates (owner TEXT NOT NULL, minute INTEGER NOT NULL, count INTEGER NOT NULL, PRIMARY KEY(owner, minute));`);
  const bytes = Buffer.from(key, 'hex');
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
  return {
    close: () => db.close(),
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
    remove(owner) { db.prepare('DELETE FROM connections WHERE owner = ?').run(owner); db.prepare('DELETE FROM states WHERE owner = ?').run(owner); audit(owner, 'disconnected'); },
    removeMetaUser(id) {
      const rows = db.prepare('DELETE FROM connections WHERE meta_user = ? RETURNING owner').all(id);
      for (const row of rows) { db.prepare('DELETE FROM states WHERE owner = ?').run(row.owner); audit(row.owner, 'meta_deauthorized'); }
    },
    rate(owner) {
      const minute = Math.floor(Date.now() / 60_000);
      db.prepare('DELETE FROM rates WHERE minute < ?').run(minute - 1);
      const row = db.prepare('INSERT INTO rates VALUES(?,?,1) ON CONFLICT(owner,minute) DO UPDATE SET count=count+1 RETURNING count').get(owner, minute);
      return row.count <= 30;
    }
  };
}

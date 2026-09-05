// Uses an installed PostgreSQL 17+, isolated Unix socket and synthetic data only.
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=mkdtempSync(join(tmpdir(),'sf-meta-crm-test-')),data=join(root,'data');
const sql=fileURLToPath(new URL('./crm-database.sql',import.meta.url));
const migration=fileURLToPath(new URL('../migrations/001-commercial-snapshot.sql',import.meta.url));
let running=false,passed=false;
const run=(command,args)=>execFileSync(command,args,{encoding:'utf8',timeout:30000,stdio:['ignore','pipe','pipe']});
try{
  run('initdb',['-D',data,'--auth=trust','--encoding=UTF8','--no-locale']);
  run('pg_ctl',['-D',data,'-l',join(root,'server.log'),'-o',`-h "" -k ${root} -p 55439`,'start']);running=true;
  const args=['-X','-h',root,'-p','55439','-d','postgres','-v','ON_ERROR_STOP=1'];
  run('psql',[...args,'-v','bootstrap=1','-f',sql]);
  run('psql',[...args,'-f',migration]);
  // A second application must preserve the permission model and existing structures.
  run('psql',[...args,'-f',migration]);
  const result=run('psql',[...args,'-f',sql]);
  if(!result.includes('CRM database assertions passed'))throw Error('Missing database test completion');
  const membershipMigration=fileURLToPath(new URL('../migrations/002-worker-membership.sql',import.meta.url));
  run('psql',[...args,'-f',membershipMigration]);run('psql',[...args,'-f',membershipMigration]);
  const membership=run('psql',[...args,'-f',fileURLToPath(new URL('./member-authorization.sql',import.meta.url))]);
  if(!membership.includes('Worker membership assertions passed'))throw Error('Missing membership test completion');
  console.log('Worker membership assertions passed (revocation, role isolation, no table access).');
  passed=true;console.log('CRM database assertions passed (isolated PostgreSQL, no production access).');
}catch(error){
  console.error('CRM database tests failed. PostgreSQL tools must be installed. Synthetic test files: '+root);
  if(error.stderr)console.error(String(error.stderr));
  process.exitCode=1;
}finally{
  if(running)run('pg_ctl',['-D',data,'-m','fast','stop']);
  if(passed)rmSync(root,{recursive:true,force:true});
}

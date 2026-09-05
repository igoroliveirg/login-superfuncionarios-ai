// Read-only live diagnostic. Tokens stay inside the existing VPS container.
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const account=process.argv[2];
if(!/^act_\d+$/.test(account||''))throw new Error('Provide the explicitly authorized account ID.');
const module=readFileSync(new URL('../meta.mjs',import.meta.url)).toString('base64');
const script=`
import {DatabaseSync} from 'node:sqlite';
import {createDecipheriv} from 'node:crypto';
const {createMeta}=await import('data:text/javascript;base64,${module}');
const account=${JSON.stringify(account)};
try{
  const db=new DatabaseSync(process.env.META_DB_PATH||'/data/meta.sqlite',{readOnly:true});
  const rows=db.prepare('SELECT owner,sealed,expires FROM connections WHERE account=?').all(account);db.close();
  if(rows.length!==1)throw Error('ambiguous_connection');
  const row=rows[0];if(row.expires<=Date.now())throw Error('expired_connection');
  const raw=Buffer.from(row.sealed,'base64'),cipher=createDecipheriv('aes-256-gcm',Buffer.from(process.env.META_TOKEN_KEY,'hex'),raw.subarray(0,12));
  cipher.setAAD(Buffer.from(row.owner));cipher.setAuthTag(raw.subarray(12,28));
  const token=Buffer.concat([cipher.update(raw.subarray(28)),cipher.final()]).toString();
  const meta=createMeta({version:process.env.META_GRAPH_VERSION||'v26.0',appId:process.env.META_APP_ID,secret:process.env.META_APP_SECRET});
  const result=await meta.publicationTargets(token,account);
  console.log(JSON.stringify({account:result.account,pages:result.pages,eligibleAdsetCount:result.adsets.length,adsets:result.adsets.slice(0,12),writesPerformed:false}));
}catch(error){console.log(JSON.stringify({status:error.status||'unavailable',error:error.status?error.message:'Unable to resolve a unique valid connection.',writesPerformed:false}));process.exitCode=1;}
`;
const result=spawnSync('ssh',['imersao-ia-vps','docker','exec','-i','sf-meta-ads','node','--input-type=module'],{input:script,encoding:'utf8',timeout:90000,maxBuffer:200000});
if(result.stdout)process.stdout.write(result.stdout);
if(result.error)process.stderr.write('Read-only diagnostic did not complete.\n');
process.exitCode=result.status??1;

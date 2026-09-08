// Operator-only probe. Never copies tokens or prints upstream response bodies.
import {DatabaseSync} from 'node:sqlite';
import {createDecipheriv} from 'node:crypto';
import {createMeta} from '../meta.mjs';
const db=new DatabaseSync(process.env.META_DB_PATH,{readOnly:true});
const row=db.prepare('SELECT owner,sealed,account,expires FROM connections WHERE account = ?').get('act_1546176577031421');
if(!row||row.expires<=Date.now())throw new Error('Target account is not connected');
const raw=Buffer.from(row.sealed,'base64'),cipher=createDecipheriv('aes-256-gcm',Buffer.from(process.env.META_TOKEN_KEY,'hex'),raw.subarray(0,12));
cipher.setAAD(Buffer.from(row.owner));cipher.setAuthTag(raw.subarray(12,28));
const token=Buffer.concat([cipher.update(raw.subarray(28)),cipher.final()]).toString('utf8');db.close();
const meta=createMeta({version:process.env.META_GRAPH_VERSION,secret:process.env.META_APP_SECRET});
for(const level of process.argv.includes('--ads-only')?['ad']:['campaign','adset','ad']){
  try{const result=await meta.assets(token,row.account,'last_7d',level);console.log(JSON.stringify({level,rows:result.rows.length,spend:result.rows.reduce((s,r)=>s+r.spend,0),withImages:result.rows.filter(r=>r.creative?.image).length}));}
  catch(error){console.log(JSON.stringify({level,status:error.status||500,error:error.status?error.message:'Probe failed'}));process.exitCode=1;}
}
try{const result=await meta.daily(token,row.account,'last_7d');console.log(JSON.stringify({dailyRows:result.rows.length}));}catch(error){console.log(JSON.stringify({dailyError:error.status?error.message:'Probe failed'}));process.exitCode=1;}

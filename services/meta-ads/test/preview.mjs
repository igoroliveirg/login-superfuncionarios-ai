// Local-only visual QA fixture. Not copied to the production image.
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {createServer} from '../server.mjs';
import {createStore} from '../store.mjs';
const owner='00000000-0000-4000-8000-000000000001';
const store=createStore(':memory:',randomBytes(32).toString('hex'));
store.save(owner,'123','fixture-token',Date.now()+86400000);
store.select(owner,'act_1');
const backend=createServer({
  config:{origin:'http://127.0.0.1:4187',version:'v26.0',appId:'123',configId:'456',secret:'fixture',enabled:true,supabaseUrl:'https://auth.example.test',anon:'fixture'},store,
  fetcher:async()=>new Response(JSON.stringify({id:owner,email_confirmed_at:'2026-01-01'})),
  meta:{
    accounts:async()=>[{id:'act_1',name:'Demonstração — conta de teste',currency:'BRL',timezone:'America/Sao_Paulo'},{id:'act_2',name:'Demonstração — segunda conta',currency:'USD'}],
    overview:async()=>({empty:false,start:'2026-08-29',end:'2026-09-04',spend:1580.2,impressions:43000,clicks:1850,leads:121,roas:2.31}),
    daily:async()=>({rows:Array.from({length:7},(_,i)=>({start:'2026-08-'+(24+i),spend:120+i*32,leads:i+2,clicks:32+i*4}))}),
    assets:async(_token,_id,_period,level)=>({level,rows:['Imersão IA | Público de gestores','Últimas vagas | Remarketing','Conteúdo | Automação de atendimento','Teste sem conversões informadas'].map((name,i)=>({id:String(100+i),name,status:i===2?'PAUSED':'ACTIVE',spend:800-i*150,leads:i===3?null:12-i*4,clicks:300-i*65,ctr:1.2-i*.2,frequency:1.5+i,impressions:10000-i*1000,dailyBudget:50,creative:level==='ad'?{title:'Conheça a Imersão IA',body:'Texto de demonstração, não é um anúncio real.',image:null}:null}))})
  }
});
await new Promise(r=>backend.listen(0,'127.0.0.1',r));
http.createServer(async(req,res)=>{
  if(req.url==='/mobile'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mobile QA — synthetic fixture</title></head><body style="margin:0;background:#020812"><iframe title="Mobile fixture 390px" src="/integracoes/meta/" style="display:block;width:390px;height:720px;border:0"></iframe></body></html>');}
  if(req.url==='/assets/brand/logo-superfuncionarios-dark.png'){res.setHeader('Content-Type','image/png');return res.end(readFileSync(new URL('../../../assets/brand/logo-superfuncionarios-dark.png',import.meta.url)));}
  if(req.url==='/config.js'||req.url==='/supabase.js'){
    res.setHeader('Content-Type','application/javascript');return res.end('window.memberDb={restore:async()=>({access_token:"fixture-only"})};');
  }
  const proxy=http.request({hostname:'127.0.0.1',port:backend.address().port,path:req.url,method:req.method,headers:req.headers},up=>{const headers={...up.headers};delete headers['x-frame-options'];headers['content-security-policy']=headers['content-security-policy']?.replace("frame-ancestors 'none'","frame-ancestors 'self'");res.writeHead(up.statusCode,headers);up.pipe(res);});
  req.pipe(proxy);
}).listen(4187,'127.0.0.1',()=>console.log('Local fixture: http://127.0.0.1:4187/integracoes/meta/ (synthetic data)'));

// Local-only visual QA fixture. Not copied to the production image.
import http from 'node:http';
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
  meta:{accounts:async()=>[{id:'act_1',name:'Demonstração — conta de teste',currency:'BRL',timezone:'America/Sao_Paulo'},{id:'act_2',name:'Demonstração — segunda conta',currency:'USD'}],overview:async()=>({empty:false,start:'2026-08-29',end:'2026-09-04',spend:1580.2,impressions:43000,clicks:1850,leads:121,roas:2.31})}
});
await new Promise(r=>backend.listen(0,'127.0.0.1',r));
http.createServer(async(req,res)=>{
  if(req.url==='/config.js'||req.url==='/supabase.js'){
    res.setHeader('Content-Type','application/javascript');return res.end('window.memberDb={restore:async()=>({access_token:"fixture-only"})};');
  }
  const proxy=http.request({hostname:'127.0.0.1',port:backend.address().port,path:req.url,method:req.method,headers:req.headers},up=>{res.writeHead(up.statusCode,up.headers);up.pipe(res);});
  req.pipe(proxy);
}).listen(4187,'127.0.0.1',()=>console.log('Local fixture: http://127.0.0.1:4187/integracoes/meta/ (synthetic data)'));

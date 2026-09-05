// Isolated shell QA: real navigation markup/styles, no authentication or remote calls.
import http from 'node:http';
import {readFileSync} from 'node:fs';
const root=new URL('../../../',import.meta.url);
http.createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path.startsWith('/integracoes/meta/')){
    const proxy=http.request({hostname:'127.0.0.1',port:4191,path:req.url,method:req.method,headers:req.headers},up=>{res.writeHead(up.statusCode,up.headers);up.pipe(res);});
    proxy.on('error',()=>{res.writeHead(503);res.end('Start the ads preview on 4191.');});req.pipe(proxy);return;
  }
  if(path==='/'){
    let html=readFileSync(new URL('index.html',root),'utf8');
    html=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace('id="app" hidden','id="app"');
    html=html.replace('</head>','<style>.auth-shell{display:none!important}</style><script src="/integracoes/meta/theme.js"></script></head>');
    res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);return;
  }
  if(path==='/config.js'||path==='/supabase.js'){res.setHeader('Content-Type','application/javascript');res.end('window.memberDb={restore:async()=>({access_token:"fixture-only"})};');return;}
  if(!/^\/(styles\.css|super-ai\.css|assets\/[a-zA-Z0-9_./-]+)$/.test(path)||path.includes('..')){res.writeHead(404);res.end();return;}
  try{const data=readFileSync(new URL(path.slice(1),root));res.setHeader('Content-Type',path.endsWith('.css')?'text/css':path.endsWith('.svg')?'image/svg+xml':path.endsWith('.png')?'image/png':'application/octet-stream');res.end(data);}catch{res.writeHead(404);res.end();}
}).listen(4192,'127.0.0.1',()=>console.log('Isolated platform shell: http://127.0.0.1:4192/ — no real authentication'));

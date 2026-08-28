const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const superAI=require('../api/super-ai.js');
const kitCallback=require('../api/kit-callback.js');

const root=path.resolve(__dirname,'..');
const port=Number(process.env.PORT||4174);
const host=process.env.HOST||'127.0.0.1';
const maxBodyBytes=256*1024;
// Prefer the Responses API when a key is available. Spawning a fresh Codex CLI
// process for every turn remains a useful offline fallback, but is materially
// slower and can exceed an interactive response budget.
if(!process.env.OPENAI_API_KEY)process.env.SUPER_AI_LOCAL_CODEX||='1';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.mp4':'video/mp4'};

function loadPublicConfig(){
  if(process.env.SUPABASE_URL&&process.env.SUPABASE_ANON_KEY)return;
  const source=fs.readFileSync(path.join(root,'config.js'),'utf8');
  const url=source.match(/supabaseUrl:\s*['"]([^'"]+)['"]/);
  const key=source.match(/supabaseAnonKey:\s*['"]([^'"]+)['"]/);
  if(url)process.env.SUPABASE_URL=url[1];
  if(key)process.env.SUPABASE_ANON_KEY=key[1];
}

async function rawBody(req){
  const chunks=[];
  let size=0;
  for await(const chunk of req){
    size+=chunk.length;
    if(size>maxBodyBytes)throw new Error('BODY_TOO_LARGE');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function staticFile(req,res){
  const requestPath=decodeURIComponent(new URL(req.url,`http://${host}:${port}`).pathname);
  const relative=requestPath==='/'?'index.html':requestPath.replace(/^\/+/, '');
  const file=path.resolve(root,relative);
  if(!file.startsWith(`${root}${path.sep}`)||relative.startsWith('.')||relative.startsWith('api/')){res.writeHead(404);return res.end('Not found');}
  fs.stat(file,(error,stat)=>{
    if(error||!stat.isFile()){res.writeHead(404);return res.end('Not found');}
    res.writeHead(200,{'Content-Type':mime[path.extname(file).toLowerCase()]||'application/octet-stream','Cache-Control':'no-store'});
    fs.createReadStream(file).pipe(res);
  });
}

loadPublicConfig();
const apiHandlers=new Map([
  ['/api/super-ai',superAI],
  ['/api/kit-callback',kitCallback]
]);
const server=http.createServer(async(req,res)=>{
  try{
    const pathname=new URL(req.url,`http://${host}:${port}`).pathname;
    if(pathname==='/healthz'){
      res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
      return res.end(JSON.stringify({status:'ok'}));
    }
    const handler=apiHandlers.get(pathname);
    if(handler){
      req.body=await rawBody(req);
      res.status=code=>{res.statusCode=code;return res;};
      return await handler(req,res);
    }
    if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end('Method not allowed');}
    return staticFile(req,res);
  }catch(error){
    const status=error.message==='BODY_TOO_LARGE'?413:400;
    res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
    res.end(JSON.stringify({error:status===413?'Corpo da requisição muito grande.':'Requisição inválida.'}));
  }
});

server.listen(port,host,()=>console.log(`Area de membros: http://${host}:${port}/`));

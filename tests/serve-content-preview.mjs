// Isolated local QA: production HTTP handlers + temporary DB, external auth stub only.
import http from 'node:http';
import {readFileSync,mkdtempSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,join,extname} from 'node:path';
import {tmpdir} from 'node:os';
import {randomBytes} from 'node:crypto';
import {createServer,BASE} from '../services/meta-ads/server.mjs';
import {createStore} from '../services/meta-ads/store.mjs';
import {createContent} from '../services/meta-ads/content.mjs';
import {createContentAssets} from '../services/meta-ads/content-assets.mjs';
import {decodeContentImage} from '../services/meta-ads/content-image.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const folder=mkdtempSync(join(tmpdir(),'sf-content-preview-'));
const store=createStore(join(folder,'ads.sqlite'),randomBytes(32).toString('hex'));
const content=createContent({filename:join(folder,'content.sqlite'),key:randomBytes(32).toString('hex')});
const contentAssets=createContentAssets({filename:join(folder,'assets.sqlite'),key:randomBytes(32).toString('hex'),resolveBrand:(owner,brandId)=>content.read(owner,{kind:'brand',id:brandId}),decodeImage:decodeContentImage});
let fixtureRevision;
if(process.argv.includes('--seed')){
  const owner='11111111-1111-4111-8111-111111111111';
  const brand=content.save(owner,{kind:'brand',expectedRevision:0,requestId:'fixture-brand-001',payload:{name:'Oficina editorial QA',context:{audience:'Donos de pequenas empresas',offer:'Operação de conteúdo com IA',objective:'Ensinar aplicações práticas',tone:'Direto, com exemplos concretos',pillars:['Aplicações práticas','Bastidores','Casos reais'],cadence:'3 publicações por semana',facts:['Dados fictícios para QA local']}}});
  content.save(owner,{kind:'brief',brandId:brand.id,expectedRevision:0,requestId:'fixture-brief-001',payload:{topic:'Como usar IA para organizar pedidos',objective:'Explicar uma aplicação prática',audience:'Donos de lojas',pillar:'Aplicações práticas',sourceIds:[]}});
  const fixtureAsset=await contentAssets.upload(owner,{brandId:brand.id,requestId:'fixture-image-001',filename:'logo-superfuncionarios-dark.png',bytes:readFileSync(join(root,'assets/brand/logo-superfuncionarios-dark.png')),source:{origin:'Arquivo do projeto usado em QA isolada',author:'Equipe do projeto',date:'2026-09-06',rights:'unknown',evidence:''}});
  fixtureRevision=content.save(owner,{kind:'revision',brandId:brand.id,expectedRevision:0,requestId:'fixture-content-001',payload:{briefId:null,format:'image',caption:'Como organizar uma operação de conteúdo com IA',orderedParts:[{assetId:fixtureAsset.id,sourceAssetId:fixtureAsset.id,composition:{version:1,sourceId:fixtureAsset.id,format:'square',fit:'contain',background:'#071421',imageX:.5,imageY:.5,zoom:1,layers:[{text:'Conteúdo com direção',x:.1,y:.1,width:.8,size:50,color:'#ffffff',align:'left'}]}}],sourceIds:[],workflow:{assignee:'Marina',dueAt:'2026-09-10T14:00',blocker:'Aguardando revisão da abertura'},channel:'instagram'}});
}
const port=Number(process.env.PORT||4222),origin=`http://127.0.0.1:${port}`;
const config={origin,supabaseUrl:'https://auth.fixture.test',anon:'fixture',enabled:false,byok:false,ai:{enabled:false},images:{enabled:false},contentDataKey:randomBytes(32).toString('hex'),contentDbPath:join(folder,'runtime.sqlite')};
const fetcher=async(url,options={})=>{
  if(options.headers?.Authorization!=='Bearer fixture-member')return Response.json({},{status:401});
  if(String(url)==='https://auth.fixture.test/auth/v1/user')return Response.json({id:'11111111-1111-4111-8111-111111111111',email:'fixture@example.test',email_confirmed_at:'2026-09-06'});
  if(String(url).startsWith('https://auth.fixture.test/rest/v1/member_access?'))return Response.json([{email:'fixture@example.test'}]);
  throw new Error('Unexpected external request blocked by QA harness');
};
const api=createServer({config,store,content,contentAssets,fetcher,meta:{},membership:{configured:true,assertActive:async()=>{}}});
const files=new Set(['index.html','styles.css','super-ai.css','content.js','content.css','content-editor.js','content-editor.css','content-assist-ui.js','content-publishing-ui.js','content-publishing-ui.css','tests/content-workspace-preview.html']);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,origin).pathname;
  if(pathname.startsWith(`${BASE}/api/`)||[`${BASE}/content-composition.js`,`${BASE}/visual-composition.js`].includes(pathname))return api.emit('request',req,res);
  const relative=pathname==='/'?'tests/content-workspace-preview.html':pathname.slice(1),path=resolve(root,relative);
  const asset=path.startsWith(join(root,'assets')+'/')&&/^assets\/(brand|icons|images)\/[A-Za-z0-9_./-]+\.(css|png|webp|svg|woff2)$/.test(relative);
  if(!path.startsWith(root)||(!files.has(relative)&&!asset)){res.writeHead(404);return res.end('Not found');}
  try{res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream','Cache-Control':'no-store'});res.end(readFileSync(path));}
  catch{res.writeHead(404);res.end('Not found');}
});
server.listen(port,'127.0.0.1',async()=>{
  if(fixtureRevision){
    const due=new Date(Date.now()+86400000);due.setHours(9,0,0,0);
    const local=due.toLocaleString('sv-SE',{timeZone:'America/Sao_Paulo'}).replace(' ','T');
    await fetch(`${origin}${BASE}/api/content-schedules`,{method:'POST',headers:{Authorization:'Bearer fixture-member',Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({operation:'plan',brandId:fixtureRevision.brandId,revisionId:fixtureRevision.id,dueAtUtc:due.toISOString(),localDateTime:local,timeZone:'America/Sao_Paulo',offset:'-03:00',requestId:'fixture-plan-001'})});
  }
  console.log(`Isolated Content QA: ${origin}/`);
});
process.on('SIGTERM',()=>server.close(()=>{api.close();process.exit(0);}));

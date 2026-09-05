// Local-only visual QA fixture. Not copied to the production image.
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {createServer} from '../server.mjs';
import {createStore} from '../store.mjs';
import {defaultWorkspace} from '../workspace.mjs';
import {commercialWindow} from '../crm-source.mjs';
import {inspectMedia} from '../media.mjs';
import {audienceReport} from '../creative-audience.mjs';
const port=Number(process.env.PORT||4187);
const scenario=process.env.PREVIEW_SCENARIO||'normal';
if(!Number.isInteger(port)||port<1024||port>65535||!['normal','empty','error','slow','disconnected'].includes(scenario))throw new Error('Invalid local preview configuration');
const owner='00000000-0000-4000-8000-000000000001';
const store=createStore(':memory:',randomBytes(32).toString('hex'));
store.save(owner,'123','fixture-token',Date.now()+86400000);
store.select(owner,'act_1');
if(process.env.PREVIEW_AUDITS==='1')store.saveAiCredential(owner,{key:'sk-syntheticAuditFixtureNoRealBilling123456',textLimit:20,imageLimit:0},null);
if(scenario==='disconnected')store.remove(owner);
store.saveWorkspace(owner,'act_1',{...defaultWorkspace(),goal:'leads',targetCost:40,business:{name:'Empresa de demonstração',offer:'Imersão de teste',audience:'Gestores',tone:'Simples',destination:'https://example.test/imersao',brandNotes:'Usar apenas os materiais autorizados.'}},0);
const budgets=new Map();
const previewBytes=readFileSync(new URL('../../../assets/brand/logo-superfuncionarios-dark.png',import.meta.url));
const previewMedia=store.saveMedia(owner,'act_1',inspectMedia(previewBytes),previewBytes);
const seeded=store.beginCreative(owner,'act_1','seeded-publish-preview',{business:{name:'Empresa de demonstração'},contextRevision:1,prompt:'Teste local de publicação',content:{headline:'Teste local de publicação',body:'Prévia sintética para conferir a integração. Nenhum anúncio real será criado neste ambiente.',description:'Sem cobrança e sem veiculação.',destination:'https://example.test/imersao',rationale:'Verificar o fluxo completo de revisão.',visualBrief:'Logo oficial para a demonstração local.',claimsToVerify:[]}},5).record;
store.finishCreative(owner,'act_1',seeded.id,'ready',seeded.proposal);store.attachMedia(owner,'act_1',seeded.id,1,previewMedia.id);
const previewAds=new Map();let nextAd=500;
const previewTargets={account:{id:'act_1',name:'Demonstração — conta de teste'},pages:[{id:'20',name:'Página de demonstração',instagram:{id:'21',username:'perfil_de_teste'}}],adsets:[{id:'10',name:'Conjunto de teste — sem entrega',campaign:{name:'Campanha de demonstração'}}]};
const span=period=>{const w=commercialWindow(period,'America/Sao_Paulo');return {start:w.start,end:new Date(Date.parse(w.endExclusive+'T00:00:00Z')-86400000).toISOString().slice(0,10)};};
const backend=createServer({
  membership:{configured:true,assertActive:async()=>{}}, // Synthetic fixture only.
  config:{automations:process.env.PREVIEW_AUTOMATIONS==='1',byok:process.env.PREVIEW_BYOK==='1'||process.env.PREVIEW_AUDITS==='1',origin:`http://127.0.0.1:${port}`,version:'v26.0',appId:'123',configId:'456',secret:'fixture',enabled:true,budgetExecution:true,publication:true,supabaseUrl:'https://auth.example.test',anon:'fixture'},store,
  fetcher:async(url,options)=>{
    if(String(url).includes('api.openai.com/v1/responses')&&process.env.PREVIEW_AUDITS==='1'){
      const input=JSON.parse(options.body),snapshot=JSON.parse(input.input.at(-1).content),campaign=snapshot.campaigns[0];
      return Response.json({status:'completed',usage:{input_tokens:100,output_tokens:50},output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({findings:Number.isFinite(campaign.metrics.spend)?[{campaignId:campaign.id,metric:'spend',hypothesis:'reference',nextStep:'Conferir a referência e o período.'}]:[]})}]}]});
    }
    return Response.json(String(url).includes('/member_access')?[{email:'fixture@example.test'}]:{id:owner,email:'fixture@example.test',email_confirmed_at:'2026-01-01'});
  },
  imageProvider:{enabled:true,name:'simulação local',model:'fixture-sem-cobranca',dailyLimit:3,quality:'medium',size:'1024x1024',generate:async()=>({bytes:previewBytes,provider:'synthetic',model:'fixture-reference-only'})},
  textProvider:{enabled:true,name:'simulação local',model:'fixture-sem-cobranca',dailyLimit:5,maxOutputTokens:1024,generate:async proposal=>({provider:'synthetic',model:'fixture-sem-cobranca',content:{headline:'Proposta de demonstração',body:'Texto fictício para testar a edição de anúncios. Não é uma geração real.',description:'Confira o fluxo de revisão.',rationale:'Exemplo de hipótese para testar a interface.',visualBrief:'Foto autorizada da imersão; mídia ainda não produzida.',claimsToVerify:['Confirmar as informações antes de publicar.'],destination:proposal.business.destination}})},
  crm:{load:async({account,window})=>{
    if(account!=='act_1')throw new Error('CRM não autorizado nesta conta de demonstração.');
    return {asOf:new Date().toISOString(),catalog:[{account:'act_1',campaignId:'100',aliases:[]}],snapshot:{complete:true,currency:'BRL',contactFilterVersion:'synthetic-preview',leads:[{id:'demo-lead',created_at:window.start+'T12:00:00Z',first_utm_source:'fb',first_utm_campaign:'100',qualification_status:'qualified'}],meetings:[{id:'demo-meeting',lead_id:'demo-lead',status:'showed',starts_at:window.start+'T15:00:00Z'}],payments:[{id:'demo-payment',lead_id:'demo-lead',status:'paid',amount:1000000,paid_at:window.start+'T16:00:00Z'}]}};
  }},
  meta:{
    publicationTargets:async()=>previewTargets,
    validatePublicationTarget:async()=>previewTargets,
    uploadAdImage:async()=>previewMedia.sha256,
    createAdCreative:async()=>String(++nextAd),
    createPausedAd:async(_token,_account,value)=>{const id=String(++nextAd);previewAds.set(id,{...value,id,status:'PAUSED'});return id;},
    readPublishedAd:async(_token,_account,id)=>({...previewAds.get(id)}),
    findPublicationAd:async(_token,_account,target)=>[...previewAds.values()].find(a=>a.name===target.name)||null,
    pausePublishedAd:async(_token,_account,id)=>{previewAds.get(id).status='PAUSED';},
    deletePublishedAd:async(_token,_account,id)=>{previewAds.get(id).status='DELETED';},
    deleteUnusedCreative:async()=>{},
    readBudget:async(_token,account,_level,id)=>({currency:account==='act_1'?'BRL':'USD',dailyBudgetMinor:budgets.get(account+':'+id)??5000}),
    updateDailyBudget:async(_token,account,_level,id,value)=>{budgets.set(account+':'+id,value);},
    accounts:async()=>[{id:'act_1',name:'Demonstração — conta de teste',currency:'BRL',timezone:'America/Sao_Paulo'},{id:'act_2',name:'Demonstração — segunda conta',currency:'USD'}],
    overviewRange:async(_token,_id,range)=>({empty:false,start:range.since,end:range.until,spend:range.until===span('last_7d').end?2300:2000,impressions:34000,clicks:810,leads:24}),
    overview:async(_token,_id,period)=>({empty:false,...span(period),spend:1580.2,impressions:43000,clicks:1850,leads:121,roas:2.31}),
    daily:async(_token,_id,period)=>({rows:Array.from({length:period==='yesterday'?1:period==='last_30d'?30:7},(_,i)=>({start:new Date(Date.parse(span(period).start+'T00:00:00Z')+i*86400000).toISOString().slice(0,10),spend:120+i*32,leads:i+2,clicks:32+i*4}))}),
    creativeDelivery:async(_token,_id,period,adId)=>({adId,period,fetchedAt:new Date().toISOString(),audience:{status:'ready',data:audienceReport({id:'10',name:'Público de demonstração',targeting:adId==='100'?{age_min:25,age_max:60,geo_locations:{countries:['BR'],regions:[{key:'example',name:'São Paulo'}]},custom_audiences:[{id:'30',name:'Visitantes — demonstração'}],excluded_custom_audiences:[{id:'31',name:'Compradores — demonstração'}],flexible_spec:[{interests:[{id:'32',name:'Tecnologia — demonstração'}]}]}:null})},video:{status:'ready',data:{available:adId==='100',plays:1000,averageSeconds:12,milestones:[25,50,75,100].map((percent,i)=>({percent,count:800-i*200,shareOfPlays:80-i*20}))}},placements:{status:'ready',data:[{platform:'instagram',position:'reels',spend:500,impressions:6000,clicks:200},{platform:'facebook',position:'feed',spend:300,impressions:4000,clicks:100}]}}),
    assets:async(_token,_id,_period,level)=>({level,rows:['Imersão IA | Público de gestores','Últimas vagas | Remarketing','Conteúdo | Automação de atendimento','Teste sem conversões informadas'].map((name,i)=>({id:String(100+i),...span(_period),name,objective:'OUTCOME_LEADS',campaignId:level==='ad'?String(100+i):null,status:i===2?'PAUSED':'ACTIVE',spend:800-i*150,leads:i===3?null:12-i*4,clicks:300-i*65,ctr:1.2-i*.2,frequency:1.5+i,impressions:10000-i*1000,dailyBudget:(budgets.get(_id+':'+(100+i))??5000)/100,creative:level==='ad'?{title:'Conheça a Imersão IA',body:'Texto de demonstração, não é um anúncio real.',image:null}:null}))})
  }
});
await new Promise(r=>backend.listen(0,'127.0.0.1',r));
http.createServer(async(req,res)=>{
  if(req.url.startsWith('/integracoes/meta/api/')&&scenario==='slow')await new Promise(resolve=>setTimeout(resolve,1500));
  if(req.url.startsWith('/integracoes/meta/api/overview')&&scenario==='error'){res.writeHead(503,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'Falha simulada de consulta. Tente atualizar os dados.'}));}
  if(scenario==='empty'&&/^\/integracoes\/meta\/api\/(assets|daily|overview)(\?|$)/.test(req.url)){res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify(req.url.includes('/overview')?{empty:true,...span('last_7d'),spend:0,impressions:0,clicks:0,leads:0,roas:null}:{rows:[]}));}
  if(req.url==='/mobile'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mobile QA — synthetic fixture</title></head><body style="margin:0;background:#020812"><iframe title="Mobile fixture 390px" src="/integracoes/meta/" style="display:block;width:390px;height:720px;border:0"></iframe></body></html>');}
  if(/^\/assets\/brand\/logo-superfuncionarios-(dark|light)\.png$/.test(req.url)){res.setHeader('Content-Type','image/png');return res.end(readFileSync(new URL('../../..'+req.url,import.meta.url)));}
  if(req.url==='/config.js'||req.url==='/supabase.js'){
    res.setHeader('Content-Type','application/javascript');return res.end('window.memberDb={restore:async()=>({access_token:"fixture-only"})};');
  }
  const proxy=http.request({hostname:'127.0.0.1',port:backend.address().port,path:req.url,method:req.method,headers:req.headers},up=>{const headers={...up.headers};delete headers['x-frame-options'];headers['content-security-policy']=headers['content-security-policy']?.replace("frame-ancestors 'none'","frame-ancestors 'self'");res.writeHead(up.statusCode,headers);up.pipe(res);});
  req.pipe(proxy);
}).listen(port,'127.0.0.1',()=>console.log(`Local fixture: http://127.0.0.1:${port}/integracoes/meta/ (synthetic data; scenario=${scenario})`));

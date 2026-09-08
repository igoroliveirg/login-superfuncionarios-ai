import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../content.js',import.meta.url),'utf8');
const appSource=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const contentCss=readFileSync(new URL('../content.css',import.meta.url),'utf8');

test('Content typography and daylight tokens follow the platform design contract',()=>{
  assert.match(contentCss,/\.content-heading h1\{[^}]*font-family:var\(--immersao-font-display/);
  assert.match(contentCss,/html\[data-theme="light"\] \.content-workspace\{[^}]*--immersao-text:#102a3a/);
  assert.match(contentCss,/html\[data-theme="light"\] \.content-workspace\{[^}]*--immersao-muted:#405b6c/);
});

function boot(fetchImpl,{token='member-token',urlApi=URL,contentEditor,publishingUi}={}){
  const window={memberDb:{session:{access_token:token}},...(contentEditor?{ContentEditor:contentEditor}:{}),...(publishingUi?{ContentPublishingUI:publishingUi}:{})};
  const context=vm.createContext({window,fetch:fetchImpl,AbortController,URL:urlApi,URLSearchParams,TextEncoder,btoa:value=>Buffer.from(value,'binary').toString('base64'),crypto:{randomUUID:()=>`request-${Math.random().toString(16).slice(2).padEnd(8,'0')}`},setTimeout,clearTimeout,console});
  vm.runInContext(source,context);
  return window.ContentWorkspace;
}

function viewFixture(){
  const listeners=new Map();
  return {
    innerHTML:'',
    addEventListener(type,handler){listeners.set(type,handler);},
    removeEventListener(type,handler){if(listeners.get(type)===handler)listeners.delete(type);},
    contains(){return true;},
    querySelector(selector){if(selector==='[data-content-publishing-root]'&&this.innerHTML.includes('data-content-publishing-root'))return {innerHTML:''};if(selector==='[data-content-assist-root]'&&this.innerHTML.includes('data-content-assist-root'))return {innerHTML:''};return null;},
    emit(type,target){return listeners.get(type)?.({type,target,preventDefault(){}});}
  };
}

function jsonResponse(body,status=200){return {ok:status>=200&&status<300,status,async json(){return body;}};}

test('render loads the member brands and real briefs with bearer auth',async()=>{
  const calls=[];
  const api=boot(async(url,options={})=>{
    calls.push({url:String(url),options});
    if(String(url).includes('kind=brands'))return jsonResponse({brands:[{id:'brand-1',name:'AIHero',context:{},revision:2}]});
    return jsonResponse({briefs:[{id:'brief-1',brandId:'brand-1',topic:'Como agentes operam',objective:'Ensinar',audience:'Gestores',pillar:'Educação',sourceIds:[],revision:1}]});
  });
  const view=viewFixture();
  const mounted=api.render({view,user:{id:'user-1'},profile:{full_name:'Igor'}});
  await mounted.ready;

  assert.match(view.innerHTML,/Conteúdo/);
  assert.match(view.innerHTML,/Contexto ativo/);
  assert.match(view.innerHTML,/Próximo movimento/);
  assert.match(view.innerHTML,/Ritmo do plano editorial/);
  assert.match(view.innerHTML,/Cadência/);
  assert.match(view.innerHTML,/Lacunas/);
  assert.match(view.innerHTML,/<section class="content-briefs"/);
  assert.doesNotMatch(view.innerHTML,/<main class="content-briefs"/);
  assert.match(view.innerHTML,/AIHero/);
  assert.match(view.innerHTML,/Como agentes operam/);
  assert.match(view.innerHTML,/Produção/);
  assert.match(view.innerHTML,/Pautas/);
  assert.match(view.innerHTML,/Calendário/);
  assert.match(view.innerHTML,/Resultados/);
  assert.equal(calls.length,2);
  assert.equal(calls[0].options.headers.Authorization,'Bearer member-token');
  assert.match(calls[1].url,/kind=briefs&brandId=brand-1/);
});

test('creating a brand posts the versioned contract and exposes the saved record',async()=>{
  const calls=[];
  const api=boot(async(url,options={})=>{
    calls.push({url:String(url),options});
    if(options.method==='POST')return jsonResponse({record:{id:'brand-2',name:'Nova Marca',context:{},revision:1}});
    if(String(url).includes('kind=briefs'))return jsonResponse({briefs:[]});
    return jsonResponse({brands:[]});
  });
  const view=viewFixture();
  const mounted=api.render({view,user:{id:'user-1'},profile:{}});
  await mounted.ready;
  const button={closest:selector=>selector==='[data-content-action]'?button:null,dataset:{contentAction:'new-brand'}};
  view.emit('click',button);
  const form={
    matches:selector=>selector==='[data-content-form]',
    dataset:{contentForm:'brand'},
    elements:{name:{value:'Nova Marca'}},
    querySelector(){return null;}
  };
  await view.emit('submit',form);
  await mounted.whenIdle();

  const post=calls.find(call=>call.options.method==='POST');
  assert.ok(post);
  assert.deepEqual(JSON.parse(post.options.body),{kind:'brand',expectedRevision:0,requestId:JSON.parse(post.options.body).requestId,payload:{name:'Nova Marca',context:{}}});
  assert.match(view.innerHTML,/Nova Marca/);
  assert.match(view.innerHTML,/Marca salva/);
});

test('creating a brief keeps it inside the selected brand',async()=>{
  const calls=[];
  const api=boot(async(url,options={})=>{
    calls.push({url:String(url),options});
    if(options.method==='POST')return jsonResponse({record:{id:'brief-2',brandId:'brand-1',topic:'Agentes no atendimento',objective:'Orientar',audience:'Empreendedores',pillar:'Operação',approach:'Começar por uma situação real.',sourceIds:[],revision:1}});
    if(String(url).includes('kind=brands'))return jsonResponse({brands:[{id:'brand-1',name:'AIHero',context:{},revision:1}]});
    return jsonResponse({briefs:[]});
  });
  const view=viewFixture();
  const mounted=api.render({view,user:{id:'user-1'},profile:{}});
  await mounted.ready;
  const button={closest:selector=>selector==='[data-content-action]'?button:null,dataset:{contentAction:'new-brief'}};
  view.emit('click',button);
  const values={topic:'Agentes no atendimento',objective:'Orientar',audience:'Empreendedores',pillar:'Operação',approach:'Começar por uma situação real.'};
  const form={matches:selector=>selector==='[data-content-form]',dataset:{contentForm:'brief'},elements:Object.fromEntries(Object.entries(values).map(([key,value])=>[key,{value}])),querySelector(){return null;}};
  await view.emit('submit',form);
  await mounted.whenIdle();

  const body=JSON.parse(calls.find(call=>call.options.method==='POST').options.body);
  assert.equal(body.brandId,'brand-1');
  assert.deepEqual(body.payload,{...values,sourceIds:[]});
  assert.match(view.innerHTML,/Agentes no atendimento/);
  assert.match(view.innerHTML,/Começar por uma situação real/);
  assert.match(view.innerHTML,/Pauta salva/);
});

test('a newer render owns the view and late responses cannot restore another user data',async()=>{
  let release;
  const delayed=new Promise(resolve=>{release=resolve;});
  let call=0;
  const api=boot(async()=>{
    call++;
    if(call===1){await delayed;return jsonResponse({brands:[{id:'old',name:'Marca antiga',context:{},revision:1}]});}
    return jsonResponse({brands:[]});
  });
  const view=viewFixture();
  const oldMount=api.render({view,user:{id:'old-user'},profile:{}});
  const currentMount=api.render({view,user:{id:'new-user'},profile:{}});
  await currentMount.ready;
  release();
  await oldMount.ready;

  assert.doesNotMatch(view.innerHTML,/Marca antiga/);
  assert.match(view.innerHTML,/Crie sua primeira marca/);
});

test('API failures stay recoverable without exposing backend details',async()=>{
  const api=boot(async()=>jsonResponse({error:'database path and internal stack'},500));
  const view=viewFixture();
  await api.render({view,user:{id:'user-1'},profile:{}}).ready;
  assert.match(view.innerHTML,/Não foi possível concluir agora/);
  assert.match(view.innerHTML,/Tentar novamente/);
  assert.doesNotMatch(view.innerHTML,/database path|internal stack/);
});

test('Production lists only real saved items for the selected brand',async()=>{
  const calls=[];
  const api=boot(async(url)=>{
    calls.push(String(url));
    if(String(url).includes('kind=items'))return jsonResponse({items:[{id:'content-1',brandId:'brand-1',stage:'producing',currentRevisionId:'revision-2',revision:2,format:'carousel',caption:'Uma ideia por vez',channel:'instagram',workflow:{assignee:'Marina',dueAt:'2026-09-10T14:00',blocker:'Aguardando foto aprovada'},updatedAt:'2026-09-06T12:00:00Z'}]});
    if(String(url).includes('kind=brands'))return jsonResponse({brands:[{id:'brand-1',name:'AIHero',context:{},revision:1}]});
    return jsonResponse({briefs:[]});
  });
  const view=viewFixture(),mounted=api.render({view,user:{id:'user-1'},profile:{}});await mounted.ready;
  const production={closest:selector=>selector==='[data-content-action]'?production:null,dataset:{contentAction:'production'}};
  view.emit('click',production);await mounted.whenIdle();
  assert.match(view.innerHTML,/Fluxo de criação/);
  assert.match(view.innerHTML,/Uma ideia por vez/);
  assert.match(view.innerHTML,/Em produção/);
  assert.match(view.innerHTML,/Carrossel · revisão 2/);
  assert.match(view.innerHTML,/>Editar</);
  assert.match(view.innerHTML,/>Revisar</);
  assert.match(view.innerHTML,/Marina/);
  assert.match(view.innerHTML,/Impedimento:.*Aguardando foto aprovada/);
  assert.match(view.innerHTML,/data-production-thumb="content-1"/);
  assert.match(view.innerHTML,/content-production-summary/);
  assert.match(contentCss,/grid-template-columns:112px minmax\(0,1fr\)/);
  assert.match(contentCss,/\.content-production-thumb\{[^}]*grid-row:1\/3/);
  assert.match(contentCss,/\.content-production-actions\{grid-column:2/);
  assert.match(contentCss,/@container contentpanel \(max-width:520px\)[\s\S]*?grid-template-columns:minmax\(0,1fr\)!important/);
  assert.ok(calls.some(url=>url.includes('kind=items&brandId=brand-1')));
});

test('Production search and segmented filters cover text, format and stage',async()=>{
  const items=[
    {id:'content-1',stage:'producing',revision:1,format:'image',caption:'Rotina da loja',text:'Foto do balcão',updatedAt:'2026-09-06T12:00:00Z'},
    {id:'content-2',stage:'draft',revision:1,format:'carousel',caption:'Campanha de inverno',text:'Roteiro detalhado da vitrine',updatedAt:'2026-09-06T12:00:00Z'},
    {id:'content-3',stage:'ready',revision:1,format:'image',caption:'Checklist semanal',updatedAt:'2026-09-06T12:00:00Z'}
  ];
  const api=boot(async url=>String(url).includes('kind=items')?jsonResponse({items}):String(url).includes('kind=brands')?jsonResponse({brands:[{id:'brand-1',name:'AIHero',context:{},revision:1}]}):jsonResponse({briefs:[]}));
  const view=viewFixture(),mounted=api.render({view,user:{id:'user-1'},profile:{}});await mounted.ready;
  const production={closest:selector=>selector==='[data-content-action]'?production:null,dataset:{contentAction:'production'}};view.emit('click',production);await mounted.whenIdle();
  const search=value=>view.emit('input',{matches:selector=>selector==='[data-content-search]',value});
  search('roteiro detalhado');assert.match(view.innerHTML,/Campanha de inverno/);assert.doesNotMatch(view.innerHTML,/Rotina da loja|Checklist semanal/);
  search('pronta');assert.match(view.innerHTML,/Checklist semanal/);assert.doesNotMatch(view.innerHTML,/Campanha de inverno|Rotina da loja/);
  search('');
  const filter=(name,value)=>{const control={dataset:{contentFilter:name,value},closest:selector=>selector==='[data-content-filter]'?control:null};view.emit('click',control);};
  filter('format','carousel');assert.match(view.innerHTML,/Campanha de inverno/);assert.doesNotMatch(view.innerHTML,/Rotina da loja|Checklist semanal/);
  filter('format','all');filter('stage','ready');assert.match(view.innerHTML,/Checklist semanal/);assert.doesNotMatch(view.innerHTML,/Campanha de inverno|Rotina da loja/);
  assert.match(view.innerHTML,/data-content-filter="format"/);assert.match(view.innerHTML,/aria-pressed="true"/);assert.doesNotMatch(view.innerHTML,/content-production-tools[\s\S]*?<select|content-production-tools[\s\S]*?checkbox/);
  assert.match(contentCss,/\.content-production-tools button\[aria-pressed="true"\]/);
});

test('Production lazily loads the current revision thumbnail with member auth and revokes it',async()=>{
  const calls=[],revoked=[],thumbnail={dataset:{productionThumb:'content-1'},innerHTML:'',isConnected:true};
  const urlApi={createObjectURL:()=>`blob:production-preview`,revokeObjectURL:value=>revoked.push(value)};
  const api=boot(async(url,options={})=>{
    calls.push({url:String(url),options});
    if(String(url).includes('content-asset-file'))return {ok:true,status:200,async blob(){return new Blob(['jpeg'],{type:'image/jpeg'});}};
    if(String(url).includes('content-record?kind=item'))return jsonResponse({record:{currentRevision:{orderedParts:[{assetId:'asset-current'}]}}});
    if(String(url).includes('kind=items'))return jsonResponse({items:[{id:'content-1',brandId:'brand-1',currentRevisionId:'revision-2',revision:2,format:'image',caption:'Rotina simples',updatedAt:'2026-09-06T12:00:00Z'}]});
    if(String(url).includes('kind=brands'))return jsonResponse({brands:[{id:'brand-1',name:'AIHero',context:{},revision:1}]});
    return jsonResponse({briefs:[]});
  },{urlApi});
  const view=viewFixture(),original=view.querySelectorAll;view.querySelectorAll=function(selector){if(selector==='[data-production-thumb]'&&this.innerHTML.includes('data-production-thumb'))return [thumbnail];return original?.call(this,selector)||[];};
  const mounted=api.render({view,user:{id:'user-1'},profile:{}});await mounted.ready;
  const production={closest:selector=>selector==='[data-content-action]'?production:null,dataset:{contentAction:'production'}};view.emit('click',production);await mounted.whenIdle();await new Promise(resolve=>setTimeout(resolve,15));
  assert.match(thumbnail.innerHTML,/blob:production-preview/);
  assert.ok(calls.some(call=>call.url.includes('content-record?kind=item&brandId=brand-1&id=content-1')));
  const fileCall=calls.find(call=>call.url.includes('content-asset-file?brandId=brand-1&id=asset-current'));assert.equal(fileCall.options.headers.Authorization,'Bearer member-token');
  mounted.destroy();assert.deepEqual(revoked,['blob:production-preview']);
});

test('Calendar and Results mount inside the selected brand workspace',async()=>{
  const mountedAreas=[];
  const publishingUi={render(options){mountedAreas.push(options);return {ready:Promise.resolve(),destroy(){}};},destroy(){}};
  const api=boot(async url=>String(url).includes('kind=brands')?jsonResponse({brands:[{id:'brand-1',name:'AIHero',context:{},revision:1}]}):jsonResponse({briefs:[]}),{publishingUi});
  const view=viewFixture(),mounted=api.render({view,user:{id:'user-1'},profile:{}});await mounted.ready;
  for(const area of ['calendar','results']){const button={closest:selector=>selector==='[data-content-action]'?button:null,dataset:{contentAction:`open-${area}`}};view.emit('click',button);await mounted.whenIdle();}
  assert.deepEqual(mountedAreas.map(item=>[item.area,item.brandId,item.brandName]),[['calendar','brand-1','AIHero'],['results','brand-1','AIHero']]);
  assert.equal(typeof mountedAreas[1].onDecision,'function');
  mountedAreas[1].onDecision({decision:'adapt',snapshot:{id:'snapshot-1',caption:'Uma ideia validada'}});
  assert.match(view.innerHTML,/Adaptar: Uma ideia validada/);
  assert.match(view.innerHTML,/Levar o aprendizado para outro canal ou formato/);
  assert.match(view.innerHTML,/Pautas/);
  assert.match(view.innerHTML,/Produção/);
  assert.match(view.innerHTML,/Calendário/);
  assert.match(view.innerHTML,/Resultados/);
});

test('Content and Tools routes do not depend on course enrollment',()=>{
  assert.match(appSource,/courseIndependent=new Set\(\['conteudo','ferramentas'\]\)/);
  assert.match(appSource,/!state\.courses\.length&&!courseIndependent\.has\(route\.name\)/);
});

test('brand history lists immutable snapshots and opens one read-only',async()=>{
  const calls=[];
  const api=boot(async(url,options={})=>{
    calls.push(String(url));
    if(String(url).includes('kind=brand-revisions'))return jsonResponse({brandRevisions:[{id:'history-2',brandId:'brand-1',revision:2,name:'AIHero',context:{tone:'Direto',facts:['12 turmas']},createdAt:1788681600000}]});
    if(String(url).includes('kind=brand-revision'))return jsonResponse({record:{id:'history-2',brandId:'brand-1',revision:2,name:'AIHero',context:{tone:'Direto',facts:['12 turmas']},createdAt:1788681600000}});
    if(String(url).includes('kind=brands'))return jsonResponse({brands:[{id:'brand-1',name:'AIHero',context:{},revision:3}]});
    return jsonResponse({briefs:[]});
  });
  const view=viewFixture();
  const mounted=api.render({view,user:{id:'user-1'},profile:{}});
  await mounted.ready;
  const history={closest:selector=>selector==='[data-content-action]'?history:null,dataset:{contentAction:'brand-history',brandId:'brand-1'}};
  view.emit('click',history);await mounted.whenIdle();
  assert.match(view.innerHTML,/Memória editorial/);
  assert.match(view.innerHTML,/Revisão 2/);
  assert.match(view.innerHTML,/Ver revisão/);
  const revision={closest:selector=>selector==='[data-content-action]'?revision:null,dataset:{contentAction:'view-brand-revision',historyId:'history-2'}};
  view.emit('click',revision);await mounted.whenIdle();
  assert.match(view.innerHTML,/Somente leitura/);
  assert.match(view.innerHTML,/12 turmas/);
  assert.doesNotMatch(view.innerHTML,/Restaurar|Usar esta versão/);
  assert.ok(calls.some(url=>url.includes('kind=brand-revisions&brandId=brand-1')));
  assert.ok(calls.some(url=>url.includes('kind=brand-revision&brandId=brand-1&id=history-2')));
});

test('editing the brand context preserves unknown keys and saves pillars and cadence',async()=>{
  const calls=[];
  const record={id:'brand-1',name:'AIHero',revision:4,context:{tone:'Técnico',facts:['10 anos'],futureRule:{enabled:true}}};
  const api=boot(async(url,options={})=>{
    calls.push({url:String(url),options});
    if(options.method==='POST')return jsonResponse({record:{...record,...JSON.parse(options.body).payload,revision:5}});
    if(String(url).includes('content-record'))return jsonResponse({record});
    if(String(url).includes('kind=brands'))return jsonResponse({brands:[record]});
    return jsonResponse({briefs:[]});
  });
  const view=viewFixture();const mounted=api.render({view,user:{id:'user-1'},profile:{}});await mounted.ready;
  const edit={closest:selector=>selector==='[data-content-action]'?edit:null,dataset:{contentAction:'edit-brand',brandId:'brand-1'}};
  view.emit('click',edit);await mounted.whenIdle();
  const values={id:'brand-1',revision:'4',name:'AIHero',audience:'',offer:'',objective:'',tone:'Claro e humano',pillars:'Educação\nBastidores',cadence:'3 posts por semana',facts:'10 anos\n12 turmas'};
  const form={matches:selector=>selector==='[data-content-form]',dataset:{contentForm:'brand'},elements:Object.fromEntries(Object.entries(values).map(([key,value])=>[key,{value}])),querySelector(){return null;}};
  view.emit('submit',form);await mounted.whenIdle();
  const body=JSON.parse(calls.find(call=>call.options.method==='POST').options.body);
  assert.deepEqual(body.payload.context,{tone:'Claro e humano',pillars:['Educação','Bastidores'],cadence:'3 posts por semana',facts:['10 anos','12 turmas'],futureRule:{enabled:true}});
});

test('the private library loads authorized thumbnails and revokes object URLs on destroy',async()=>{
  const calls=[],revoked=[];
  const urlApi={createObjectURL:()=>`blob:private-preview`,revokeObjectURL:value=>revoked.push(value)};
  const asset={id:'asset-1',brandId:'brand-1',filename:'referencia.png',mime:'image/png',width:320,height:240,size:1024,publicable:false,source:{origin:'Arquivo próprio',author:'Igor',date:'2026-09-06',evidence:'',rights:'unknown'},createdAt:1788681600000};
  const api=boot(async(url)=>{
    calls.push(String(url));
    if(String(url).includes('content-assets'))return jsonResponse({assets:[asset]});
    if(String(url).includes('content-asset-file'))return {ok:true,status:200,async blob(){return new Blob(['image'],{type:'image/png'});}};
    if(String(url).includes('kind=brands'))return jsonResponse({brands:[{id:'brand-1',name:'AIHero',context:{},revision:1}]});
    return jsonResponse({briefs:[]});
  },{urlApi});
  const view=viewFixture(),mounted=api.render({view,user:{id:'user-1'},profile:{}});await mounted.ready;
  const library={closest:selector=>selector==='[data-content-action]'?library:null,dataset:{contentAction:'asset-library'}};
  view.emit('click',library);await mounted.whenIdle();
  assert.match(view.innerHTML,/Materiais próprios/);
  assert.match(view.innerHTML,/referencia\.png/);
  assert.match(view.innerHTML,/Direitos a confirmar/);
  assert.match(view.innerHTML,/blob:private-preview/);
  assert.ok(calls.some(url=>url.includes('content-assets?brandId=brand-1')));
  assert.ok(calls.some(url=>url.includes('content-asset-file?brandId=brand-1&id=asset-1')));
  mounted.destroy();
  assert.deepEqual(revoked,['blob:private-preview']);
});

test('manual image upload sends private bytes and provenance metadata without AI or Ads',async()=>{
  const calls=[],asset={id:'asset-2',brandId:'brand-1',filename:'nova.jpg',mime:'image/jpeg',width:20,height:20,size:4,publicable:true,source:{origin:'Ensaio próprio',author:'Igor',date:'2026-09-06',evidence:'Arquivo original',rights:'owned'},createdAt:1788681600000};
  const api=boot(async(url,options={})=>{
    calls.push({url:String(url),options});
    if(options.method==='POST')return jsonResponse({asset},201);
    if(String(url).includes('content-asset-file'))return {ok:true,status:200,async blob(){return new Blob(['jpeg'],{type:'image/jpeg'});}};
    if(String(url).includes('content-assets'))return jsonResponse({assets:[]});
    if(String(url).includes('kind=brands'))return jsonResponse({brands:[{id:'brand-1',name:'AIHero',context:{},revision:1}]});
    return jsonResponse({briefs:[]});
  },{urlApi:{createObjectURL:()=>`blob:new`,revokeObjectURL(){}}});
  const view=viewFixture(),mounted=api.render({view,user:{id:'user-1'},profile:{}});await mounted.ready;
  const library={closest:selector=>selector==='[data-content-action]'?library:null,dataset:{contentAction:'asset-library'}};view.emit('click',library);await mounted.whenIdle();
  const file=new Blob(['jpeg'],{type:'image/jpeg'});Object.defineProperty(file,'name',{value:'nova.jpg'});
  const values={origin:'Ensaio próprio',author:'Igor',date:'2026-09-06',evidence:'Arquivo original',rights:'owned'};
  const elements={file:{files:[file]},...Object.fromEntries(Object.entries(values).map(([key,value])=>[key,{value}]))};
  const form={matches:selector=>selector==='[data-content-form]',dataset:{contentForm:'asset'},elements,querySelector(){return null;}};
  view.emit('submit',form);await mounted.whenIdle();
  const post=calls.find(call=>call.options.method==='POST');
  assert.equal(post.options.headers['Content-Type'],'application/octet-stream');
  assert.equal(post.options.body,file);
  const metadata=JSON.parse(Buffer.from(post.options.headers['X-Content-Metadata'],'base64url').toString('utf8'));
  assert.equal(metadata.brandId,'brand-1');assert.equal(metadata.filename,'nova.jpg');assert.deepEqual(metadata.source,values);
  assert.match(view.innerHTML,/Imagem salva na biblioteca/);
  assert.doesNotMatch(view.innerHTML,/IA|Anúncios/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../content-publishing-ui.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function response(body,status=200){return {ok:status>=200&&status<300,status,async json(){return body;}};}
function boot(fetchImpl){const window={memberDb:{session:{access_token:'member-token'}},location:{assign(){throw Error('unexpected navigation');}}};vm.runInContext(source,vm.createContext({window,fetch:fetchImpl,AbortController,URL,Intl,Date,console,crypto:{randomUUID:()=>`request-${Math.random().toString(16).slice(2).padEnd(8,'0')}`}}));return window.ContentPublishingUI;}
const actionTarget=dataset=>{const value={dataset,closest:selector=>selector==='[data-cp]'?value:null};return value;};

test('calendar distinguishes a plan from an authorized or uncertain publication',async()=>{
  const api=boot(async url=>{
    const value=String(url);
    if(value.includes('content-connections'))return response({connections:[],oauthEnabled:[]});
    if(value.includes('content-schedules'))return response({schedules:[{id:'schedule-plan',contentId:'content-1',revisionId:'revision-1',revision:1,state:'planned',caption:'Plano sem envio',dueAtUtc:'2030-01-01T12:00:00Z',timeZone:'America/Sao_Paulo'},{id:'schedule-uncertain',contentId:'content-2',revisionId:'revision-2',revision:4,state:'uncertain',caption:'Envio a conferir',dueAtUtc:'2030-01-02T12:00:00Z',timeZone:'America/Sao_Paulo'}]});
    return response({items:[{id:'content-1',caption:'Plano sem envio'}]});
  });
  const host={innerHTML:'',querySelector(){return null;}},mounted=api.render({host,area:'calendar',brandId:'brand-1'});await mounted.ready;
  assert.match(host.innerHTML,/Planejado — sem autorização/);
  assert.match(host.innerHTML,/Revisar e autorizar/);
  assert.match(host.innerHTML,/Resultado incerto/);
  assert.match(host.innerHTML,/Verificar sem reenviar/);
  assert.match(host.innerHTML,/Mover ou planejar uma peça não publica/);
});

test('results stay honest when the integration has no snapshots',async()=>{
  const api=boot(async url=>String(url).includes('content-connections')?response({connections:[],oauthEnabled:[]}):String(url).includes('content-results')?response({results:[]}):String(url).includes('content-schedules')?response({schedules:[]}):response({items:[]}));
  const host={innerHTML:'',querySelector(){return null;}},mounted=api.render({host,area:'results',brandId:'brand-1'});await mounted.ready;
  assert.match(host.innerHTML,/Dados insuficientes/);
  assert.match(host.innerHTML,/não significa resultado zero/i);
  assert.match(host.innerHTML,/Nenhum melhor horário ou conteúdo vencedor foi inferido/);
  assert.match(host.innerHTML,/Métricas Ads não entram aqui/);
});

test('results render structured metrics, evidence and cumulative observation honestly',async()=>{
  const snapshot={id:'snapshot-1',windowKind:'observed_cumulative',comparisonEligible:false,period:{start:'2026-09-01T12:00:00.000Z',end:'2026-09-02T12:00:00.000Z'},observationPeriod:{start:'2026-09-01T12:00:00.000Z',end:'2026-09-05T12:00:00.000Z'},windowUnavailableReason:'INSIGHTS_LIFETIME_NOT_HISTORICAL',observedAt:1788609600000,source:{provider:'instagram_login',apiVersion:'v99.0',evidenceId:'evidence-42'},metrics:{comments:{value:0,unit:'count',denominator:null},engagement_rate:{value:12.5,unit:'percent',denominator:40},reach:{value:null,unit:'accounts',denominator:null,reason:'not_returned'}}};
  const api=boot(async url=>String(url).includes('content-connections')?response({connections:[],oauthEnabled:[]}):String(url).includes('content-results')?response({results:[snapshot]}):String(url).includes('content-schedules')?response({schedules:[]}):response({items:[]}));
  const host={innerHTML:'',querySelector(){return null;}},mounted=api.render({host,area:'results',brandId:'brand-1'});await mounted.ready;
  assert.match(host.innerHTML,/<dd>0<\/dd>/);
  assert.match(host.innerHTML,/Indisponível/);
  assert.match(host.innerHTML,/Motivo: not_returned/);
  assert.match(host.innerHTML,/percent · base 40/);
  assert.match(host.innerHTML,/instagram_login/);
  assert.match(host.innerHTML,/v99\.0/);
  assert.match(host.innerHTML,/evidence-42/);
  assert.match(host.innerHTML,/Período observado acumulado — não é janela exata/);
  assert.match(host.innerHTML,/2026-09-05T12:00:00\.000Z/);
  assert.doesNotMatch(host.innerHTML,/Janela exata observada/);
});

test('results compare compatible snapshots and record then retract explicit feedback',async()=>{
  const calls=[],snapshots=['snapshot-1','snapshot-2','snapshot-3'].map((id,index)=>({id,caption:`Peça ${index+1}`,metrics:{reach:{value:10+index,unit:'accounts',denominator:null}}}));
  const api=boot(async(url,options={})=>{
    const value=String(url),body=options.body?JSON.parse(options.body):null;calls.push({value,body});
    if(value.includes('content-connections'))return response({connections:[],oauthEnabled:[]});
    if(value.includes('content-schedules'))return response({schedules:[]});
    if(value.includes('content-workspace'))return response({items:[]});
    if(options.method!=='POST')return response({results:snapshots});
    if(body.operation==='listFeedback')return response({results:[]});
    if(body.operation==='compare'&&body.metric==='comments')return response({results:{status:'insufficient',metric:'comments',snapshotIds:[],sampleSize:0,reason:'Ao menos três publicações compatíveis são necessárias.',excluded:body.snapshotIds.map(snapshotId=>({snapshotId,reason:'metric_unavailable'})),observation:null,hypothesis:null,recommendation:null}});
    if(body.operation==='compare')return response({results:{status:'available',metric:'reach',snapshotIds:body.snapshotIds,sampleSize:3,excluded:[{snapshotId:'snapshot-4',reason:'incompatible_window_format_or_source'}],hypothesis:'O alcance cresceu na amostra.',recommendation:'Repetir o formato antes de concluir.',observation:{minimum:10,maximum:12,mean:11}}});
    if(body.action==='record')return response({results:{id:'feedback-1',target:{kind:'comparison',comparison:body.comparison},useful:body.useful,note:body.note,state:'active'}});
    if(body.action==='retract')return response({results:{id:'feedback-1',target:{kind:'comparison',comparison:{snapshotIds:['snapshot-1','snapshot-2','snapshot-3'],metric:'reach'}},useful:true,note:'Decisão útil',state:'retracted'}});
    throw Error('unexpected request');
  });
  const host={innerHTML:'',querySelector(){return null;}},mounted=api.render({host,area:'results',brandId:'brand-1'});await mounted.ready;
  const compareForm={matches:selector=>selector==='[data-cp-form]',dataset:{cpForm:'compare'},elements:{metric:{value:'reach'}}};
  host.onsubmit({target:compareForm,preventDefault(){}});await mounted.whenIdle();
  assert.equal(calls.some(call=>call.body?.operation==='compare'),false);assert.match(host.innerHTML,/Selecione pelo menos três snapshots diferentes/);
  for(const id of ['snapshot-1','snapshot-2','snapshot-3'])host.onclick({target:actionTarget({cp:'toggle-comparison',snapshot:id})});
  host.onsubmit({target:compareForm,preventDefault(){}});await mounted.whenIdle();
  assert.deepEqual(calls.find(call=>call.body?.operation==='compare').body.snapshotIds,['snapshot-1','snapshot-2','snapshot-3']);
  assert.match(host.innerHTML,/incompatible_window_format_or_source/);assert.match(host.innerHTML,/O alcance cresceu/);assert.match(host.innerHTML,/Repetir o formato/);
  host.onclick({target:actionTarget({cp:'feedback-comparison'})});
  const feedbackForm={matches:selector=>selector==='[data-cp-form]',dataset:{cpForm:'feedback'},elements:{useful:{value:'true'},note:{value:'Decisão útil'}}};
  host.onsubmit({target:feedbackForm,preventDefault(){}});await mounted.whenIdle();
  const recorded=calls.find(call=>call.body?.action==='record').body;
  assert.deepEqual(recorded.comparison,{snapshotIds:['snapshot-1','snapshot-2','snapshot-3'],metric:'reach'});
  assert.equal(recorded.useful,true);assert.equal(recorded.note,'Decisão útil');
  assert.match(host.innerHTML,/Feedback ativo/);
  host.onclick({target:actionTarget({cp:'retract-feedback',feedback:'feedback-1'})});await mounted.whenIdle();
  assert.equal(calls.find(call=>call.body?.action==='retract').body.feedbackId,'feedback-1');
  assert.match(host.innerHTML,/Feedback retraído/);
  const insufficient={matches:selector=>selector==='[data-cp-form]',dataset:{cpForm:'compare'},elements:{metric:{value:'comments'}}};
  host.onsubmit({target:insufficient,preventDefault(){}});await mounted.whenIdle();
  assert.match(host.innerHTML,/Ao menos três publicações compatíveis são necessárias/);assert.match(host.innerHTML,/metric_unavailable/);assert.match(host.innerHTML,/Dados insuficientes para comparação/);
});

test('snapshot feedback reloads without a comparison and stays visible',async()=>{
  const snapshots=['snapshot-1','snapshot-2','snapshot-3'].map((id,index)=>({id,caption:`Peça ${index+1}`,metrics:{reach:{value:index,unit:'accounts'}}}));
  const feedback={id:'feedback-snapshot',target:{kind:'snapshot',snapshot:{id:'snapshot-2'}},useful:false,note:'A janela não ajudou.',state:'active'};
  const api=boot(async(url,options={})=>{
    const value=String(url),body=options.body?JSON.parse(options.body):null;
    if(value.includes('content-connections'))return response({connections:[],oauthEnabled:[]});
    if(value.includes('content-schedules'))return response({schedules:[]});
    if(value.includes('content-workspace'))return response({items:[]});
    if(body?.operation==='listFeedback')return response({results:[feedback]});
    return response({results:snapshots});
  });
  const host={innerHTML:'',querySelector(){return null;}},mounted=api.render({host,area:'results',brandId:'brand-1'});await mounted.ready;
  assert.match(host.innerHTML,/Peça 2/);assert.match(host.innerHTML,/Feedback ativo/);assert.doesNotMatch(host.innerHTML,/Feedback retraído/);
});

test('approval, scheduling, reconciliation and Ads copy keep separate explicit contracts',()=>{
  assert.match(source,/expectedManifestHash:panel\.validation\.manifestHash/);
  assert.match(source,/confirmation:'APROVAR ESTA VERSAO'/);
  assert.match(source,/confirmation:panel\.rescheduling\?'REAGENDAR PUBLICACAO':'AUTORIZAR PUBLICACAO'/);
  assert.match(source,/confirmation:'CRIAR PROPOSTA PARA ANUNCIOS'/);
  assert.match(source,/account:String\(form\.elements\.account\.value/);
  assert.match(source,/Qual peça deseja planejar/);
  assert.match(source,/Detalhes técnicos/);
  assert.match(source,/windowSeconds:86400/);
  assert.match(source,/Verificando a tentativa existente, sem reenviar/);
  assert.match(source,/Não foi possível confirmar o resultado desta etapa\. Consulte a agenda antes de repetir a ação/);
  assert.match(source,/Verificação solicitada\. O estado ainda não foi confirmado/);
  assert.match(source,/saved\.state==='published'&&saved\.receipt/);
  assert.match(source,/Nenhum anúncio foi publicado ou impulsionado/);
  assert.match(source,/operation:'compare'/);
  assert.match(source,/Selecione pelo menos três snapshots diferentes/);
  assert.match(source,/item\.target\?\.kind==='comparison'/);
  assert.match(source,/operation:'listFeedback'/);
  assert.match(source,/operation:'feedback',action:'record'/);
  assert.match(source,/action:'retract'/);
  assert.match(source,/Feedback \$\{feedback\.state==='active'\?'ativo':'retraído'\}/);
  assert.match(html,/content-assist-ui\.js/);
  assert.match(html,/content-publishing-ui\.js/);
  assert.match(html,/content-publishing-ui\.css/);
});

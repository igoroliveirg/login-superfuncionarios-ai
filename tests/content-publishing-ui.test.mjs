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
  assert.match(host.innerHTML,/Planejar não publica/);
  assert.match(host.innerHTML,/Semana/);
  assert.match(host.innerHTML,/Mês/);
  assert.match(host.innerHTML,/Feed/);
  host.onclick({target:actionTarget({cp:'calendar-view',view:'feed'})});
  assert.match(host.innerHTML,/Feed Instagram/);
  assert.match(host.innerHTML,/A ordem simula o plano/);
  assert.match(host.innerHTML,/aria-label="Revisar Plano sem envio"/);
  host.onclick({target:actionTarget({cp:'calendar-view',view:'month'})});
  assert.match(host.innerHTML,/Mês editorial/);
  assert.match(host.innerHTML,/aria-pressed="true">Mês/);
});

test('results stay honest when the integration has no snapshots',async()=>{
  const api=boot(async url=>String(url).includes('content-connections')?response({connections:[],oauthEnabled:[]}):String(url).includes('content-results')?response({results:[]}):String(url).includes('content-schedules')?response({schedules:[]}):response({items:[]}));
  const host={innerHTML:'',querySelector(){return null;}},mounted=api.render({host,area:'results',brandId:'brand-1'});await mounted.ready;
  assert.match(host.innerHTML,/Dados insuficientes/);
  assert.match(host.innerHTML,/não significa resultado zero/i);
  assert.match(host.innerHTML,/Nenhum melhor horário ou conteúdo vencedor foi inferido/);
  assert.match(host.innerHTML,/Ainda sem recomendação/);
  assert.match(host.innerHTML,/pelo menos 3 publicações orgânicas comparáveis/);
  assert.match(host.innerHTML,/Métricas de anúncios continuam separadas/);
  assert.match(host.innerHTML,/Colete o primeiro resultado/);
});

test('results expose an observed time only from three comparable organic snapshots with provenance',async()=>{
  const snapshots=[10,30,20].map((value,index)=>({id:`snapshot-${index}`,scheduleId:`schedule-${index}`,status:'available',comparisonEligible:true,paidSeparation:'organic',windowSeconds:86400,format:'image',profileId:'profile-1',period:{start:`2026-09-0${index+1}T13:00:00.000Z`,end:`2026-09-0${index+2}T13:00:00.000Z`},source:{provider:'instagram_login',apiVersion:'v99.0',evidenceId:`evidence-${index}`},metrics:{reach:{value,unit:'accounts',denominator:null}}}));
  const api=boot(async url=>String(url).includes('content-connections')?response({connections:[],oauthEnabled:[]}):String(url).includes('content-results')?response({results:snapshots}):String(url).includes('content-schedules')?response({schedules:[]}):response({items:[]}));
  const host={innerHTML:'',querySelector(){return null;}},mounted=api.render({host,area:'results',brandId:'brand-1'});await mounted.ready;
  assert.match(host.innerHTML,/Melhor horário observado/);
  assert.match(host.innerHTML,/Maior alcance dentro desta amostra/);
  assert.match(host.innerHTML,/3 publicações/);
  assert.match(host.innerHTML,/instagram_login · v99\.0/);
  assert.match(host.innerHTML,/evidence-1/);
  assert.doesNotMatch(host.innerHTML,/Ainda sem recomendação/);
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

test('results record Repeat, Adapt or Stop as reversible editorial decisions',async()=>{
  const snapshot={id:'snapshot-decision',caption:'Peça observada',status:'available',metrics:{reach:{value:42,unit:'accounts',denominator:null}},source:{provider:'instagram_login',apiVersion:'v1',evidenceId:'evidence-1'},period:{start:'2026-09-01',end:'2026-09-02'}};
  const calls=[],decisions=[],api=boot(async(url,options={})=>{const value=String(url),body=options.body?JSON.parse(options.body):null;calls.push(body);if(value.includes('content-connections'))return response({connections:[],oauthEnabled:[]});if(value.includes('content-schedules'))return response({schedules:[]});if(value.includes('content-workspace'))return response({items:[]});if(body?.operation==='listFeedback')return response({results:[]});if(body?.operation==='feedback')return response({results:{id:'feedback-decision',target:{kind:'snapshot',snapshot},decision:body.decision,useful:body.useful,note:body.note,state:'active'}});return response({results:[snapshot]});});
  const host={innerHTML:'',querySelector(){return null;}},mounted=api.render({host,area:'results',brandId:'brand-1',onDecision:value=>decisions.push(value)});await mounted.ready;
  assert.match(host.innerHTML,/Repetir/);assert.match(host.innerHTML,/Adaptar/);assert.match(host.innerHTML,/Parar/);
  host.onclick({target:actionTarget({cp:'decision',decision:'adapt',snapshot:'snapshot-decision'})});
  assert.match(host.innerHTML,/Adaptar para outro contexto/);
  const form={matches:selector=>selector==='[data-cp-form]',dataset:{cpForm:'feedback'},elements:{decision:{value:'adapt'},useful:{value:'true'},note:{value:'Levar para carrossel'}}};host.onsubmit({target:form,preventDefault(){}});await mounted.whenIdle();
  const saved=calls.find(body=>body?.operation==='feedback');assert.equal(saved.decision,'adapt');assert.equal(saved.note,'Levar para carrossel');assert.equal(decisions[0].decision,'adapt');assert.equal(decisions[0].snapshot.id,'snapshot-decision');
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

test('Ads handoff lists authorized accounts and links to the prepared proposal workspace',async()=>{
  const calls=[];
  const api=boot(async(url,options={})=>{
    const value=String(url),body=options.body?JSON.parse(options.body):null;calls.push({value,body});
    if(value.endsWith('/status'))return response({connected:true,account:'act_222'});
    if(value.endsWith('/accounts'))return response({accounts:[{id:'act_111',name:'Conta A'},{id:'act_222',name:'Conta B'}]});
    if(value.includes('content-connections'))return response({connections:[],oauthEnabled:[]});
    if(value.includes('content-schedules'))return response({schedules:[{id:'schedule-1',contentId:'content-1',revisionId:'revision-1',state:'published',receipt:{mediaId:'media-1',permalink:'https://instagram.com/p/example'}}]});
    if(value.includes('content-workspace'))return response({items:[{id:'content-1',caption:'Peça publicada'}]});
    if(value.includes('content-results')&&options.method!=='POST')return response({results:[]});
    if(body?.operation==='listFeedback')return response({results:[]});
    if(value.includes('content-ads-copy'))return response({copy:{id:'copy-1',legacyProposal:{id:'proposal-1'}}});
    return response({results:[]});
  });
  const host={innerHTML:'',querySelector(){return null;}},mounted=api.render({host,area:'results',brandId:'brand-1'});await mounted.ready;
  host.onclick({target:actionTarget({cp:'ads-copy',revision:'revision-1'})});await mounted.whenIdle();
  assert.match(host.innerHTML,/Conta A · act_111/);assert.match(host.innerHTML,/Conta B · act_222/);assert.match(host.innerHTML,/value="act_222" selected/);
  assert.doesNotMatch(host.innerHTML,/pattern="act_\[0-9\]/);
  const form={matches:selector=>selector==='[data-cp-form]',dataset:{cpForm:'ads-copy'},elements:{account:{value:'act_222'}}};host.onsubmit({target:form,preventDefault(){}});await mounted.whenIdle();
  assert.equal(calls.find(call=>call.value.includes('content-ads-copy')).body.account,'act_222');
  assert.match(host.innerHTML,/Proposta pronta para revisão/);assert.match(host.innerHTML,/href="\/integracoes\/meta\/#studio"/);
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
  assert.match(source,/operation:'requestChanges'/);
  assert.match(source,/confirmation:'PEDIR ALTERACAO'/);
  assert.match(source,/Pedidos de alteração/);
  assert.match(source,/Comentários ficam ligados à revisão exata/);
  assert.match(source,/loadFeedPreviews/);
  assert.match(html,/content-assist-ui\.js/);
  assert.match(html,/content-publishing-ui\.js/);
  assert.match(html,/content-publishing-ui\.css/);
});

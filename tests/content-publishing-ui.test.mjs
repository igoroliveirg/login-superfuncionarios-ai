import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../content-publishing-ui.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function response(body,status=200){return {ok:status>=200&&status<300,status,async json(){return body;}};}
function boot(fetchImpl){const window={memberDb:{session:{access_token:'member-token'}},location:{assign(){throw Error('unexpected navigation');}}};vm.runInContext(source,vm.createContext({window,fetch:fetchImpl,AbortController,URL,Intl,Date,console,crypto:{randomUUID:()=>`request-${Math.random().toString(16).slice(2).padEnd(8,'0')}`}}));return window.ContentPublishingUI;}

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
  assert.match(source,/Nenhum anúncio foi publicado ou impulsionado/);
  assert.match(html,/content-assist-ui\.js/);
  assert.match(html,/content-publishing-ui\.js/);
  assert.match(html,/content-publishing-ui\.css/);
});

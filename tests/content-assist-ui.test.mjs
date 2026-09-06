import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../content-assist-ui.js',import.meta.url),'utf8');

function boot(fetchImpl){
  const window={memberDb:{session:{access_token:'member-token'}}};
  vm.runInContext(source,vm.createContext({window,fetch:fetchImpl,AbortController,URL,console,crypto:{randomUUID:()=>`request-${Math.random().toString(16).slice(2).padEnd(8,'0')}`}}));
  return window.ContentAssistUI;
}
const response=(body,status=200)=>({ok:status>=200&&status<300,status,async json(){return body;}});
const host=()=>({innerHTML:'',querySelector(){return null;},onclick:null,onchange:null,oninput:null,onsubmit:null});
const target=dataset=>{const value={dataset,closest:selector=>selector==='[data-ca]'?value:null};return value;};

test('source-backed ideas send only ready source ids and remain drafts',async()=>{
  const calls=[],api=boot(async(url,options={})=>{
    calls.push({url:String(url),options});
    if(String(url).endsWith('content-credentials'))return response({connected:false});
    if(options.method==='POST')return response({result:{basis:{mode:'deterministic_source_anchored'},ideas:[{title:'O custo de não documentar',approach:'Mostrar o processo',needsEvidence:true,evidence:'Trecho da entrevista',sourceIds:['source-ready']}]}});
    return response({sources:[{id:'source-ready',name:'Entrevista',kind:'text',status:'ready',confidential:false,publicable:true,provenance:{author:'Equipe',date:'2026-09-06',evidence:'Arquivo próprio'}},{id:'source-pending',name:'Link',kind:'link',status:'pending',confidential:false,publicable:false,provenance:{}}]});
  });
  const panel=host(),mounted=api.render({host:panel,mode:'planning',brandId:'brand-1',brand:{context:{objective:'Ensinar',audience:'Gestores'}}});await mounted.ready;
  panel.onclick({target:target({ca:'select-source',source:'source-ready'})});
  const form={dataset:{caForm:'ideas'},matches:selector=>selector==='[data-ca-form]',elements:{topic:{value:'Documentação operacional'},objective:{value:'Ensinar'},audience:{value:'Gestores'}}};
  panel.onsubmit({target:form,preventDefault(){}});await mounted.whenIdle();
  const body=JSON.parse(calls.find(call=>call.options.method==='POST').options.body);
  assert.deepEqual(body,{operation:'ideas',brandId:'brand-1',sourceIds:['source-ready'],topic:'Documentação operacional',objective:'Ensinar',audience:'Gestores'});
  assert.match(panel.innerHTML,/Hipótese editorial baseada em fonte/);
  assert.match(panel.innerHTML,/Exige verificação adicional/);
  assert.match(panel.innerHTML,/Usar como rascunho de pauta/);
  assert.doesNotMatch(panel.innerHTML,/pauta criada|fato comprovado/i);
  assert.match(source,/aria-pressed="\$\{selected\}"/);
  assert.doesNotMatch(source,/topic:state\.topic\|\|'Ideias a partir/);
});

test('partial generation requires the member credential and explicit confirmation contract',()=>{
  assert.match(source,/confirmation:'GERAR COM MINHA OPENAI'/);
  assert.match(source,/selection:\{caption,partIndices:currentPart\?\[index\]:\[\]\}/);
  assert.match(source,/job\?\.state!=='completed'/);
  assert.match(source,/job\?\.state==='uncertain'/);
  assert.match(source,/state\.stale=stable\(state\.getDraft\?\.\(\)\)!==base/);
  assert.match(source,/não pode substituir a versão atual/);
  assert.match(source,/A resposta nunca é aplicada automaticamente/);
});

test('file, transcription, image and AI idea tools require their explicit contracts',()=>{
  assert.match(source,/bytesBase64/);
  assert.match(source,/1024\*1024/);
  assert.match(source,/confirmation:'TRANSCRIBIR COM MINHA OPENAI'/);
  assert.match(source,/confirmation:'GERAR IMAGEM COM MINHA OPENAI'/);
  assert.match(source,/confirmation:'GERAR PAUTAS COM MINHA OPENAI'/);
  assert.match(source,/narrativeRevisionId/);
  assert.match(source,/narrativeConfirmation:'APROVAR ESTE ROTEIRO'/);
  assert.match(source,/approvedNarrativeRevisionId/);
  assert.match(source,/data-ca="approve-script" aria-pressed/);
  assert.match(source,/Revise e aprove a versão salva do roteiro antes de gerar mídia/);
  assert.match(source,/onUseAsset\?\./);
  assert.match(source,/action:'propose'/);
  assert.match(source,/expectedBrandRevision/);
});

test('ideas inherit the submitted audience and objective from their returned source basis',()=>{
  const api=boot(async()=>response({connected:false}));
  const ideas=api.normalizeIdeas({basis:{audience:'Donos de lojas',objective:'Organizar a operação'},ideas:[{title:'Organização diária',approach:'Um roteiro aplicável',sourceIds:['source-1']} ]});
  assert.equal(ideas[0].audience,'Donos de lojas');
  assert.equal(ideas[0].objective,'Um roteiro aplicável');
  assert.equal(ideas[0].pillar,'');
});

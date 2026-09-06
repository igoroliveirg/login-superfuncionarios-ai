import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../content-assist-ui.js',import.meta.url),'utf8');

function boot(fetchImpl){
  const window={memberDb:{session:{access_token:'member-token'}}};
  vm.runInContext(source,vm.createContext({window,fetch:fetchImpl,AbortController,URL,console,btoa:value=>Buffer.from(value,'binary').toString('base64'),crypto:{randomUUID:()=>`request-${Math.random().toString(16).slice(2).padEnd(8,'0')}`}}));
  return window.ContentAssistUI;
}
const response=(body,status=200)=>({ok:status>=200&&status<300,status,async json(){return body;}});
const host=()=>({innerHTML:'',querySelector(){return null;},onclick:null,onchange:null,oninput:null,onsubmit:null});
const target=dataset=>{const value={dataset,closest:selector=>selector==='[data-ca]'?value:null};return value;};

test('source-backed ideas send only ready source ids and remain drafts',async()=>{
  const calls=[],used=[],api=boot(async(url,options={})=>{
    calls.push({url:String(url),options});
    if(String(url).endsWith('content-credentials'))return response({connected:false});
    if(options.method==='POST')return response({result:{basis:{mode:'deterministic_source_anchored'},existingBriefs:[{id:'brief-1',topic:'Documentação operacional',revision:2}],ideas:[{title:'O custo de não documentar',approach:'Mostrar o processo',needsEvidence:true,evidence:'Trecho da entrevista',sourceIds:['source-ready']}]}});
    return response({sources:[{id:'source-ready',name:'Entrevista',kind:'text',status:'ready',confidential:false,publicable:true,provenance:{author:'Equipe',date:'2026-09-06',evidence:'Arquivo próprio'}},{id:'source-pending',name:'Link',kind:'link',status:'pending',confidential:false,publicable:false,provenance:{}}]});
  });
  const panel=host();panel.querySelector=selector=>selector==='.ca-idea-actions'?{insertAdjacentHTML(_where,html){panel.innerHTML+=html;}}:null;
  const mounted=api.render({host:panel,mode:'planning',brandId:'brand-1',brand:{context:{objective:'Ensinar',audience:'Gestores'}},onUseIdea:idea=>used.push(idea)});await mounted.ready;
  panel.onclick({target:target({ca:'select-source',source:'source-ready'})});
  const form={dataset:{caForm:'ideas'},matches:selector=>selector==='[data-ca-form]',elements:{topic:{value:'Documentação operacional'},objective:{value:'Ensinar'},audience:{value:'Gestores'}}};
  panel.onsubmit({target:form,preventDefault(){}});await mounted.whenIdle();
  const body=JSON.parse(calls.find(call=>call.options.method==='POST').options.body);
  assert.deepEqual(body,{operation:'ideas',brandId:'brand-1',sourceIds:['source-ready'],topic:'Documentação operacional',objective:'Ensinar',audience:'Gestores'});
  assert.match(panel.innerHTML,/Hipótese editorial baseada em fonte/);
  assert.match(panel.innerHTML,/Exige verificação adicional/);
  assert.match(panel.innerHTML,/Usar como rascunho de pauta/);
  assert.match(panel.innerHTML,/Já existe uma pauta com este assunto/);
  assert.doesNotMatch(panel.innerHTML,/pauta criada|fato comprovado/i);
  panel.onclick({target:target({ca:'use-idea',idea:'idea-0'})});
  assert.equal(used[0].approach,'Mostrar o processo');
  assert.match(source,/aria-pressed="\$\{selected\}"/);
  assert.doesNotMatch(source,/topic:state\.topic\|\|'Ideias a partir/);
});

test('media transcription stays revisable and image evidence is saved only by explicit source actions',async()=>{
  const calls=[],api=boot(async(url,options={})=>{
    const value=String(url),body=options.body?JSON.parse(options.body):null;calls.push({value,body});
    if(value.endsWith('content-credentials'))return response({connected:true,revision:3});
    if(options.method!=='POST'&&value.includes('content-assets'))return response({assets:[{id:'image-private',filename:'foto.png',mime:'image/png',publicable:false,source:{author:'Equipe',date:'2026-09-05',evidence:'Arquivo próprio',rights:'unknown'}},{id:'image-public',filename:'publica.png',mime:'image/png',publicable:true,source:{author:'Fotógrafa',date:'2026-08-30',evidence:'Licença 42',rights:'licensed'}},{id:'other',filename:'dados.csv',mime:'text/csv',publicable:false,source:{}}]});
    if(options.method!=='POST'&&value.includes('content-workspace'))return response({items:[]});
    if(options.method!=='POST')return response({sources:[]});
    if(value.endsWith('content-assist'))return response({result:{text:'Texto bruto para revisar.',reviewRequired:true,media:{kind:'video',mime:'video/mp4',filename:'briefing.mp4'}}});
    if(value.endsWith('content-sources'))return response({source:{id:`source-${calls.length}`,status:'ready',...body.source}});
    throw Error('unexpected request');
  });
  const panel=host(),mounted=api.render({host:panel,mode:'planning',brandId:'brand-1',brand:{context:{}}});await mounted.ready;
  const media={name:'briefing.mp4',type:'video/mp4',size:4,async arrayBuffer(){return Uint8Array.from([1,2,3,4]).buffer;}};
  const transcribe={matches:selector=>selector==='[data-ca-form]',dataset:{caForm:'transcribe'},elements:{audio:{files:[media]},language:{value:'pt'}}};
  panel.onsubmit({target:transcribe,preventDefault(){}});await mounted.whenIdle();
  const transcription=calls.find(call=>call.body?.operation==='transcribe').body;
  assert.equal(transcription.mediaBase64,'AQIDBA==');assert.equal(transcription.mime,'video/mp4');assert.equal(transcription.confirmation,'TRANSCRIBIR COM MINHA OPENAI');
  const saveTranscript={matches:selector=>selector==='[data-ca-form]',dataset:{caForm:'save-transcript'},elements:{name:{value:'Entrevista revisada'},text:{value:'Texto corrigido.'},author:{value:'Equipe'},date:{value:'2026-09-06'},evidence:{value:'Arquivo próprio'}}};
  panel.onsubmit({target:saveTranscript,preventDefault(){}});await mounted.whenIdle();
  const savedText=calls.find(call=>call.body?.source?.kind==='text').body.source;
  assert.equal(savedText.text,'Texto corrigido.');assert.equal(savedText.confidential,true);
  const saveImage={matches:selector=>selector==='[data-ca-form]',dataset:{caForm:'source-image'},elements:{assetId:{value:'image-public'},name:{value:'Foto da loja'},text:{value:''},confidential:{value:'false'},publicable:{value:'true'}}};
  panel.onsubmit({target:saveImage,preventDefault(){}});await mounted.whenIdle();
  const savedImage=calls.find(call=>call.body?.source?.kind==='image').body.source;
  assert.equal(savedImage.assetId,'image-public');assert.equal(savedImage.text,undefined);assert.equal(savedImage.confidential,false);assert.equal(savedImage.publicable,true);
  assert.deepEqual(savedImage.provenance,{author:'Fotógrafa',date:'2026-08-30',evidence:'Licença 42',rights:'licensed'});
  assert.match(source,/accept="audio\/\*,video\/mp4"/);assert.match(source,/Até 20 MB por arquivo/);
  assert.doesNotMatch(source,/asset\.publicable!==true/);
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
  assert.match(source,/mediaBase64/);
  assert.match(source,/20\*1024\*1024/);
  assert.match(source,/kind:'image'/);
  assert.match(source,/assetId:asset\.id/);
  assert.match(source,/nenhuma descrição é inventada/i);
  assert.match(source,/data\.result\?\.existingBriefs\|\|data\.result\?\.basis\?\.existingBriefs/);
});

test('ideas inherit the submitted audience and objective from their returned source basis',()=>{
  const api=boot(async()=>response({connected:false}));
  const ideas=api.normalizeIdeas({basis:{audience:'Donos de lojas',objective:'Organizar a operação'},ideas:[{title:'Organização diária',approach:'Um roteiro aplicável',sourceIds:['source-1']} ]});
  assert.equal(ideas[0].audience,'Donos de lojas');
  assert.equal(ideas[0].objective,'Organizar a operação');
  assert.equal(ideas[0].approach,'Um roteiro aplicável');
  assert.equal(ideas[0].pillar,'');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import sharp from 'sharp';
import {createContent} from '../content.mjs';
import {createContentSources} from '../content-sources.mjs';
import {createContentAssist} from '../content-assist.mjs';
import {createContentAssets} from '../content-assets.mjs';
import {decodeContentImage} from '../content-image.mjs';

const owner='11111111-1111-4111-8111-111111111111';
const other='22222222-2222-4222-8222-222222222222';
function setup(t){
  const key=randomBytes(32).toString('hex'),content=createContent({key}),brand=content.save(owner,{kind:'brand',expectedRevision:0,requestId:'assist-brand-0001',payload:{name:'Marca',context:{}}});
  const revision=content.save(owner,{kind:'revision',brandId:brand.id,expectedRevision:0,requestId:'assist-revision-0001',payload:{format:'carousel',caption:'Uma solução incrível para algo melhor',orderedParts:[{text:'A solução começa com uma situação concreta.'}],sourceIds:[]}});
  const sources=createContentSources({key,content}),assets=createContentAssets({key,resolveBrand:(o,b)=>content.read(o,{kind:'brand',id:b}),decodeImage:decodeContentImage});let relay=async(_owner,input)=>input.kind==='transcription'?{text:'Áudio convertido em texto.'}:{created:1,data:[{b64_json:'fixture'}]},calls=0;
  const byok={relay:async(...args)=>{calls++;return relay(...args);}};
  const assist=createContentAssist({key,content,sources,assets,byok});t.after(()=>{assist.close();assets.close();sources.close();content.close();});return {brand,revision,content,sources,assets,assist,setRelay(value){relay=value;},get calls(){return calls;}};
}
test('editorial analysis and contextual asset search expose concrete, local evidence',async t=>{
  const f=setup(t),result=await f.assist.analyze(owner,{brandId:f.brand.id,revisionId:f.revision.id});
  assert.equal(result.revisionId,f.revision.id);assert.ok(result.analysis.issues.some(issue=>issue.kind==='abstract_language'));
  assert.deepEqual(await f.assist.searchAssets(owner,{brandId:f.brand.id,query:'pessoa'}),{query:'pessoa',matches:[],state:'no_contextual_asset',message:'Nenhuma imagem contextualizada foi encontrada; escolha composição tipográfica ou envie material com proveniência.'});
  await assert.rejects(()=>f.assist.analyze(other,{brandId:f.brand.id,revisionId:f.revision.id}),error=>error.status===404);
});
test('accepted preferences create a reversible brand-memory revision only after an explicit CAS decision',async t=>{
  const f=setup(t),proposal=await f.assist.preference(owner,{brandId:f.brand.id,requestId:'assist-preference-0001',action:'propose',text:'Evitar promessas absolutas.'});
  assert.equal(proposal.status,'proposed');const acceptedInput={brandId:f.brand.id,action:'accept',proposalId:proposal.id,expectedBrandRevision:1,requestId:'assist-preference-accept-0001'},accepted=await f.assist.preference(owner,acceptedInput);assert.equal(accepted.status,'applied');assert.equal(accepted.id,proposal.id);assert.equal(accepted.appliedBrandRevision,2);
  assert.deepEqual(f.content.read(owner,{kind:'brand',id:f.brand.id}).context.editorialPreferences,[{id:proposal.id,text:'Evitar promessas absolutas.'}]);
  assert.deepEqual(await f.assist.preference(owner,acceptedInput),accepted);
  const reverted=await f.assist.preference(owner,{brandId:f.brand.id,action:'revert',proposalId:proposal.id,expectedBrandRevision:2,requestId:'assist-preference-revert-0001'});assert.equal(reverted.status,'reverted');assert.equal(reverted.revertedBrandRevision,3);assert.deepEqual(f.content.read(owner,{kind:'brand',id:f.brand.id}).context.editorialPreferences,[]);
  assert.deepEqual(await f.assist.preference(owner,{brandId:f.brand.id,requestId:'assist-preference-0001',action:'propose',text:'Evitar promessas absolutas.'}),proposal);
});
test('ideas are explicitly anchored to versioned sources from the same brand',async t=>{
  const f=setup(t),source=await f.sources.save(owner,{brandId:f.brand.id,expectedRevision:0,requestId:'assist-source-0001',source:{kind:'text',name:'Entrevista aprovada',text:'Participantes relataram que a primeira etapa reduziu dúvidas.',confidential:false,publicable:false,provenance:{author:'Equipe',date:'2026-09-06',evidence:'Arquivo autorizado',rights:'owned'}}}),existing=f.content.save(owner,{kind:'brief',brandId:f.brand.id,expectedRevision:0,requestId:'assist-existing-brief-0001',payload:{topic:'Primeira etapa',objective:'Explicar o processo',audience:'Novos participantes',pillar:'Educação',sourceIds:[source.id]}});
  const ideas=await f.assist.ideas(owner,{brandId:f.brand.id,topic:'primeira etapa',objective:'clareza',audience:'novos participantes',sourceIds:[source.id]});
  assert.equal(ideas.basis.mode,'deterministic_source_anchored');assert.equal(ideas.basis.sources[0].revision,1);assert.match(ideas.ideas[0].evidence,/reduziu dúvidas/);assert.deepEqual(ideas.ideas[0].sourceIds,[source.id]);
  assert.deepEqual(ideas.existingBriefs,[{id:existing.id,revision:1,topic:'Primeira etapa',objective:'Explicar o processo',audience:'Novos participantes',match:'same_topic_normalized'}]);
});
test('ideas flag an explainable similar topic without blocking a deliberate variation',async t=>{
  const f=setup(t),source=await f.sources.save(owner,{brandId:f.brand.id,expectedRevision:0,requestId:'assist-similar-source-0001',source:{kind:'text',name:'Entrevista',text:'O atendimento automatizado reduziu o tempo de espera.',confidential:false,publicable:false,provenance:{author:'Equipe',date:'2026-09-06',evidence:'Entrevista própria',rights:'owned'}}});
  const existing=f.content.save(owner,{kind:'brief',brandId:f.brand.id,expectedRevision:0,requestId:'assist-similar-brief-0001',payload:{topic:'Automação prática no atendimento comercial',objective:'Explicar o processo',audience:'Gestores',pillar:'Operação',sourceIds:[source.id]}});
  const result=await f.assist.ideas(owner,{brandId:f.brand.id,topic:'Como automatizar o atendimento de vendas',objective:'Reduzir espera',audience:'Gestores',sourceIds:[source.id]});
  assert.deepEqual(result.existingBriefs,[{id:existing.id,revision:1,topic:'Automação prática no atendimento comercial',objective:'Explicar o processo',audience:'Gestores',match:'similar_topic_terms',matchedTerms:['autom','atend']}]);
  assert.equal(result.ideas.length,3);
});
test('paid assistant actions require confirmation, own-key relay, and never retry an uncertain request',async t=>{
  const f=setup(t),base={brandId:f.brand.id,requestId:'assist-transcribe-0001',credentialRevision:'cred_1234567890',audioBase64:Buffer.from('audio').toString('base64'),mime:'audio/mpeg',filename:'audio.mp3'};
  await assert.rejects(()=>f.assist.transcribe(owner,base),error=>error.status===400);
  const result=await f.assist.transcribe(owner,{...base,confirmation:'TRANSCRIBIR COM MINHA OPENAI'});assert.deepEqual(result,{text:'Áudio convertido em texto.',reviewRequired:true,media:{kind:'audio',mime:'audio/mpeg',filename:'audio.mp3'}});
  assert.deepEqual(await f.assist.transcribe(owner,{...base,confirmation:'TRANSCRIBIR COM MINHA OPENAI'}),result);
});

test('own-key video transcription returns reviewable text without creating a source',async t=>{
  const f=setup(t),input={brandId:f.brand.id,requestId:'assist-video-transcribe-0001',credentialRevision:'cred_1234567890',mediaBase64:Buffer.from('video fixture').toString('base64'),mime:'video/mp4',filename:'entrevista.mp4',confirmation:'TRANSCRIBIR COM MINHA OPENAI'};
  f.setRelay(async(_owner,request)=>{assert.equal(request.kind,'transcription');assert.equal(request.payload.mediaBase64,input.mediaBase64);assert.equal(request.payload.mime,'video/mp4');return {text:'Transcrição revisável do vídeo.'};});
  const result=await f.assist.transcribe(owner,input);
  assert.deepEqual(result,{text:'Transcrição revisável do vídeo.',reviewRequired:true,media:{kind:'video',mime:'video/mp4',filename:'entrevista.mp4'}});
  assert.deepEqual(await f.sources.list(owner,{brandId:f.brand.id}),[]);assert.equal(f.calls,1);
});

test('own-key image output is normalized and stored as an adoptable private asset without editing a revision',async t=>{
  const f=setup(t),webp=await sharp({create:{width:320,height:240,channels:3,background:'#336699'}}).webp().toBuffer();
  f.setRelay(async(_owner,input)=>{assert.equal(input.kind,'image');return {created:1,data:[{b64_json:webp.toString('base64')}]};});
  const input={brandId:f.brand.id,requestId:'assist-image-0001',credentialRevision:'cred_1234567890',prompt:'Ilustração contextual da primeira etapa.',narrativeRevisionId:f.revision.id,narrativeConfirmation:'APROVAR ESTE ROTEIRO',confirmation:'GERAR IMAGEM COM MINHA OPENAI'};
  const generated=await f.assist.image(owner,input);
  assert.equal(generated.generated.kind,'generated');assert.equal(generated.generated.billing,'ownkey');assert.equal(generated.generated.reviewRequired,true);assert.equal(generated.asset.mime,'image/png');assert.equal(generated.asset.publicable,false);assert.equal(generated.asset.source.origin,'generated/ownkey');
  const stored=await f.assets.file(owner,{brandId:f.brand.id,id:generated.asset.id});assert.deepEqual(stored.asset,generated.asset);assert.deepEqual(await decodeContentImage(stored.bytes),{mime:'image/png',width:320,height:240});
  assert.equal(f.content.read(owner,{kind:'item',brandId:f.brand.id,id:f.revision.contentId}).currentRevision.id,f.revision.id);
  assert.deepEqual(await f.assist.image(owner,input),generated);assert.equal(f.calls,1);
});

test('a malformed image result remains a terminal paid intent and is never relayed twice',async t=>{
  const f=setup(t),input={brandId:f.brand.id,requestId:'assist-image-bad-0001',credentialRevision:'cred_1234567890',prompt:'Imagem válida.',narrativeRevisionId:f.revision.id,narrativeConfirmation:'APROVAR ESTE ROTEIRO',confirmation:'GERAR IMAGEM COM MINHA OPENAI'};
  f.setRelay(async()=>({data:[{b64_json:'not_base64!'}]}));
  await assert.rejects(()=>f.assist.image(owner,input),error=>error.code==='invalid_image_response');
  await assert.rejects(()=>f.assist.image(owner,input),error=>error.code==='processing_uncertain');
  assert.equal(f.calls,1);assert.deepEqual(await f.assets.list(owner,{brandId:f.brand.id}),[]);
});

test('image generation requires the current approved narrative and labels a post-charge edit as stale',async t=>{
  const f=setup(t),webp=await sharp({create:{width:320,height:240,channels:3,background:'#336699'}}).webp().toBuffer(),base={brandId:f.brand.id,requestId:'assist-image-narrative-0001',credentialRevision:'cred_1234567890',prompt:'Imagem baseada no roteiro.',narrativeRevisionId:f.revision.id,confirmation:'GERAR IMAGEM COM MINHA OPENAI'};
  await assert.rejects(()=>f.assist.image(owner,base),error=>error.code==='narrative_confirmation_required');assert.equal(f.calls,0);
  f.setRelay(async()=>{f.content.save(owner,{kind:'revision',brandId:f.brand.id,contentId:f.revision.contentId,expectedRevision:1,requestId:'assist-image-narrative-edit-0001',payload:{format:'carousel',caption:'Roteiro alterado depois do custo',orderedParts:[{text:'Novo argumento'}],sourceIds:[]}});return {data:[{b64_json:webp.toString('base64')}]};});
  const generated=await f.assist.image(owner,{...base,narrativeConfirmation:'APROVAR ESTE ROTEIRO'});assert.equal(generated.generated.stale,true);assert.equal(generated.generated.narrativeRevisionId,f.revision.id);assert.equal(generated.asset.mime,'image/png');
});

test('AI ideas require explicit own-key consent and return structured source-grounded proposals without saving a brief',async t=>{
  const f=setup(t),source=await f.sources.save(owner,{brandId:f.brand.id,expectedRevision:0,requestId:'assist-ai-source-0001',source:{kind:'text',name:'Entrevista aprovada',text:'Participantes relataram que a primeira etapa reduziu dúvidas.',confidential:false,publicable:false,provenance:{author:'Equipe',date:'2026-09-06',evidence:'Arquivo autorizado',rights:'owned'}}});
  f.setRelay(async(_owner,input)=>{assert.equal(input.kind,'text');assert.equal(input.payload.text.format.type,'json_schema');const context=JSON.parse(input.payload.input[1].content);assert.equal(context.brand.name,'Marca');assert.equal(context.sources[0].revision,source.revision);return {output:[{content:[{type:'output_text',text:JSON.stringify({ideas:[{title:'Dúvidas da primeira etapa',approach:'Explique a redução de dúvidas relatada e proponha uma pergunta de acompanhamento.',sourceIds:[source.id],claimsToVerify:['Confirmar a amostra da entrevista.']}]})}]}]};});
  const input={brandId:f.brand.id,topic:'primeira etapa',objective:'clareza',audience:'novos participantes',sourceIds:[source.id],mode:'ai',requestId:'assist-ideas-ai-0001',credentialRevision:'cred_1234567890',confirmation:'GERAR PAUTAS COM MINHA OPENAI'};
  await assert.rejects(()=>f.assist.ideas(owner,{...input,confirmation:'GERAR'}),error=>error.code==='generation_confirmation_required');
  const proposed=await f.assist.ideas(owner,input);
  assert.equal(proposed.basis.mode,'ai_source_anchored');assert.equal(proposed.reviewRequired,true);assert.deepEqual(proposed.ideas[0].sourceIds,[source.id]);assert.deepEqual(proposed.ideas[0].sourceRevisions,{[source.id]:source.revision});assert.equal(f.content.read(owner,{kind:'brand',id:f.brand.id}).revision,1);
  assert.deepEqual(await f.assist.ideas(owner,input),proposed);assert.equal(f.calls,1);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';

const root=new URL('../',import.meta.url);
const read=name=>readFile(new URL(name,root),'utf8');
const require=createRequire(import.meta.url);

test('Super IA appears immediately after Inicio in desktop navigation and remains available on mobile',async()=>{
  const html=await read('index.html');
  const home=html.indexOf('href="#home" data-route="home"');
  const superRoute=html.indexOf('href="#super-ia" data-route="super-ia"',home);
  const courses=html.indexOf('href="#courses" data-route="courses"',home);
  assert.ok(home>-1&&superRoute>home&&courses>superRoute);
  assert.match(html,/super-ai-orb--nav/);
  assert.match(html,/super-ai-orb--mobile/);
});

test('router registers the new protected experience',async()=>{
  const app=await read('app.js');
  assert.match(app,/'super-ia':'Super IA'/);
  assert.match(app,/'super-ia':\(\) => window\.SuperIA\.render/);
});

test('guided flow is one-question-at-a-time and ends in a phased delivery package',async()=>{
  const client=await read('super-ai.js');
  const api=await read('api/super-ai.js');
  assert.match(client,/Uma pergunta por vez/);
  assert.match(client,/Codex ou Claude/);
  assert.match(api,/exatamente UMA nova pergunta/);
  assert.match(api,/frontend_prompt/);
  assert.match(api,/backend_prompt/);
  assert.match(api,/deploy_prompt/);
  assert.match(api,/briefing mestre e três prompts independentes/);
});

test('each guided stage has a visible finite question budget',async()=>{
  const client=await read('super-ai.js');
  const api=await read('api/super-ai.js');
  assert.match(client,/id:'diagnosis'[^\n]+limit:6/);
  assert.match(client,/Pergunta \$\{current\} de até \$\{stage\.limit\}/);
  assert.match(client,/faltam no máximo/);
  assert.match(api,/Ao chegar ao teto, obrigatoriamente sintetize/);
  assert.match(api,/questionNumber>=questionLimit/);
  assert.match(client,/turns:\{diagnosis:0,solution:0,wireframe:0,screens:0,frontend:0,backend:0,deploy:0\}/);
});

test('closed questions offer selectable answers without removing free text',async()=>{
  const client=await read('super-ai.js');
  const api=await read('api/super-ai.js');
  const css=await read('super-ai.css');
  assert.match(api,/question_type/);
  assert.match(api,/enum:\['open','closed'\]/);
  assert.match(api,/maxItems:3/);
  assert.match(client,/data-super-choice/);
  assert.match(client,/data-super-custom/);
  assert.match(client,/textarea\.value=target\.dataset\.superChoice/);
  assert.match(client,/textarea\?\.focus\(\)/);
  assert.match(client,/id="super-ai-answer"/);
  assert.match(css,/\.super-ai-message-options\{[^}]*align-self:flex-end[^}]*justify-content:flex-end/);
  assert.match(css,/\.super-ai-message-options button/);
});

test('a ready stage becomes an explicit local decision instead of another AI turn',async()=>{
  const client=await read('super-ai.js');
  const api=await read('api/super-ai.js');
  assert.match(client,/data\.ready\?'':`<form class="super-ai-composer"/);
  assert.match(client,/data-super-adjust>Quero ajustar/);
  assert.match(client,/data-super-approve>Confirmar e avançar/);
  assert.match(client,/function adjustDecision\(\)/);
  assert.match(client,/\^\(sim\|confirmo\|correto\|pode avançar\|pode avancar\)/);
  assert.match(api,/A interface fará a confirmação sem iniciar outra rodada/);
});

test('approval is recorded in the conversation with a stage transition',async()=>{
  const client=await read('super-ai.js');
  const css=await read('super-ai.css');
  assert.match(client,/role:'user',stage:completed\.id,text:confirmation/);
  assert.match(client,/role:'transition',from:completed\.label,to:next\.label/);
  assert.match(client,/Agora: \$\{escapeHtml\(message\.to\)\}/);
  assert.match(client,/function repairLatestTransition\(\)/);
  assert.match(css,/\.super-ai-stage-transition\{/);
});

test('OpenAI secret is used only by the server function',async()=>{
  const client=await read('super-ai.js');
  const api=await read('api/super-ai.js');
  const html=await read('index.html');
  assert.doesNotMatch(client,/OPENAI_API_KEY/);
  assert.doesNotMatch(html,/OPENAI_API_KEY/);
  assert.match(api,/process\.env\.OPENAI_API_KEY/);
  assert.match(api,/\/auth\/v1\/user/);
});

test('local development can use the authenticated Codex CLI without exposing a browser secret',async()=>{
  const client=await read('super-ai.js');
  const api=await read('api/super-ai.js');
  const server=await read('scripts/dev-server.js');
  assert.match(server,/if\(!process\.env\.OPENAI_API_KEY\)process\.env\.SUPER_AI_LOCAL_CODEX\|\|='1'/);
  assert.match(api,/async function localCodexJson/);
  assert.match(api,/--ephemeral/);
  assert.match(api,/--ignore-user-config/);
  assert.match(api,/--sandbox','read-only'/);
  assert.match(api,/cwd:os\.tmpdir\(\)/);
  assert.match(api,/if\(!userAI\.enabled\(\)&&process\.env\.SUPER_AI_LOCAL_CODEX==='1'\)return localCodexJson/);
  assert.match(client,/volatileImage=result\.image/);
  assert.match(client,/image:volatileImage,imageStage:volatileImageStage/);
  assert.match(api,/A geração de imagens requer uma chave da API da OpenAI/);
});

test('local development prefers the faster Responses API and keeps Codex as a fallback',async()=>{
  const api=await read('api/super-ai.js');
  const server=await read('scripts/dev-server.js');
  assert.match(server,/if\(!process\.env\.OPENAI_API_KEY\)/);
  assert.match(api,/SUPER_AI_LOCAL_TIMEOUT_MS/);
  assert.match(api,/180_000/);
  assert.match(api,/SUPER_AI_TEXT_TIMEOUT_MS/);
  assert.match(api,/AbortSignal\.timeout\(timeout\)/);
});

test('VPS wrapper serves health and forwards raw request bodies to both API handlers',async()=>{
  const server=await read('scripts/dev-server.js');
  const dockerfile=await read('Dockerfile.vps');
  assert.match(server,/process\.env\.HOST\|\|'127\.0\.0\.1'/);
  assert.match(server,/const maxBodyBytes=256\*1024/);
  assert.match(server,/\['\/api\/super-ai',superAI\]/);
  assert.match(server,/\['\/api\/kit-callback',kitCallback\]/);
  assert.match(server,/req\.body=await rawBody\(req\)/);
  assert.doesNotMatch(server,/JSON\.parse\(raw\)/,'the wrapper leaves parsing to each handler');
  assert.match(server,/pathname==='\/healthz'/);
  assert.match(dockerfile,/HEALTHCHECK/);
  assert.match(dockerfile,/CMD \["node", "scripts\/dev-server\.js"\]/);
});

test('image readiness is checked before the visual generation action is released',async()=>{
  const client=await read('super-ai.js');
  const api=await read('api/super-ai.js');
  assert.match(client,/async function checkReadiness\(\)/);
  assert.match(client,/action:'readiness'/);
  assert.match(client,/Verificando geração/);
  assert.match(client,/Geração visual indisponível/);
  assert.match(client,/data-super-readiness/);
  assert.match(api,/function readinessStatus\(env=process\.env\)/);
  assert.match(api,/if\(action==='readiness'\)return send\(res,200,readinessStatus\(\)\)/);
});

test('readiness separates text fallback from image generation capability',()=>{
  const {_test}=require(new URL('../api/super-ai.js',import.meta.url).pathname);
  assert.deepEqual(_test.readinessStatus({SUPER_AI_LOCAL_CODEX:'1'}),{text:true,image:false});
  assert.deepEqual(_test.readinessStatus({OPENAI_API_KEY:'configured'}),{text:true,image:true});
  assert.deepEqual(_test.readinessStatus({}),{text:false,image:false});
});

test('long image generation keeps the production connection alive and has an explicit duration budget',async()=>{
  const api=await read('api/super-ai.js');
  const client=await read('super-ai.js');
  const vercel=JSON.parse(await read('vercel.json'));
  const {_test}=require(new URL('../api/super-ai.js',import.meta.url).pathname);
  assert.equal(_test.IMAGE_HEARTBEAT_MS,12_000);
  assert.match(api,/res\.write\(' '\)/);
  assert.match(api,/setInterval\(\(\)=>\{/);
  assert.match(api,/if\(action==='image'\)return await streamImage\(res,body\)/);
  assert.match(client,/if\(!response\.ok\|\|result\.error\) throw new Error/);
  assert.equal(vercel.functions['api/super-ai.js'].maxDuration,300);
});

test('the final Deploy stage becomes concluded only after its approval',async()=>{
  const client=await read('super-ai.js');
  assert.match(client,/data\.approvals\.includes\(stage\.id\)/);
  assert.match(client,/const progress=Math\.round\(\(data\.approvals\.length\/stages\.length\)\*100\)/);
  assert.match(client,/done\?'<i aria-hidden="true">✓<\/i>'/);
});

test('regenerating an existing package exposes a busy state and prevents duplicate requests',async()=>{
  const client=await read('super-ai.js');
  assert.match(client,/data-super-final \$\{data\.status==='working'\?'disabled':''\}>\$\{data\.status==='working'\?'Consolidando\.\.\.':'Regenerar pacote'\}/);
});

test('the guided text model defaults to GPT-5.6 Luna',async()=>{
  const api=await read('api/super-ai.js');
  const client=await read('super-ai.js');
  assert.match(api,/OPENAI_TEXT_MODEL\|\|'gpt-5\.6-luna'/);
  assert.doesNotMatch(api,/gpt-5\.4-mini/);
  assert.doesNotMatch(client,/GPT-5\.6 LUNA/);
});

test('motion respects reduced-motion preferences',async()=>{
  const css=await read('super-ai.css');
  assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
  assert.match(css,/super-energy-spin/);
});

test('the Super IA keeps a visible page title on narrow mobile screens',async()=>{
  const css=await read('super-ai.css');
  assert.match(css,/@media\(max-width:420px\)\{\.super-ai-hero\{display:grid\}/);
  assert.doesNotMatch(css,/@media\(max-width:420px\)\{\.super-ai-hero\{display:none\}/);
});

test('conversation is a responsive chat with accessible live updates',async()=>{
  const client=await read('super-ai.js');
  const css=await read('super-ai.css');
  assert.match(client,/role="log"/);
  assert.match(client,/aria-relevant="additions text"/);
  assert.match(client,/super-ai-typing/);
  assert.match(client,/scrollConversation/);
  assert.match(client,/conversation\.scrollTop=conversation\.scrollHeight/);
  assert.match(css,/\.super-ai-message\.user\{[^}]*align-self:flex-end[^}]*background:linear-gradient\(145deg,#123552,#0a253d\)/);
  assert.match(css,/\.super-ai-message\.assistant\{[^}]*align-self:flex-start[^}]*background:linear-gradient\(145deg,#f4c663,#e7aa35\)/);
  assert.match(css,/\.super-ai-message\.assistant p\{color:#15191d\}/);
  assert.match(css,/\.super-ai-transcript\{[^}]*overflow-y:auto/);
  assert.match(css,/\.super-ai-transcript\{[^}]*scroll-behavior:auto/);
});

test('Enter sends a chat answer while Shift Enter preserves a new line',async()=>{
  const client=await read('super-ai.js');
  assert.match(client,/event\.target\.matches\('#super-ai-answer'\)/);
  assert.match(client,/event\.key!==\'Enter\'/);
  assert.match(client,/event\.shiftKey\|\|event\.isComposing/);
  assert.match(client,/event\.target\.form\?\.requestSubmit\(\)/);
});

test('failed user messages expose contextual retry and delete recovery actions',async()=>{
  const client=await read('super-ai.js');
  const css=await read('super-ai.css');
  assert.match(client,/delivery:'sending'/);
  assert.match(client,/message\.delivery='failed'/);
  assert.match(client,/Mensagem não enviada/);
  assert.match(client,/const hasFailedAnswer=data\.messages\.some/);
  assert.match(client,/data\.ready\|\|hasFailedAnswer\|\|!data\.suggestions/);
  assert.match(client,/data-super-retry/);
  assert.match(client,/data-super-delete/);
  assert.match(client,/async function retryMessage\(id\)/);
  assert.match(client,/function deleteMessage\(id\)/);
  assert.match(client,/messages\.filter\(item=>item\.delivery!==\'failed\'\)/);
  assert.match(client,/Esta mensagem não recebeu confirmação de envio/);
  assert.match(css,/\.super-ai-message\.user\.failed\{/);
  assert.match(css,/html\[data-theme="light"\] \.super-ai-message\.user\.failed\{[^}]*background:linear-gradient\(145deg,#fff0ec,#ffe1da\)/);
  assert.match(css,/html\[data-theme="light"\] \.super-ai-message\.user\.failed \.super-ai-message-delivery button:first-child\{[^}]*background:#b83e32[^}]*color:#fff/);
  assert.match(css,/\.super-ai-message-delivery button/);
  assert.match(css,/\.super-ai-message-delivery button\{min-height:44px/);
});

test('decision record is rendered below the chat instead of beside it',async()=>{
  const client=await read('super-ai.js');
  const css=await read('super-ai.css');
  const chat=client.indexOf('<div class="super-ai-layout">${workbench()}</div>');
  const ledger=client.indexOf('${decisionLedger()}',chat);
  assert.ok(chat>-1&&ledger>chat);
  assert.match(css,/\.super-ai-layout\{display:block/);
  assert.match(css,/\.super-ai-ledger\{position:static/);
  assert.match(css,/\.super-ai-ledger-grid\{display:grid;grid-template-columns:1\.35fr repeat\(3,1fr\)/);
});

test('wireframe questions culminate in a free HTML product preview',async()=>{
  const client=await read('super-ai.js');
  const api=await read('api/super-ai.js');
  const css=await read('super-ai.css');
  assert.match(client,/stage\.id==='wireframe'\|\|stage\.id==='screens'/);
  assert.match(client,/function wireframePreview\(\)/);
  assert.match(client,/WIREFRAME INTERATIVO/);
  assert.doesNotMatch(client,/SEM CUSTO DE IMAGEM/);
  assert.match(client,/class="super-ai-wf-main"/);
  assert.doesNotMatch(client,/<main><div class="super-ai-wf-top"/);
  assert.match(client,/Aprovar wireframe e criar telas/);
  assert.doesNotMatch(api,/PRANCHA DE WIREFRAME DE PRODUTO/);
  assert.match(api,/body\.stage!==\'screens\'\|\|body\.image_kind!==\'screens\'/);
  assert.match(api,/process\.env\.OPENAI_IMAGE_MODEL\|\|'gpt-image-2'/);
  assert.match(css,/\.super-ai-wireframe-board\{/);
});

test('only final screens require a generated image before approval',async()=>{
  const client=await read('super-ai.js');
  assert.match(client,/currentStage\(\)\.id==='screens'/);
  assert.match(client,/data\.imageStage!==\'screens\'/);
  assert.match(client,/data\.image=null;data\.imageStage=''/);
});

test('the screens stage starts with palette presets and exactly four custom colors',async()=>{
  const client=await read('super-ai.js');
  const api=await read('api/super-ai.js');
  const css=await read('super-ai.css');
  assert.match(client,/id:'screens', number:'04', label:'Telas'/);
  assert.match(client,/const palettePresets = \[/);
  assert.match(client,/data-super-palette-form/);
  assert.match(client,/\['Base','Principal','Superfície','Destaque'\]/);
  assert.match(client,/data-super-palette-confirm/);
  assert.match(api,/palette:\{type:'array',maxItems:4/);
  assert.match(api,/Escolha as quatro cores da plataforma/);
  assert.match(api,/PALETA OBRIGATÓRIA/);
  assert.match(css,/\.super-ai-palette-presets\{/);
  assert.match(css,/\.super-ai-custom-palette fieldset\{/);
});

test('the compact seven-stage rail covers the full product delivery journey',async()=>{
  const client=await read('super-ai.js');
  const css=await read('super-ai.css');
  const ids=['diagnosis','solution','wireframe','screens','frontend','backend','deploy'];
  let previous=-1;
  for(const id of ids){const index=client.indexOf(`id:'${id}'`);assert.ok(index>previous);previous=index;}
  assert.match(client,/substeps:\['Dados','Regras','Integrações','Segurança'\]/);
  assert.match(client,/function substepRail\(stage,index\)/);
  assert.match(css,/\.super-ai-stages--seven\{position:relative;display:flex;grid-template-columns:none/);
  assert.match(css,/\.super-ai-stages--seven li\.active\{flex:1 1 520px/);
  assert.match(css,/li:not\(\.active\) \.super-ai-stage-copy>b/);
  assert.match(client,/index===data\.stage\?substepRail\(stage,index\):''/);
  assert.match(client,/index===data\.stage&&subIndex===firstPending\?'current':''/);
  assert.match(css,/\.super-ai-substeps>i\.current::before/);
  assert.match(css,/\.super-ai-stage-medallion svg/);
  assert.match(css,/li\.active \.super-ai-stage-medallion\{border-color:#d6921d;[^}]*linear-gradient\(145deg,#1b2b38,#07111d 72%\);color:#ffc85a/);
  assert.match(css,/data-theme="light"[^}]+li\.active \.super-ai-stage-medallion\{border-color:#c47d08/);
});

test('final handoff exposes separate readable and copyable prompts',async()=>{
  const client=await read('super-ai.js');
  const css=await read('super-ai.css');
  const promptHeader=client.indexOf('<section class="super-ai-prompt"');
  const copyAction=client.indexOf('data-super-copy="${data.activePrompt}">Copiar prompt</button>',promptHeader);
  const promptText=client.indexOf('<pre tabindex="0" aria-label="Prompt completo da etapa selecionada">',promptHeader);
  assert.ok(promptHeader>-1&&copyAction>promptHeader&&promptText>copyAction);
  assert.match(client,/data-super-copy="\$\{data\.activePrompt\}">Copiar texto completo/);
  assert.match(client,/Briefing mestre/);
  assert.match(client,/Front-end/);
  assert.match(client,/Back-end/);
  assert.match(client,/Deploy/);
  assert.match(client,/const original=button\.dataset\.copyLabel\|\|button\.textContent/);
  assert.match(css,/\.super-ai-execution\{min-height:0;max-height:none;overflow:hidden\}/);
  assert.match(css,/\.super-ai-prompt pre\{[^}]*overflow:auto/);
  assert.match(css,/\.super-ai-handoff \.super-ai-orb--handoff\{width:68px;height:68px;justify-self:center/);
});

test('completed journey keeps the approved wireframe and generated screens visible',async()=>{
  const client=await read('super-ai.js');
  const css=await read('super-ai.css');
  assert.match(client,/function artifactGallery\(\)/);
  assert.match(client,/Do wireframe à interface completa/);
  assert.match(client,/Wireframe das telas/);
  assert.match(client,/Telas completas/);
  assert.doesNotMatch(client,/4 prompts · 2 visuais/);
  assert.doesNotMatch(client,/A imagem fica salva apenas neste navegador/);
  assert.doesNotMatch(client,/>Recolher</);
  assert.match(client,/data-super-expand="wireframe"/);
  assert.match(client,/data-super-expand="screens"/);
  assert.match(client,/function artifactDialog\(\)/);
  assert.match(client,/function openArtifact\(kind\)/);
  assert.match(client,/dialog\.showModal\(\)/);
  assert.match(client,/persistArtifactImage\(result\.image\)/);
  assert.match(client,/restoreArtifactImage\(\)/);
  assert.match(client,/indexedDB\.open\(artifactDbName,1\)/);
  assert.match(client,/completedJourney=data\.approvals\.includes\('screens'\)/);
  assert.match(css,/\.super-ai-artifact-grid\{display:grid;grid-template-columns:1fr 1fr/);
  assert.match(css,/@media\(max-width:760px\)\{\.super-ai-artifacts/);
  assert.match(css,/\.super-ai-lightbox\{/);
});

test('internal model and generation-cost metadata stay out of the learner interface',async()=>{
  const client=await read('super-ai.js');
  assert.doesNotMatch(client,/SUPER IA · GPT-5\.6 LUNA/);
  assert.doesNotMatch(client,/O GPT Image 2 aplicará/);
  assert.doesNotMatch(client,/sem consumir uma geração de imagem/);
  assert.match(client,/<p class="eyebrow">SUPER IA<\/p>/);
});

test('the palette can be reopened for visual review without overwriting the completed journey',async()=>{
  const client=await read('super-ai.js');
  assert.match(client,/palettePreview=location\.hash==='#super-ia\/paleta'/);
  assert.match(client,/if\(palettePreview\) return;/);
  assert.match(client,/stage:3,status:'idle',ready:false,error:'',paletteConfirmed:false/);
  assert.match(client,/approvals:\['diagnosis','solution','wireframe'\]/);
  assert.match(client,/if\(!palettePreview\)restoreArtifactImage\(\)/);
});

test('questioning and execution prompts use decision-led vertical slices with evidence',async()=>{
  const api=await read('api/super-ai.js');
  assert.match(api,/a decisão que acabou de ser tomada e por que ela muda o produto/);
  assert.match(api,/maior ambiguidade restante/);
  assert.match(api,/opções orientadas à consequência/);
  assert.match(api,/uma fatia vertical do fluxo/);
  assert.match(api,/testes de integração pela interface pública/);
  assert.match(api,/Antes de declarar qualquer fase concluída/);
});

test('deploy teaches Codex or Claude to publish a Cloudflare-native stack',async()=>{
  const client=await read('super-ai.js');
  const api=await read('api/super-ai.js');
  assert.match(client,/Conecte seu agente ao Cloudflare/);
  assert.match(client,/Codex ou Claude no computador/);
  assert.match(client,/Codex ou Claude na nuvem/);
  assert.match(client,/substeps:\['Conexão','Cloudflare','Dados','Validação'\]/);
  assert.match(api,/conectar Codex ou Claude ao Cloudflare/);
  assert.match(api,/Workers com ativos estáticos como padrão/);
  assert.match(api,/D1, KV ou R2/);
  assert.match(api,/Não presuma Supabase/);
  assert.match(api,/no Codex, adicionar e autorizar o MCP do Cloudflare/i);
  assert.match(api,/no Claude, instalar o plugin oficial/i);
  assert.match(api,/Toda publicação pública exige confirmação/);
});

test('final package is deterministically enriched even when the model is terse',()=>{
  const {_test}=require(new URL('../api/super-ai.js',import.meta.url).pathname);
  const enriched=_test.enrichFinalPackage({
    project_brief:'Briefing',
    frontend_prompt:'Frontend inicial.',
    backend_prompt:'Backend inicial.',
    deploy_prompt:'Deploy inicial.'
  });
  assert.match(enriched.frontend_prompt,/wireframe aprovado e a imagem das telas completas como fontes de verdade/);
  assert.match(enriched.frontend_prompt,/npx skills add https:\/\/github\.com\/leonxlnx\/taste-skill --skill image-to-code/);
  assert.match(enriched.frontend_prompt,/imagem aprovada como fonte visual, faça uma análise profunda/);
  assert.match(enriched.frontend_prompt,/não recorte uma composição antiga/);
  assert.match(enriched.frontend_prompt,/teste pela interface pública que falhe/);
  assert.match(enriched.backend_prompt,/matriz de permissões/);
  assert.match(enriched.backend_prompt,/teste de integração pelo endpoint ou contrato público/);
  assert.match(enriched.deploy_prompt,/codex mcp add cloudflare --url https:\/\/mcp\.cloudflare\.com\/mcp/);
  assert.match(enriched.deploy_prompt,/\/plugin install cloudflare@cloudflare/);
  assert.match(enriched.deploy_prompt,/npx wrangler whoami/);
  assert.match(enriched.deploy_prompt,/npx wrangler dev/);
  assert.match(enriched.deploy_prompt,/npx wrangler deploy/);
  assert.match(enriched.deploy_prompt,/D1.*KV.*R2/s);
  assert.match(enriched.deploy_prompt,/Supabase é opcional, não um requisito/);
  assert.match(enriched.deploy_prompt,/confirmação humana imediatamente antes da publicação pública/);
});

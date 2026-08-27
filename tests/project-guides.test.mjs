import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const catalogSource=await readFile(new URL('../projects-catalog.js',import.meta.url),'utf8');
const appSource=await readFile(new URL('../app.js',import.meta.url),'utf8');
const stylesSource=await readFile(new URL('../styles.css',import.meta.url),'utf8');
const context={window:{}};
vm.runInNewContext(catalogSource,context);
const [project]=context.window.MEMBER_PROJECTS;

test('the first project has eight complete internal guides',()=>{
  assert.equal(project.missions.length,8);
  for(const mission of project.missions){
    assert.ok(mission.guide,`${mission.id} has a guide`);
    assert.ok(mission.guide.steps.length>=4,`${mission.id} has at least four guided actions`);
    assert.ok(mission.guide.steps.every(step=>step.title&&step.instruction&&step.checkpoint),`${mission.id} gives a visible checkpoint for every action`);
    assert.ok(mission.guide.before.length>=3,`${mission.id} includes preparation`);
    assert.ok(mission.guide.terms.length>=3,`${mission.id} explains technical terms`);
    assert.ok(mission.guide.troubleshooting.length>=2,`${mission.id} includes troubleshooting`);
    assert.ok(mission.guide.proof.length>=3,`${mission.id} includes proof of completion`);
  }
});

test('stack cards point to internal missions instead of external documentation',()=>{
  assert.ok(project.stack.every(item=>item.mission&&!item.href));
  assert.match(appSource,/renderProjectGuide\(route\.id,route\.subId\)/);
  assert.match(appSource,/#project\/\$\{project\.id\}\/\$\{item\.mission\}/);
  assert.match(appSource,/Fontes oficiais opcionais/);
});

test('project guide content is written in Portuguese and avoids technical prerequisites',()=>{
  assert.match(project.level,/Nenhuma experiência necessária/);
  assert.match(project.missions[0].guide.intro,/não precisa saber programar/i);
  assert.match(appSource,/Sem experiência técnica/);
  assert.match(appSource,/Não avance enquanto/);
});

test('every learner instruction offers Codex and Claude together',()=>{
  for(const mission of project.missions){
    for(const step of mission.guide.steps){
      const copy=JSON.stringify(step);
      if(/Codex/.test(copy)) assert.match(copy,/Claude/,`${mission.id}: ${step.title} mentions both options`);
    }
  }
  assert.equal(Array.from(project.stack.slice(0,2),item=>item.name).join('|'),'Codex|Claude');
  assert.match(appSource,/Mensagem pronta para Codex ou Claude/);
  assert.match(appSource,/Codex ou Claude na nuvem/);
});

test('environment guide gives beginners official download actions and visual instructions',()=>{
  const environment=project.missions.find(mission=>mission.id==='ambiente');
  assert.ok(environment.guide.steps.length>=8);
  const [choiceStep]=environment.guide.steps;
  assert.deepEqual(Array.from(choiceStep.choices,choice=>choice.name),['Codex','Claude Code']);
  assert.equal(choiceStep.choices[0].actions[0].href,'https://chatgpt.com/download/');
  assert.equal(choiceStep.choices[1].actions[0].href,'https://claude.com/download');
  assert.ok(environment.guide.steps.filter(step=>step.cues).length>=4);
  assert.match(appSource,/guide-tool-choices/);
  assert.match(appSource,/guide-action-links/);
  assert.match(stylesSource,/html\[data-theme="light"\] \.guide-tool-choices a\.primary/);
  assert.match(stylesSource,/color:#fff8e9/);
});

test('all forty-two actions have unique concrete illustrations and micro instructions',async()=>{
  const steps=project.missions.flatMap(mission=>mission.guide.steps);
  assert.equal(steps.length,42);
  assert.equal(new Set(steps.map(step=>step.visual.image)).size,42);
  for(const step of steps){
    assert.ok(step.walkthrough.length>=3,`${step.title} has at least three micro actions`);
    assert.ok(step.walkthrough.every(item=>item.label&&item.detail),`${step.title} explains every micro action`);
    assert.match(step.visual.image,/assets\/images\/projects\/software-guide\/.+\.webp$/);
    assert.ok(step.visual.title&&step.visual.caption,`${step.title} gives the illustration context`);
    await access(new URL(`../${step.visual.image}`,import.meta.url));
  }
  assert.match(appSource,/guide-illustration/);
  assert.match(appSource,/Faça exatamente assim/);
  assert.doesNotMatch(catalogSource,/software-journey-stardust/);
});

test('external setup actions open the correct product screen from inside the guide',()=>{
  const actionLinks=project.missions.flatMap(mission=>mission.guide.steps.flatMap(step=>step.links||[]));
  const destinations=new Set(actionLinks.map(link=>link.href));
  for(const href of ['https://github.com/signup','https://github.com/new','https://supabase.com/dashboard/projects','https://vercel.com/new','https://vercel.com/dashboard']){
    assert.ok(destinations.has(href),`${href} is available at the step that needs it`);
  }
});

test('completing a guide advances to the next mission automatically',()=>{
  assert.match(appSource,/data-project-advance/);
  assert.match(appSource,/advance:target\.hasAttribute\('data-project-advance'\)/);
  assert.match(appSource,/location\.hash=next\?`project\/\$\{projectId\}\/\$\{next\.id\}`:`project\/\$\{projectId\}`/);
  assert.match(appSource,/Missão concluída\. Abrindo o próximo passo\./);
});

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const catalogSource=await readFile(new URL('../projects-catalog.js',import.meta.url),'utf8');
const appSource=await readFile(new URL('../app.js',import.meta.url),'utf8');
const stylesSource=await readFile(new URL('../styles.css',import.meta.url),'utf8');
const coursesSource=await readFile(new URL('../catalog.js',import.meta.url),'utf8');
const htmlSource=await readFile(new URL('../index.html',import.meta.url),'utf8');
const renderTemplatesSource=appSource.slice(appSource.indexOf('function renderTemplates()'),appSource.indexOf('function designResourceCard'));
const renderProjectsSource=appSource.slice(appSource.indexOf('function renderProjects()'),appSource.indexOf('function renderProject('));
const context={window:{}};
vm.runInNewContext(catalogSource,context);
const library=context.window.MEMBER_TEMPLATE_LIBRARY;
const cards=library.cards(library.entries);
const memberCatalog=JSON.parse(coursesSource.slice(coursesSource.indexOf('{'),coursesSource.lastIndexOf('}')+1));
const courseIds=new Set(memberCatalog.courses.map(course=>course.id));

test('the template library carries the twelve curated entries and renders all confirmed cards',()=>{
  assert.equal(library.entries.length,12);
  assert.equal(cards.length,12);
  const names=new Set(cards.map(card=>card.name));
  for(const name of ['CloudMeet','Twenty','AFFiNE','member-area-template','social-media-agent','ads-library-scraper','film-toolkit','Ditado local por voz','openlinktree','frontend-slides','quill','parrot']){
    assert.ok(names.has(name),`${name} has a card`);
  }
});

test('quill and parrot render with the descriptions confirmed from their READMEs',()=>{
  const byId=new Map(cards.map(card=>[card.id,card]));
  assert.match(byId.get('quill').resolve,/local para macOS/);
  assert.match(byId.get('quill').resolve,/transcript etiquetado por falante/);
  assert.match(byId.get('parrot').resolve,/tecla fn/);
  assert.match(byId.get('parrot').resolve,/on-device/);
});

test('every rendered card carries a confirmed description',()=>{
  assert.ok(cards.every(card=>typeof card.resolve==='string'&&card.resolve.trim()!==''));
});

test('the card viewmodel is a pure filter over the entry array',()=>{
  assert.equal(library.cards([]).length,0);
  assert.equal(library.cards(null).length,0);
  const sample=library.cards([
    {id:'a',name:'A',repo:'https://github.com/x/a',resolve:'Faz algo confirmado.'},
    {id:'b',name:'B',repo:'https://github.com/x/b'},
    {id:'c',name:'C',resolve:'Sem repo.'}
  ]);
  assert.equal(sample.length,1);
  assert.equal(sample[0].id,'a');
  assert.equal(sample[0].stack,'Stack declarada no repositório');
  assert.equal(sample[0].lessonLabel,'Aula a produzir');
  assert.equal(sample[0].lessonHref,'');
});

test('lesson links point to courses that exist in the local catalog',()=>{
  const cloudmeet=cards.find(card=>card.id==='cloudmeet');
  assert.equal(cloudmeet.lessonHref,'#course/seu-proprio-calendly');
  const social=cards.find(card=>card.id==='social-media-agent');
  assert.equal(social.lessonHref,'#course/agente-social-media-ia');
  for(const card of cards.filter(item=>item.lessonHref)){
    const courseId=card.lessonHref.replace('#course/','');
    assert.ok(courseIds.has(courseId),`${card.name} links to the real course ${courseId}`);
  }
});

test('the member-area template is the automated kit card citing the kit entry',()=>{
  const kitCards=cards.filter(card=>card.kit);
  assert.equal(kitCards.length,1);
  assert.equal(kitCards[0].id,'member-area-template');
  assert.match(library.kitNote,/Entrada do kit/);
  assert.match(kitCards[0].stack,/Cloudflare Workers\/Pages \+ D1 \+ R2/,'kit stack matches the D11 default');
});

test('every card declares an https link and an honest lesson state',()=>{
  for(const card of cards){
    assert.match(card.repo,/^https:\/\//,`${card.name} has an https link`);
    assert.ok(card.resolve.length>0,`${card.name} says what it solves`);
    assert.ok(card.lessonHref?card.lessonLabel.length>0:/Aula a produzir|Recurso pronto/.test(card.lessonLabel),`${card.name} is honest about its lesson`);
  }
  const ditado=cards.find(card=>card.id==='ditado-local-por-voz');
  assert.equal(ditado.linkLabel,'Abrir recurso');
  assert.equal(cards.find(card=>card.id==='twenty').linkLabel,'Abrir repositório');
});

test('the common installation method is the Calendly lesson pattern, cited once',()=>{
  assert.match(library.method,/padrão da aula Calendly/);
  assert.match(library.method,/template no GitHub \+ agente de código \(Codex ou Claude\) \+ credenciais guiadas/);
  assert.equal(appSource.match(/library\.method/g).length,1,'the method renders in one place');
});

test('the templates section renders with Stardust cards, external safety and motion care',()=>{
  assert.match(renderTemplatesSource,/projects-templates/);
  assert.match(renderTemplatesSource,/template-grid/);
  assert.ok(/class="template-card[^"]*"[^>]*>/.test(renderTemplatesSource));
  assert.match(renderTemplatesSource,/safeUrl\(card\.repo\)/);
  const repoLink=renderTemplatesSource.match(/template-links"><a href="\$\{esc\(safeUrl\(card\.repo\)\)\}"[^>]*>/)[0];
  assert.match(repoLink,/target="_blank" rel="noopener noreferrer"/);
  assert.match(stylesSource,/\.template-card\{/);
  assert.match(stylesSource,/--motion-duration-quick/);
  assert.match(stylesSource,/@media\(prefers-reduced-motion:reduce\)\{\.template-card/);
  assert.match(stylesSource,/html\[data-theme="light"\] \.template-card\{/);
  assert.match(stylesSource,/\.template-grid\{grid-template-columns:1fr\}/);
});

test('the templates route is wired into the resources nav, switch, titles and renderers',()=>{
  const submenu=htmlSource.match(/<div class="nav-submenu" id="resources-submenu"[\s\S]*?<\/div>/)[0];
  assert.match(submenu,/<a class="nav-subitem" href="#templates" data-route="templates">/);
  assert.match(submenu,/data-glyph="templates"/);
  assert.match(submenu,/<span class="nav-label">Templates<\/span>/);
  const switchSource=appSource.slice(appSource.indexOf('function resourceSwitch'),appSource.indexOf('function renderTemplates'));
  assert.match(switchSource,/href="#templates"/);
  assert.match(switchSource,/active==='templates'\?'aria-current="page"':''/);
  assert.match(appSource,/templates:renderTemplates/);
  assert.match(appSource,/mcps:'MCPs',templates:'Templates'/);
  assert.match(appSource,/\['tools','skills','designs','mcps','templates'\]\.includes\(name\)/);
});

test('the install prompt is a deterministic pure function interpolating the entry repo',()=>{
  const twenty=library.entries.find(entry=>entry.id==='twenty');
  const first=library.installPromptFor(twenty);
  assert.equal(library.installPromptFor(twenty),first,'two calls are byte-identical');
  const fresh={window:{}};
  vm.runInNewContext(catalogSource,fresh);
  assert.equal(fresh.window.MEMBER_TEMPLATE_LIBRARY.installPromptFor(twenty),first,'a fresh context produces the same bytes');
  assert.match(first,/https:\/\/github\.com\/twentyhq\/twenty/,'the prompt clones the entry repo');
  assert.match(first,/agente de código do aluno/);
  assert.match(first,/Leia o README/);
  assert.match(first,/plano curto em linguagem simples antes de editar/);
});

test('the install prompt carries the human gates and the communication rule',()=>{
  const prompt=library.installPromptFor(library.entries.find(entry=>entry.id==='twenty'));
  assert.match(prompt,/mostre o plano de instalação e espere um sim explícito/,'dependency gate');
  assert.match(prompt,/somente no site ou aplicativo oficial/,'credentials only on official screens');
  assert.match(prompt,/Nunca cole segredo no chat nem em arquivo versionado/,'no secret in chat or versioned file');
  assert.match(prompt,/antes de qualquer deploy, publicação ou compra/,'human confirmation before deploy');
  assert.match(prompt,/Nunca faça pergunta técnica ao aluno/,'no technical question');
  assert.match(prompt,/Pergunta de negócio pode e deve ser feita/,'business question allowed');
  assert.match(prompt,/pare e explique em\nlinguagem simples o que falta/,'honest stop');
  assert.equal(catalogSource.match(/## Gates humanos/g).length,1,'the gates text lives once in the catalog');
  assert.equal(appSource.match(/Gates humanos/g),null,'the gates text does not leak into app.js');
});

test('kit and ready entries never get the generic install prompt and no prompt carries an em-dash',()=>{
  const byId=new Map(cards.map(card=>[card.id,card]));
  assert.equal(byId.get('member-area-template').installPrompt,'','the kit card points to the kit, not a generic prompt');
  assert.equal(byId.get('ditado-local-por-voz').installPrompt,'','ready tools get guided download, not a repo prompt');
  assert.ok(byId.get('twenty').installPrompt.length>0);
  assert.ok(byId.get('cloudmeet').installPrompt.length>0);
  assert.ok(byId.get('social-media-agent').installPrompt.length>0);
  for(const card of cards)assert.doesNotMatch(card.installPrompt,/\u2014/,`${card.name} prompt has no em-dash`);
});

test('the card renders a real copy button with label feedback and the kit card shows the kit instead',()=>{
  assert.match(renderTemplatesSource,/card\.installPrompt\?`<button type="button" data-copy-command="\$\{encodeURIComponent\(card\.installPrompt\)\}"/);
  assert.match(renderTemplatesSource,/data-copy-label="Copiar prompt de instalação"/);
  assert.match(renderTemplatesSource,/aria-label="Copiar prompt de instalação do template \$\{esc\(card\.name\)\}"/);
  assert.match(renderTemplatesSource,/card\.kit\?'<span class="template-kit-use">Usar o kit automatizado<\/span>'/);
  assert.match(appSource,/target\.textContent=target\.dataset\.copyLabel\|\|'Copiar mensagem'/,'the copy handler restores the button own label');
  assert.match(stylesSource,/\.template-links a,\.template-links button\{/);
  assert.match(stylesSource,/@media\(prefers-reduced-motion:reduce\)\{\.template-card,\.template-links a,\.template-links button\{transition:none\}/);
});

test('the templates route renders the full twelve-card library and projects keeps only a shortcut',()=>{
  assert.match(renderTemplatesSource,/window\.MEMBER_TEMPLATE_LIBRARY/);
  assert.match(renderTemplatesSource,/library\.cards\(library\.entries\)/);
  assert.match(renderTemplatesSource,/templates\.map\(card=>/);
  assert.equal(cards.length,12,'the shared viewmodel keeps the twelve cards the route renders');
  assert.doesNotMatch(renderProjectsSource,/MEMBER_TEMPLATE_LIBRARY/);
  assert.doesNotMatch(renderProjectsSource,/template-card/);
  assert.match(renderProjectsSource,/href="#templates"/);
  assert.match(renderProjectsSource,/Biblioteca de templates/);
});

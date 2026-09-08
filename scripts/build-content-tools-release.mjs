import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const [productionDir, sourceDir, outputDir, releaseTag] = process.argv.slice(2);
assert.ok(productionDir && sourceDir && outputDir && releaseTag, 'usage: productionDir sourceDir outputDir releaseTag');
fs.mkdirSync(outputDir, { recursive: true });

const read = (dir, file) => fs.readFileSync(path.join(dir, file), 'utf8');
const write = (file, value) => fs.writeFileSync(path.join(outputDir, file), value);
const replaceOnce = (value, needle, replacement, label) => {
  assert.equal(value.split(needle).length, 2, `unexpected anchor: ${label}`);
  return value.replace(needle, replacement);
};

let index = read(productionDir, 'index.html');
index = replaceOnce(
  index,
  '  <link rel="stylesheet" href="super-ai.css?v=20260829-01">',
  `  <link rel="stylesheet" href="super-ai.css?v=20260829-01">\n  <link rel="stylesheet" href="content.css?v=${releaseTag}">\n  <link rel="stylesheet" href="content-editor.css?v=${releaseTag}">\n  <link rel="stylesheet" href="content-publishing-ui.css?v=${releaseTag}">`,
  'content styles',
);
index = replaceOnce(
  index,
  '        <a href="/integracoes/meta/" data-platform-ads aria-label="Gestão de anúncios" data-tooltip="Gestão de anúncios"><span class="nav-glyph" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 13h7v8H3zM14 3h7v18h-7zM3 3h7v6H3z"/></svg></span><span class="nav-label">Gestão de anúncios</span><span class="sidebar-tooltip" aria-hidden="true">Gestão de anúncios</span></a>\n',
  '',
  'legacy desktop ads link',
);
const toolsNavigation = `        <div class="nav-resource" data-platform-tools>\n          <button class="nav-resource-toggle" type="button" data-tools-toggle aria-label="Ferramentas" data-tooltip="Ferramentas" aria-expanded="false" aria-controls="platform-tools-submenu"><span class="nav-glyph" aria-hidden="true"><span class="icon" style="--icon:url('assets/icons/experiment.svg')"></span></span><span class="nav-label">Ferramentas</span><span class="nav-chevron" aria-hidden="true">⌄</span><span class="sidebar-tooltip" aria-hidden="true">Ferramentas</span></button>\n          <div class="nav-submenu" id="platform-tools-submenu" hidden>\n            <a class="nav-subitem" href="/integracoes/meta/" data-platform-ads><span class="nav-glyph" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 13h7v8H3zM14 3h7v18h-7zM3 3h7v6H3z"/></svg></span><span class="nav-label">Gestão de Anúncios</span></a>\n            <a class="nav-subitem" href="#conteudo" data-route="conteudo"><span class="nav-glyph" aria-hidden="true"><span class="icon" style="--icon:url('assets/icons/brush.svg')"></span></span><span class="nav-label">Conteúdo</span></a>\n          </div>\n        </div>`;
const superAiNav = '        <a class="super-ai-nav" href="#super-ia" data-route="super-ia" aria-label="Super IA" data-tooltip="Super IA"><span class="super-ai-orb super-ai-orb--nav" aria-hidden="true"><i></i></span><span class="nav-label">Super IA</span><small>Beta</small><span class="sidebar-tooltip" aria-hidden="true">Super IA</span></a>';
index = replaceOnce(index, superAiNav, `${superAiNav}\n${toolsNavigation}`, 'tools navigation');
index = replaceOnce(
  index,
  '<a class="nav-subitem" href="#tools" data-route="tools"><span class="nav-glyph" data-glyph="tools" aria-hidden="true"><span class="icon" style="--icon:url(\'assets/icons/experiment.svg\')"></span></span><span class="nav-label">Ferramentas</span></a>',
  '<a class="nav-subitem" href="#tools" data-route="tools"><span class="nav-glyph" data-glyph="tools" aria-hidden="true"><span class="icon" style="--icon:url(\'assets/icons/experiment.svg\')"></span></span><span class="nav-label">Aplicativos</span></a>',
  'resources label',
);
index = replaceOnce(
  index,
  '<a href="/integracoes/meta/" data-platform-ads aria-label="Gestão de anúncios"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 13h7v8H3zM14 3h7v18h-7zM3 3h7v6H3z"/></svg>Anúncios</a>',
  '<a href="#ferramentas" data-route="ferramentas"><span class="icon" style="--icon:url(\'assets/icons/experiment.svg\')"></span>Ferramentas</a>',
  'mobile tools link',
);
index = replaceOnce(
  index,
  '<script src="app.js?v=20260901-stack"></script>',
  `<script src="content-assist-ui.js?v=${releaseTag}"></script><script src="content-publishing-ui.js?v=${releaseTag}"></script><script src="content-editor.js?v=${releaseTag}"></script><script src="content.js?v=${releaseTag}"></script><script src="app.js?v=${releaseTag}"></script>`,
  'content scripts',
);
write('index.html', index);

let app = read(productionDir, 'app.js');
app = replaceOnce(app, "function authenticated(value) { authShell.hidden = value; app.hidden = !value; if (!value) { view.innerHTML=''; setAuthView('login'); } }", "function authenticated(value) { authShell.hidden = value; app.hidden = !value; if (!value) { window.ContentWorkspace?.destroy(); view.innerHTML=''; setAuthView('login'); } }", 'content cleanup');
app = replaceOnce(app, "  if(collapsed&&submenu&&resourceToggle){submenu.hidden=true;resourceToggle.setAttribute('aria-expanded','false');}", "  if(collapsed&&submenu&&resourceToggle){submenu.hidden=true;resourceToggle.setAttribute('aria-expanded','false');}\n  if(collapsed)setToolsExpanded(false);", 'collapsed tools');
const parseRoute = "function parseRoute() { const hash = location.hash.slice(1) || 'home'; const [name,id,subId] = hash.split('/'); return {name,id,subId}; }";
const toolFunctions = `${parseRoute}\nfunction setToolsExpanded(expanded) {\n  const toggle=$('[data-tools-toggle]'),submenu=$('#platform-tools-submenu');\n  if(!toggle||!submenu)return;\n  toggle.setAttribute('aria-expanded',String(expanded));submenu.hidden=!expanded;\n}\nfunction renderToolsEntry() {\n  view.innerHTML='<section class="view"><header class="section-heading"><div><p class="eyebrow">Plataforma</p><h1>Ferramentas</h1></div></header><nav class="tools-directory" aria-label="Ferramentas"><a class="button button-secondary" href="/integracoes/meta/">Gestão de Anúncios</a><a class="button button-secondary" href="#conteudo">Conteúdo</a></nav></section>';\n}\nfunction renderContentEntry() {\n  if(window.ContentWorkspace)window.ContentWorkspace.render({view,user:state.user,profile:state.profile});\n  else view.innerHTML='<section class="view"><header class="section-heading"><div><p class="eyebrow">Ferramentas</p><h1>Conteúdo</h1><p class="muted">A ferramenta de conteúdo não carregou. Criação e publicação no Instagram ainda não estão disponíveis aqui.</p></div></header></section>';\n}`;
app = replaceOnce(app, parseRoute, toolFunctions, 'tools renderers');
app = replaceOnce(app, "  toggle.classList.toggle('active',resourcesActive);toggle.setAttribute('aria-expanded',String(resourcesOpen));submenu.hidden=!resourcesOpen;", "  toggle.classList.toggle('active',resourcesActive);toggle.setAttribute('aria-expanded',String(resourcesOpen));submenu.hidden=!resourcesOpen;\n  $('[data-tools-toggle]')?.classList.toggle('active',['conteudo','ferramentas'].includes(name));\n  setToolsExpanded(['conteudo','ferramentas'].includes(name)&&!document.documentElement.classList.contains('sidebar-collapsed'));", 'tools active state');
app = replaceOnce(app, "  if (app.hidden || !state.courses.length) return;\n  const route = parseRoute(); document.body.dataset.route=route.name; setNav(route.name); document.title = `Imersão IA - ${({home:'Início',courses:'Cursos',course:'Curso',lesson:'Aula','super-ia':'Super IA',projects:'Projetos',project:'Projeto',explore:'Explorar',progress:'Progresso',tools:'Ferramentas',skills:'Skills',designs:'Design',mcps:'MCPs',profile:'Perfil',case:'Caso real'})[route.name] || 'Área de membros'}`;\n  const renderers = {home:renderHome,courses:renderCourses,course:() => renderCourse(route.id),lesson:() => renderLesson(route.id),'super-ia':() => window.SuperIA.render({view,user:state.user,profile:state.profile}),projects:renderProjects,project:() => route.subId?renderProjectGuide(route.id,route.subId):renderProject(route.id),explore:renderExplore,progress:renderProgress,tools:() => renderResources('tools'),skills:() => renderResources('skills'),designs:renderDesigns,mcps:() => renderResources('mcps'),profile:renderProfile,case:() => renderCase(route.id)};", "  const route = parseRoute(),courseIndependent=new Set(['conteudo','ferramentas']);\n  if (app.hidden || (!state.courses.length&&!courseIndependent.has(route.name))) return;\n  document.body.dataset.route=route.name; setNav(route.name); document.title = `Imersão IA - ${({home:'Início',courses:'Cursos',course:'Curso',lesson:'Aula','super-ia':'Super IA',projects:'Projetos',project:'Projeto',explore:'Explorar',progress:'Progresso',conteudo:'Conteúdo',ferramentas:'Ferramentas',tools:'Aplicativos',skills:'Skills',designs:'Design',mcps:'MCPs',profile:'Perfil',case:'Caso real'})[route.name] || 'Área de membros'}`;\n  if(route.name!=='conteudo')window.ContentWorkspace?.destroy();\n  const renderers = {conteudo:renderContentEntry,ferramentas:renderToolsEntry,home:renderHome,courses:renderCourses,course:() => renderCourse(route.id),lesson:() => renderLesson(route.id),'super-ia':() => window.SuperIA.render({view,user:state.user,profile:state.profile}),projects:renderProjects,project:() => route.subId?renderProjectGuide(route.id,route.subId):renderProject(route.id),explore:renderExplore,progress:renderProgress,tools:() => renderResources('tools'),skills:() => renderResources('skills'),designs:renderDesigns,mcps:() => renderResources('mcps'),profile:renderProfile,case:() => renderCase(route.id)};", 'content routes');
app = replaceOnce(app, '>Ferramentas</a><a class="${active===\'skills\'', '>Aplicativos</a><a class="${active===\'skills\'', 'resource switch label');
const clickAnchor = "document.body.addEventListener('click',event=>{\n  const collapseButton=event.target.closest('[data-sidebar-collapse]');";
app = replaceOnce(app, clickAnchor, "document.body.addEventListener('click',event=>{\n  const toolsToggle=event.target.closest('[data-tools-toggle]');\n  if(toolsToggle){\n    const expanded=toolsToggle.getAttribute('aria-expanded')==='true';\n    if(document.documentElement.classList.contains('sidebar-collapsed'))applySidebarCollapsed(false,{persist:true});\n    setToolsExpanded(!expanded);return;\n  }\n  const collapseButton=event.target.closest('[data-sidebar-collapse]');", 'tools click');
write('app.js', app);

let styles = read(productionDir, 'styles.css');
styles += `\n/* ${releaseTag}: platform tools integration */\n.tools-directory{display:flex;flex-wrap:wrap;gap:16px;margin-top:24px}\n.tools-directory>a{min-height:48px}\n@media(max-width:760px){.app .mobile-nav{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(72px,1fr);overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none}.app .mobile-nav::-webkit-scrollbar{display:none}.mobile-nav a{min-height:48px;scroll-snap-align:start}}\n`;
write('styles.css', styles);

for (const file of ['content-assist-ui.js','content-editor.css','content-editor.js','content-publishing-ui.css','content-publishing-ui.js','content.css','content.js']) {
  fs.copyFileSync(path.join(sourceDir, file), path.join(outputDir, file));
}

console.log(JSON.stringify({ releaseTag, files: fs.readdirSync(outputDir).sort() }));

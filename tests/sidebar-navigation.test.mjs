import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
const sidebar=html.match(/<aside class="sidebar"[\s\S]*?<\/aside>/)?.[0]||'';

test('Super IA is the first destination after Inicio in the desktop sidebar',()=>{
  const home=sidebar.indexOf('data-route="home"');
  const superIA=sidebar.indexOf('data-route="super-ia"');
  const courses=sidebar.indexOf('data-route="courses"');
  assert.ok(home>=0&&superIA>home&&courses>superIA);
});

test('Projects and Resources use different primary icons',()=>{
  const projects=sidebar.match(/data-route="projects"[\s\S]*?assets\/icons\/([^']+)/)?.[1];
  const resources=sidebar.match(/data-glyph="resources"[\s\S]*?assets\/icons\/([^']+)/)?.[1];
  assert.equal(projects,'experiment.svg');
  assert.equal(resources,'systems.svg');
  assert.notEqual(projects,resources);
});

test('desktop sidebar can collapse, persists its state and keeps mobile untouched',()=>{
  assert.match(sidebar,/data-sidebar-collapse/);
  assert.ok(sidebar.indexOf('data-route="progress"')<sidebar.indexOf('data-sidebar-collapse'));
  assert.match(sidebar,/data-sidebar-collapse-label>Recolher menu</);
  assert.match(app,/immersao-sidebar-collapsed/);
  assert.match(app,/collapsed\?'Expandir menu':'Recolher menu'/);
  assert.match(app,/localStorage\.setItem\(sidebarCollapseKey/);
  assert.match(css,/html\.sidebar-collapsed \.sidebar\{width:88px/);
  assert.match(css,/@media\(max-width:760px\)\{\.sidebar-collapse\{display:none\}\}/);
});

test('theme control uses a solar lunar switch and collapse stays in the brand header flow',()=>{
  assert.match(sidebar,/class="sidebar-head"/);
  assert.match(sidebar,/class="theme-switch"[\s\S]*?theme-sun[\s\S]*?theme-moon/);
  assert.match(css,/\.sidebar-head\{display:block/);
  assert.match(css,/\.sidebar-collapse\{position:relative/);
  assert.match(css,/html\[data-theme="light"\] \.sidebar\{/);
  assert.match(css,/Light theme completion/);
  assert.match(css,/\.theme-switch>b\{[^}]*left:5\.5px;[^}]*width:28px;[^}]*transform:translateX\(37px\)/);
  assert.match(css,/\.theme-toggle-compact \.theme-switch>b\{[^}]*left:4px;[^}]*width:24px;[^}]*transform:translateX\(30px\)/);
  assert.match(css,/\.sidebar-collapsed \.theme-switch>b\{[^}]*left:1\.5px;[^}]*width:24px;[^}]*transform:translateX\(25px\)/);
  assert.match(css,/\.theme-toggle>\.theme-copy\{display:grid;min-width:0;gap:3px\}/);
  assert.doesNotMatch(css,/\.theme-toggle>span:last-child\{display:grid/);
});

test('collapsed navigation exposes readable labels on hover and keyboard focus',()=>{
  const labels=['Início','Super IA','Cursos','Projetos','Recursos','Explorar','Buscar','Progresso','Alternar tema','Perfil'];
  for(const label of labels) assert.match(sidebar,new RegExp(`class="sidebar-tooltip" aria-hidden="true">${label}<`));
  assert.match(css,/html\.sidebar-collapsed \.sidebar-tooltip\{/);
  assert.match(css,/:is\(:hover,:focus,:focus-visible\)>\.sidebar-tooltip\{/);
  assert.match(css,/html\[data-theme="light"\]\.sidebar-collapsed \.sidebar-tooltip\{/);
});

test('light project artwork keeps instructional copy on a high contrast reading field',()=>{
  assert.match(css,/--immersao-muted:#405b6c/);
  assert.match(css,/\.project-feature-shade\{background:linear-gradient\(90deg,[^}]*rgba\(244,248,249,\.78\) 67%/);
  assert.match(css,/\.project-feature-copy>p:not\(\.eyebrow\)[^}]*\{color:#294b5d/);
});

test('home constellation reflows before world labels can collide',()=>{
  assert.match(css,/@media\(min-width:1001px\) and \(max-width:1450px\)/);
  assert.match(css,/\.constellation-map\{width:min\(92%,720px\)/);
  assert.match(css,/@media\(min-width:761px\) and \(max-width:1000px\)/);
  assert.match(css,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css,/\.node-5 \.node-copy\{top:auto;bottom:calc\(100% \+ 7px\)\}/);
});

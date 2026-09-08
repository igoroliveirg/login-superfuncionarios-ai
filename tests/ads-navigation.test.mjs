import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const ads=readFileSync(new URL('../services/meta-ads/public/index.html',import.meta.url),'utf8');
test('Ads stays in the desktop Tools group and the mobile Tools directory',()=>{
  const links=root.match(/<a(?=[^>]*href="\/integracoes\/meta\/")(?=[^>]*data-platform-ads)[^>]*>/g)||[];
  assert.equal(links.length,1);
  assert.ok(root.indexOf('data-platform-ads')<root.indexOf('class="sidebar-collapse"'));
  const mobile=root.slice(root.indexOf('class="mobile-nav"'));
  assert.match(mobile,/href="#ferramentas" data-route="ferramentas"/);
  assert.doesNotMatch(mobile,/data-platform-ads/);
  assert.ok(links.every(link=>!link.includes('data-route')&&!link.includes('target=')));
  const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
  assert.match(app,/function renderToolsEntry[\s\S]*?href="\/integracoes\/meta\/"[\s\S]*?href="#conteudo"/);
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  assert.match(css,/\.app \.mobile-nav\{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax\(72px,1fr\)/);
});
test('Ads shell returns to platform and places theme outside account filters',()=>{
  assert.match(ads,/href="\/#home"/);
  const sidebar=ads.slice(ads.indexOf('<aside'),ads.indexOf('</aside>'));
  assert.match(sidebar,/data-theme-toggle/);
  assert.match(sidebar,/theme-switch/);
  assert.doesNotMatch(ads.slice(ads.indexOf('<header'),ads.indexOf('</header>')),/data-theme-toggle/);
  const boot=readFileSync(new URL('../services/meta-ads/public/theme.js',import.meta.url),'utf8');
  assert.match(root,/localStorage.getItem\('immersao-theme'\)/);
  assert.match(boot,/var key = 'immersao-theme'/);
});
test('Ads shell exposes both sibling tools without mixing their responsibilities',()=>{
  const switcher=ads.match(/<nav class="tool-switcher"[\s\S]*?<\/nav>/)?.[0]||'';
  assert.match(switcher,/aria-label="Ferramentas da plataforma"/);
  assert.match(switcher,/href="\/integracoes\/meta\/" aria-current="page">Gestão de Anúncios/);
  assert.match(switcher,/href="\/#conteudo">Conteúdo/);
  assert.match(ads,/href="\/#ferramentas">Ferramentas/);
});
test('Ads shell uses the current platform theme instead of the discontinued legacy stylesheet',()=>{
  assert.match(ads,/href="\/integracoes\/meta\/platform-theme\.css"/);
  assert.doesNotMatch(ads,/href="\/integracoes\/meta\/stardust\.css"/);
  assert.match(ads,/name="theme-color" content="#020812"/);
  const css=readFileSync(new URL('../services/meta-ads/public/platform-theme.css',import.meta.url),'utf8');
  assert.match(css,/--cosmos: #020812/);
  assert.match(css,/--night: #071421/);
  assert.match(css,/--surface: #0b1a29/);
  assert.match(css,/--gold: #efb94f/);
  assert.match(css,/--cream: #f4ede3/);
  assert.match(css,/\.ads-platform \.sidebar \{ width: 232px/);
});

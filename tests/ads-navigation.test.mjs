import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const ads=readFileSync(new URL('../services/meta-ads/public/index.html',import.meta.url),'utf8');
test('Main desktop and mobile menus link to same-origin ads workspace',()=>{
  const links=root.match(/<a href="\/integracoes\/meta\/" data-platform-ads[^>]*>/g)||[];
  assert.equal(links.length,2);
  assert.ok(root.indexOf('data-platform-ads')<root.indexOf('class="sidebar-collapse"'));
  assert.match(root.slice(root.indexOf('class="mobile-nav"')),/data-platform-ads/);
  assert.ok(links.every(link=>!link.includes('data-route')&&!link.includes('target=')));
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  assert.match(css,/\.app \.mobile-nav\{grid-template-columns:repeat\(7,minmax\(44px,1fr\)\)/);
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

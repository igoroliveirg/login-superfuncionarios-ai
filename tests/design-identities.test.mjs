import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');

test('resources exposes Design as the third destination before MCPs',()=>{
  assert.match(html,/href="#designs" data-route="designs"[\s\S]*?assets\/icons\/brush\.svg[\s\S]*?<span class="nav-label">Design<\/span>/);
  assert.doesNotMatch(html,/href="#designs" data-route="designs"[\s\S]{0,250}?assets\/icons\/explore\.svg/);
  assert.match(app,/\['tools','skills','designs','mcps','templates'\]\.includes\(name\)/);
  assert.match(app,/designs:renderDesigns/);
});

test('the design library ships the seven curated sources in order',()=>{
  const block=app.match(/const designResources = \[([\s\S]*?)\n\];/)?.[1]||'';
  const slugs=[...block.matchAll(/slug:'([^']+)'/g)].map(match=>match[1]);
  assert.deepEqual(slugs,['aura','transitions','rare-ui','beui','beautiful-ui','react-bits','getdesign']);
  for(const href of ['https://www.aura.build/','https://transitions.dev/','https://www.rareui.com/','https://beui.dev/','https://www.beautifului.dev/','https://www.reactbits.dev/','https://getdesign.md/design-md']) assert.ok(block.includes(`href:'${href}'`));
});

test('getdesign keeps the open GitHub collection as a secondary source',()=>{
  assert.match(app,/secondaryHref:'https:\/\/github\.com\/VoltAgent\/awesome-design-md\/tree\/main\/design-md'/);
  assert.match(app,/class="design-resource-source"/);
});

test('design resources open externally and remain searchable and responsive',()=>{
  assert.match(app,/class="design-resource-main"[\s\S]*?target="_blank" rel="noopener noreferrer"/);
  assert.match(app,/id="design-search" type="search"/);
  assert.match(css,/\.design-resources-grid\{display:grid;grid-template-columns:repeat\(2/);
  assert.match(css,/@media\(max-width:1180px\)\{\.design-resources-grid\{grid-template-columns:1fr/);
  assert.match(css,/@media\(max-width:760px\)\{\.design-resource-card/);
});

test('each design source has a local generated cover and long titles stay contained',()=>{
  const covers=[...app.matchAll(/image:'(assets\/images\/resources\/design\/[^']+\.webp)'/g)].map(match=>match[1]);
  assert.equal(covers.length,7);
  assert.equal(new Set(covers).size,7);
  for(const cover of covers) assert.ok(existsSync(new URL(`../${cover}`,import.meta.url)),`${cover} should exist`);
  assert.match(css,/\.design-resource-copy\{[^}]*overflow:hidden/);
  assert.match(css,/\.design-resource-copy h2\{[^}]*overflow-wrap:anywhere/);
});

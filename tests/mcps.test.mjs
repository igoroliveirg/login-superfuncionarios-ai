import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');

test('MCPs appears immediately after Design in the Resources submenu',()=>{
  const submenu=html.match(/id="resources-submenu"[\s\S]*?<\/div><\/div>/)?.[0]||'';
  assert.ok(submenu.indexOf('data-route="designs"')<submenu.indexOf('data-route="mcps"'));
  assert.match(submenu,/href="#mcps" data-route="mcps"[\s\S]*?<span class="nav-label">MCPs<\/span>/);
  assert.match(app,/\['tools','skills','designs','mcps','templates'\]\.includes\(name\)/);
  assert.match(app,/mcps:\(\) => renderResources\('mcps'\)/);
});

test('the MCP library ships ten verified destinations',()=>{
  const block=app.match(/mcps:\{eyebrow:[\s\S]*?\n  \]\}\n\};/)?.[0]||'';
  const names=[...block.matchAll(/\{name:'([^']+)'/g)].map(match=>match[1]);
  assert.deepEqual(names,['GitHub MCP','Cloudflare MCP','Supabase MCP','Figma MCP','Playwright MCP','Context7 MCP','Notion MCP','Google Drive MCP','Meta Ads MCP','Filesystem MCP']);
  for(const host of ['github.com/github/github-mcp-server','github.com/cloudflare/mcp','github.com/supabase-community/supabase-mcp','developers.figma.com/docs/figma-mcp-server','github.com/microsoft/playwright-mcp','github.com/upstash/context7','github.com/makenotion/notion-mcp-server','developers.google.com/workspace/drive/api/reference/mcp','github.com/pmlabs-org/mcp-meta-ads','github.com/modelcontextprotocol/servers']) assert.ok(block.includes(host));
});

test('MCP resources remain searchable, filterable and responsive',()=>{
  assert.match(app,/nouns=\{tools:'ferramentas',skills:'skills',mcps:'MCPs'\}/);
  assert.match(app,/openLabels=\{tools:'Abrir ferramenta',skills:'Ver no skills\.sh',mcps:'Ver MCP'\}/);
  assert.match(app,/resourceSwitch\('mcps'\)|active==='mcps'/);
  assert.match(css,/\.mcps-library \.resources-hero\{/);
  assert.match(css,/@media\(max-width:760px\)\{\.resources-switch\{/);
  assert.match(css,/html\[data-theme="light"\] \.mcps-library/);
  assert.match(css,/html\[data-theme="light"\] \.mcps-library \.resource-art\{[^}]*#fff 0,[^}]*#edf3f5 58%,#dfe9ed 100%/);
  assert.match(css,/data-resource-name="github mcp"[^}]*data-resource-name="notion mcp"[^}]*filter:invert\(1\)/s);
  assert.match(css,/\.mcps-library \.resources-signal img\{[^}]*width:132px;height:132px;padding:16px 12px/);
});

test('Runway logo adapts its contrast to the active theme',()=>{
  assert.match(app,/name:'Runway'[^\n]+runway\.svg/);
  assert.match(css,/html\[data-theme="light"\] \.tools-library \.resource-entry\[data-resource-name="runway"\] \.resource-art img\{filter:invert\(1\)\}/);
});

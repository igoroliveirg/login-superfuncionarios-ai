import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const sidebar=html.match(/<aside class="sidebar"[\s\S]*?<\/aside>/)[0];

test('Ferramentas sits below Super IA and groups only Ads and Content',()=>{
  const start=sidebar.indexOf('data-platform-tools');
  assert.ok(start>sidebar.indexOf('data-route="super-ia"'));
  assert.ok(start<sidebar.indexOf('data-route="courses"'));
  const group=sidebar.slice(start,sidebar.indexOf('data-route="courses"'));
  assert.equal((group.match(/class="nav-subitem"/g)||[]).length,2);
  assert.match(group,/href="\/integracoes\/meta\/" data-platform-ads/);
  assert.match(group,/href="#conteudo" data-route="conteudo"/);
  assert.equal((sidebar.match(/data-platform-ads/g)||[]).length,1);
  assert.doesNotMatch(group,/prototype|4210/);
  const resources=sidebar.slice(sidebar.indexOf('id="resources-submenu"'));
  assert.match(resources,/>Aplicativos<\/span>/);
  assert.doesNotMatch(resources,/>Ferramentas<\/span>/);
});

test('mobile opens both tools inside the existing application router',()=>{
  assert.match(html,/<nav class="mobile-nav"[\s\S]*?href="#ferramentas" data-route="ferramentas"/);
  assert.match(app,/conteudo:renderContentEntry,ferramentas:renderToolsEntry/);
  assert.match(app,/Criação e publicação no Instagram ainda não estão disponíveis aqui/);
});

test('Tools disclosure synchronizes visibility, expanded state and collapsed sidebar',()=>{
  const attrs={'aria-expanded':'false'};
  const toggle={getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v};
  const submenu={hidden:true};
  let collapsed=true;
  const functions=app.match(/function setToolsExpanded\(expanded\) \{[\s\S]*?\n\}/)[0];
  const handler=app.match(/document.body.addEventListener\('click',event=>\{\n  const toolsToggle=[\s\S]*?\n\}\);/)[0];
  let click;
  const context=vm.createContext({
    $:s=>s==='[data-tools-toggle]'?toggle:submenu,
    document:{documentElement:{classList:{contains:()=>collapsed}},body:{addEventListener:(type,fn)=>click=fn}},
    applySidebarCollapsed:value=>collapsed=value,
  });
  vm.runInContext(functions+'\n'+handler,context);
  const event={target:{closest:s=>s==='[data-tools-toggle]'?toggle:null}};
  click(event);
  assert.equal(collapsed,false);assert.equal(submenu.hidden,false);assert.equal(attrs['aria-expanded'],'true');
  click(event);
  assert.equal(submenu.hidden,true);assert.equal(attrs['aria-expanded'],'false');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {randomBytes,createHash} from 'node:crypto';
import {createServer,BASE} from '../server.mjs';
import {createStore} from '../store.mjs';

const source=readFileSync(new URL('../public/theme.js',import.meta.url),'utf8');
function theme({saved=null,light=false,blocked=false}={}) {
  const events={},windowEvents={},attributes={},label={},root={dataset:{}},meta={};
  let value=saved,change,click;
  const system={matches:light,addEventListener:(name,fn)=>{assert.equal(name,'change');change=fn;}};
  const button={setAttribute:(key,val)=>attributes[key]=val,removeAttribute:key=>delete attributes[key],querySelector:selector=>selector==='[data-theme-label]'?label:null,addEventListener:(name,fn)=>{assert.equal(name,'click');click=fn;}};
  const document={documentElement:root,querySelector:()=>meta,querySelectorAll:()=>[button],addEventListener:(name,fn)=>events[name]=fn};
  const window={matchMedia:()=>system,addEventListener:(name,fn)=>windowEvents[name]=fn};
  const localStorage={getItem:()=>{if(blocked)throw new Error('blocked');return value;},setItem:(key,v)=>{assert.equal(key,'immersao-theme');if(blocked)throw new Error('blocked');value=v;}};
  runInNewContext(source,{document,window,localStorage});
  return {root,meta,attributes,label,value:()=>value,ready:()=>events.DOMContentLoaded(),toggle:()=>click(),system:next=>{system.matches=next;change();},storage:next=>windowEvents.storage({key:'immersao-theme',newValue:next})};
}

test('Stardust chooses system theme before DOM ready and follows system until explicit selection',()=>{
  const page=theme({light:true});
  assert.equal(page.root.dataset.theme,'light');assert.equal(page.meta.content,'#eef3f6');
  page.system(false);assert.equal(page.root.dataset.theme,'dark');
  page.ready();page.toggle();assert.equal(page.value(),'light');
  page.system(false);assert.equal(page.root.dataset.theme,'light');
  assert.equal(page.attributes['aria-pressed'],undefined);assert.equal(page.label.textContent,'Ativar tema escuro');
  assert.equal(page.attributes['aria-label'],page.label.textContent);
  page.toggle();assert.equal(page.label.textContent,'Ativar tema claro');assert.equal(page.attributes['aria-label'],page.label.textContent);
});

test('Stardust preserves explicit preference across reload, syncs tabs and tolerates denied storage',()=>{
  const page=theme({saved:'dark',light:true});page.ready();assert.equal(page.root.dataset.theme,'dark');
  page.toggle();const reload=theme({saved:page.value()});assert.equal(reload.root.dataset.theme,'light');
  reload.storage('dark');assert.equal(reload.root.dataset.theme,'dark');
  reload.storage(null);assert.equal(reload.root.dataset.theme,'dark');
  const denied=theme({blocked:true,light:true});denied.ready();denied.toggle();assert.equal(denied.root.dataset.theme,'dark');
  assert.equal(theme({saved:'invalid',light:true}).root.dataset.theme,'light');
});

test('Stardust theme boot precedes CSS and application, and does not use unsafe HTML or network',()=>{
  const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
  assert.ok(html.indexOf('/theme.js')<html.indexOf('rel="stylesheet"'));
  assert.doesNotMatch(source,/innerHTML|fetch\(|XMLHttpRequest|document\.write/);
  assert.match(html,/<dialog[^>]*aria-labelledby="detail-title"/);
});

test('Platform theme, boot, official logos and legal pages are served with unchanged strict CSP',async t=>{
  const store=createStore(':memory:',randomBytes(32).toString('hex'));
  const server=createServer({config:{origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test'},store,meta:{}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>{server.close();store.close();});
  const origin=`http://127.0.0.1:${server.address().port}${BASE}`;
  for(const path of ['/theme.js','/platform-theme.css','/','/privacidade/','/exclusao/','/bussola/privacidade/','/bussola/exclusao/']){
    const response=await fetch(origin+path);assert.equal(response.status,200,path);
    assert.match(response.headers.get('content-security-policy'),/script-src 'self'/);
    assert.doesNotMatch(response.headers.get('content-security-policy'),/unsafe-inline|unsafe-eval/);
    const text=await response.text();
    if(path.endsWith('/')){assert.match(text,/\/theme.js/);assert.match(text,/\/(?:platform-theme|stardust)\.css/);assert.match(text,/data-theme-toggle/);}
  }
  for(const [theme,expected] of [['dark','ff66876304755472508347a85c4c8f13395fe307358c91825bf86a7513bce02a'],['light','27fc97413bdb1fe1cd88aab9d43390e702d737032fc7eb132a888fe1275a79ce']]){
    const path=origin+`/brand/logo-superfuncionarios-${theme}.png`;
    const response=await fetch(path);assert.equal(response.status,200);assert.equal(response.headers.get('content-type'),'image/png');
    assert.equal(createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex'),expected);
    const head=await fetch(path,{method:'HEAD'});assert.equal(head.status,200);assert.equal((await head.arrayBuffer()).byteLength,0);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../content-editor.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');

test('editor mapper sends only the three ordered-part contract keys',()=>{
  const window={};vm.runInContext(source,vm.createContext({window,console,setTimeout,clearTimeout,AbortController,URL,TextEncoder,btoa:value=>Buffer.from(value,'binary').toString('base64'),fetch:async()=>{throw new Error('unexpected')}}));
  const composition={version:1,sourceId:'source-1',format:'square',fit:'cover',background:'#071421',imageX:.5,imageY:.5,zoom:1,layers:[]};
  const mapped=window.ContentEditor.mapOrderedParts([{assetId:'export-1',sourceAssetId:'source-1',composition,sha256:'server-only',publicable:true}]);
  assert.deepEqual(JSON.parse(JSON.stringify(mapped)),[{assetId:'export-1',sourceAssetId:'source-1',composition}]);
});

test('member app loads the real visual editor beside the content workspace',()=>{
  assert.match(html,/href="content-editor\.css/);
  assert.match(html,/src="content-editor\.js/);
  assert.match(source,/import\('\/integracoes\/meta\/content-composition\.js'\)/);
  assert.doesNotMatch(source,/visual-composition\.js|\/api\/ai-|\/api\/publications|\/api\/campaign/);
});

test('editor captures live fields and guards private bytes with opening session ownership',()=>{
  assert.match(source,/state\.host\.oninput=/);
  assert.match(source,/applyFormValue\(state,input\)/);
  assert.match(source,/const draft=clone\(state\.draft\)/);
  assert.match(source,/Authorization:`Bearer \$\{state\.authToken\}`/);
  assert.match(source,/window\.memberDb\?\.session\?\.access_token===state\.authToken/);
  assert.doesNotMatch(source,/Promise\.all\(assets\.map/);
  assert.match(source,/finally\{if\(owns\(state\)\)\{state\.busy=false;render\(state\);\}\}/);
  assert.match(source,/MAX_IMAGES=8/);
  assert.match(source,/state\.images\.size<=MAX_IMAGES/);
  assert.match(source,/const undo=state\.host\.querySelector\('\[data-ce="undo"\]'\);if\(undo\)undo\.disabled=false/);
  assert.match(source,/async function download[\s\S]*?await ensureImage\(state,state\.draft\.parts\[state\.index\]\.sourceAssetId\)/);
  assert.match(source,/canvas\.toBlob\([\s\S]*?'image\/jpeg',\.95/);
  assert.match(source,/filename:`edit-\$\{metadataAsset\.filename\.replace\(\/\\\.\[\^\.\]\+\$\/, ''\)\}\.jpg`/);
});

test('input without focus creates one undo checkpoint and restores the previous draft',async()=>{
  const asset={id:'source-1',filename:'fonte.png',source:{author:'Equipe',evidence:'',rights:'unknown'}};
  const revision={format:'image',caption:'Legenda original',briefId:null,orderedParts:[{assetId:'export-1',sourceAssetId:'source-1',composition:{version:1,sourceId:'source-1',format:'square',fit:'cover',background:'#071421',imageX:.5,imageY:.5,zoom:1,layers:[{text:'Texto original',x:.1,y:.1,width:.8,size:50,color:'#ffffff',align:'left'}]}}]};
  const undoButton={disabled:true,dataset:{ce:'undo'},closest:selector=>selector==='[data-ce]'?undoButton:null};
  const canvas={};
  const workspace={classList:{add(){},remove(){}}};
  const host={innerHTML:'',closest:()=>workspace,querySelector(selector){if(selector==='[data-ce="undo"]')return undoButton;if(selector==='[data-ce-canvas]')return canvas;return null;},querySelectorAll(){return [];}};
  const window={memberDb:{session:{access_token:'token-1',user:{id:'user-1'}}}};
  const context=vm.createContext({window,console,setTimeout,clearTimeout,AbortController,Blob,TextEncoder,btoa:value=>Buffer.from(value,'binary').toString('base64'),URL:{createObjectURL:()=>`blob:source`,revokeObjectURL(){}},Image:class{async decode(){}},fetch:async url=>String(url).includes('content-assets?')?{ok:true,async json(){return {assets:[asset]};}}:String(url).includes('content-record?')?{ok:true,async json(){return {record:{item:{id:'content-1',revision:1},currentRevision:revision}};}}:{ok:true,async blob(){return new Blob(['image']);}},crypto:{randomUUID:()=>`request-1`}});
  vm.runInContext(source,context);
  const draws=[];
  await window.ContentEditor.open({host,brandId:'brand-1',contentId:'content-1',renderer:{drawContentComposition(canvas,asset,composition){draws.push(composition.layers[0].text);}}});
  const textInput={name:'text',type:'textarea',value:'Texto alterado',closest:selector=>selector==='[data-ce-form]'?{}:null};
  host.oninput({target:textInput});
  assert.equal(undoButton.disabled,false);
  assert.equal(draws.at(-1),'Texto alterado');
  host.onclick({target:undoButton});
  assert.equal(draws.at(-1),'Texto original');
  window.ContentEditor.destroy();
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createContent} from '../content.mjs';
import {createContentAssets} from '../content-assets.mjs';
import {createContentEditor} from '../content-editor.mjs';

test('editor pins authorized original and exported raster hashes in immutable revisions',async t=>{
  const key=randomBytes(32).toString('hex'),core=createContent({key}),owner='member-a';
  const brand=core.save(owner,{kind:'brand',expectedRevision:0,requestId:'editor-brand-001',payload:{name:'Editor',context:{}}});
  const assets=createContentAssets({key,resolveBrand:(id,brandId)=>core.read(id,{kind:'brand',id:brandId}),decodeImage:async()=>({mime:'image/png',width:1080,height:1080})});
  t.after(()=>{assets.close();core.close();});
  const upload=(requestId,bytes,rights='owned')=>assets.upload(owner,{brandId:brand.id,requestId,bytes:Buffer.from(bytes),filename:'image.png',source:{origin:'Teste',author:'Autor',date:'2026-09-06',evidence:'Imagem própria',rights}});
  const original=await upload('editor-original-01','original'),exported=await upload('editor-export-01','exported');
  const editor=createContentEditor({content:core,assets});
  const composition={sourceId:original.id,format:'square',fit:'contain',background:'#ffffff',imageX:.5,imageY:.5,zoom:1,layers:[{text:'Uma ideia',x:.1,y:.1,width:.8,size:50,color:'#111111',align:'left'}]};
  const workflow={assignee:'Marina',dueAt:'2026-09-10T14:00',blocker:''};
  const input={kind:'revision',brandId:brand.id,expectedRevision:0,requestId:'editor-save-0001',payload:{format:'image',caption:'Legenda',sourceIds:[],workflow,channel:'instagram',orderedParts:[{assetId:exported.id,sourceAssetId:original.id,composition}]}};
  const revision=await editor.save(owner,input);
  assert.deepEqual(revision.workflow,workflow);assert.equal(revision.channel,'instagram');
  assert.equal(revision.orderedParts[0].sha256,exported.sha256);assert.equal(revision.orderedParts[0].sourceSha256,original.sha256);
  assert.deepEqual(await editor.save(owner,input),revision);
  await assert.rejects(editor.save('other',input),e=>e.status===404);
  await assert.rejects(editor.save(owner,{...input,requestId:'editor-save-0002',payload:{...input.payload,orderedParts:[{...input.payload.orderedParts[0],sha256:'fake'}]}}),e=>e.status===400);
  await assert.rejects(editor.save(owner,{...input,requestId:'editor-save-0003',payload:{...input.payload,format:'carousel'}}),e=>e.status===422);
  const second=await editor.save(owner,{...input,requestId:'editor-save-0004',contentId:revision.contentId,expectedRevision:1,payload:{...input.payload,caption:'Legenda revisada'}});
  assert.equal(second.sequence,2);assert.equal(core.read(owner,{kind:'revision',brandId:brand.id,id:revision.id}).caption,'Legenda');
});

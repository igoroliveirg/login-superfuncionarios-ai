import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {crc32,deflateSync} from 'node:zlib';
import {createStore} from '../store.mjs';
import {inspectMedia,MAX_MEDIA_BYTES} from '../media.mjs';
import {createServer,BASE} from '../server.mjs';

// Deterministic synthetic RGB PNG, no copyrighted or personal content.
function png(width=1080,height=1080){
  const chunk=(name,data)=>{const size=Buffer.alloc(4),checksum=Buffer.alloc(4),body=Buffer.concat([Buffer.from(name),data]);size.writeUInt32BE(data.length);checksum.writeUInt32BE(crc32(body));return Buffer.concat([size,body,checksum]);};
  const header=Buffer.alloc(13);header.writeUInt32BE(width);header.writeUInt32BE(height,4);header[8]=8;header[9]=2;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(Buffer.alloc((Math.min(width,1080)*3+1)*Math.min(height,1080)))),chunk('IEND',Buffer.alloc(0))]);
}
const owner='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002';
function setup(){const store=createStore(':memory:',randomBytes(32).toString('hex'));for(const id of [owner,other]){store.save(id,'1','fixture',Date.now()+86400000);store.select(id,'act_1');}return store;}
function creative(store){const r=store.beginCreative(owner,'act_1','media-fixture-request',{content:{headline:'Teste'},reviewed:true},100).record;return store.finishCreative(owner,'act_1',r.id,'ready',r.proposal);}

test('media permits raster containers only, bounds dimensions, size and rejects incomplete/animated files',()=>{
  assert.deepEqual({...inspectMedia(png()),sha256:''},{mime:'image/png',width:1080,height:1080,size:png().length,sha256:''});
  for(const bytes of [Buffer.from('<svg>'+('x'.repeat(100))+'</svg>'),png().subarray(0,-1),Buffer.concat([png(),Buffer.from('extra')]),png(99999),png(99),Buffer.alloc(MAX_MEDIA_BYTES+1)])assert.throws(()=>inspectMedia(bytes));
  const animated=png();animated.write('acTL',37);assert.throws(()=>inspectMedia(animated));
});

test('composition stores original, history and new approval revision, rejects wrong dimensions and foreign sources',t=>{
  const store=setup();t.after(()=>store.close());const bytes=png(),media=store.saveMedia(owner,'act_1',inspectMedia(bytes),bytes),foreign=store.saveMedia(other,'act_1',inspectMedia(bytes),bytes),c=creative(store);
  const first=store.attachMedia(owner,'act_1',c.id,1,media.id),composition={sourceId:media.id,format:'square',fit:'contain',background:'#020a13',imageX:.5,imageY:.5,zoom:1,layers:[{text:'Teste',x:.1,y:.1,width:.8,size:50,color:'#ffffff',align:'left'}]};
  assert.throws(()=>store.attachMedia(owner,'act_1',c.id,2,media.id,{...composition,sourceId:foreign.id}),e=>e.status===403);
  assert.throws(()=>store.attachMedia(owner,'act_1',c.id,2,media.id,{...composition,format:'story'}),e=>e.status===400);
  assert.throws(()=>store.attachMedia(owner,'act_1',c.id,2,media.id,{...composition,layers:[{...composition.layers[0],text:'x'.repeat(601)}]}),e=>e.status===400);
  const saved=store.attachMedia(owner,'act_1',c.id,first.revision,media.id,composition);assert.equal(saved.revision,3);assert.equal(saved.proposal.composition.sourceId,media.id);assert.equal(saved.proposal.visualHistory[0].revision,2);assert.equal(saved.proposal.reviewed,false);
  assert.throws(()=>store.attachMedia(owner,'act_1',c.id,2,media.id,composition),e=>e.status===409);
  assert.equal(store.attachMedia(owner,'act_1',c.id,3,media.id).proposal.composition,null);
});

test('media is deduplicated per account, isolated and attaching invalidates old approvals',t=>{
  const store=setup();t.after(()=>store.close());const image=png(),meta=inspectMedia(image),a=store.saveMedia(owner,'act_1',meta,image);
  assert.equal(store.saveMedia(owner,'act_1',meta,image).id,a.id);
  assert.notEqual(store.saveMedia(other,'act_1',meta,image).id,a.id);
  assert.equal(store.media(other,'act_1',a.id),null);assert.equal(store.media(owner,'act_2',a.id),null);
  assert.deepEqual(store.media(owner,'act_1',a.id).bytes,image);
  const c=creative(store),attached=store.attachMedia(owner,'act_1',c.id,1,a.id);
  assert.equal(attached.revision,2);assert.equal(attached.proposal.reviewed,false);assert.equal(attached.proposal.media.sha256,meta.sha256);
  assert.throws(()=>store.attachMedia(owner,'act_1',c.id,1,a.id),e=>e.status===409);
  assert.throws(()=>store.attachMedia(other,'act_1',c.id,2,a.id));
  const operation=store.beginPublication(owner,'act_1',c.id,2,{target:'fixture'});
  assert.equal(operation.started,true);assert.equal(store.beginPublication(owner,'act_1',c.id,2,{target:'fixture'}).started,false);
  assert.throws(()=>store.beginPublication(owner,'act_1',c.id,2,{target:'changed'}),e=>e.status===409);
  assert.throws(()=>store.editCreative(owner,'act_1',c.id,2,{}),e=>e.status===409);
  assert.throws(()=>store.attachMedia(owner,'act_1',c.id,2,a.id),e=>e.status===409);
  store.remove(owner);assert.equal(store.mediaList(owner,'act_1').length,0);assert.equal(store.publications(owner,'act_1').length,0);assert.equal(store.mediaList(other,'act_1').length,1);
});

test('media HTTP requires bearer/origin/account, serves only authorized bytes with no public URL',async t=>{
  const store=setup(),config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.test',anon:'fixture'};
  const server=createServer({store,config,meta:{},fetcher:async(_url,options)=>Response.json({id:options.headers.Authorization==='Bearer other'?other:owner,email_confirmed_at:'2026-01-01'})});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));config.origin=`http://127.0.0.1:${server.address().port}`;t.after(()=>{server.close();store.close();});
  const call=(path,method='GET',body,who='owner',origin=config.origin)=>fetch(config.origin+BASE+'/api/'+path,{method,body,headers:{Authorization:who?'Bearer '+who:'',Origin:origin,'Content-Type':'image/png'}});
  assert.equal((await call('media?account=act_1','POST',png(),'')).status,401);
  assert.equal((await call('media?account=act_1','POST',png(),'owner','https://evil.test')).status,403);
  assert.equal((await call('media','POST',png())).status,409);
  assert.equal((await call('media?account=act_2','POST',png())).status,409);
  const response=await call('media?account=act_1','POST',png());assert.equal(response.status,201);const {media}=await response.json();
  const downloaded=await call('media-file?account=act_1&id='+media.id);assert.equal(downloaded.status,200);assert.equal(downloaded.headers.get('content-type'),'image/png');assert.equal(downloaded.headers.get('cache-control'),'no-store');assert.equal(downloaded.headers.get('x-content-type-options'),'nosniff');assert.deepEqual(Buffer.from(await downloaded.arrayBuffer()),png());
  assert.equal((await call('media-file?account=act_1&id='+media.id,'GET',undefined,'other')).status,404);
  assert.equal((await call('media-file?account=act_1&id='+media.id,'GET',undefined,'')).status,401);
});

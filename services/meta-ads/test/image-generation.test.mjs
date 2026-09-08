import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {deflateSync,crc32} from 'node:zlib';
import {createStore} from '../store.mjs';
import {inspectMedia} from '../media.mjs';
import {imageConfiguration,createImageProvider,createImageGeneration} from '../image-generation.mjs';
import {AppError} from '../meta.mjs';
import {createServer,BASE} from '../server.mjs';

function png(){const chunk=(name,data)=>{const size=Buffer.alloc(4),crc=Buffer.alloc(4),body=Buffer.concat([Buffer.from(name),data]);size.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(body));return Buffer.concat([size,body,crc]);};const h=Buffer.alloc(13);h.writeUInt32BE(1024);h.writeUInt32BE(1024,4);h[8]=8;h[9]=2;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',deflateSync(Buffer.alloc(1024*3073))),chunk('IEND',Buffer.alloc(0))]);}
const owner='00000000-0000-4000-8000-000000000001';
const cfg={enabled:true,key:'private-fixture',model:'gpt-image-2',dailyLimit:2,quality:'medium'};
function setup(t,generate=async()=>({bytes:png(),provider:'openai',model:'gpt-image-2'})){
  const store=createStore(':memory:',randomBytes(32).toString('hex'));t.after(()=>store.close());store.save(owner,'1','token',Date.now()+86400000);store.select(owner,'act_1');
  const bytes=png(),media=store.saveMedia(owner,'act_1',inspectMedia(bytes),bytes);
  const p={business:{name:'Empresa',offer:'Teste',destination:'https://example.test',brandNotes:'Material oficial.'},content:{headline:'Título',body:'Texto',description:'Descrição',destination:'https://example.test',visualBrief:'Composição com logo',rationale:'Teste',claimsToVerify:[]},contextRevision:1};
  let source=store.beginCreative(owner,'act_1','source-image-request',p,10).record;store.finishCreative(owner,'act_1',source.id,'ready',p);source=store.attachMedia(owner,'act_1',source.id,1,media.id);
  const provider={...cfg,name:'openai',size:'1024x1024',generate},service=createImageGeneration({store,provider});
  return {store,source,service,input:{id:source.id,revision:2,requestId:'image-request-0001',prompt:'Criar composição com o material oficial.',policyId:service.capabilities().policyId,confirmation:'GERAR IMAGEM'}};
}

test('image configuration requires explicit activation, model, quality, key and bounded quota',()=>{
  const env={META_AI_IMAGES_ENABLED:'1',META_AI_OPENAI_KEY:'fixture',META_AI_IMAGE_MODEL:'gpt-image-2',META_AI_IMAGE_DAILY_LIMIT:'2',META_AI_IMAGE_QUALITY:'medium'};
  assert.equal(imageConfiguration(env).enabled,true);
  for(const k of Object.keys(env))assert.equal(imageConfiguration({...env,[k]:''}).enabled,false);
  assert.equal(imageConfiguration({...env,META_AI_IMAGE_DAILY_LIMIT:'1000'}).enabled,false);
});

test('image adapter sends authorized reference bytes to fixed edit endpoint with one bounded output',async()=>{
  const bytes=png(),reference={bytes,...inspectMedia(bytes)};
  const provider=createImageProvider(cfg,async(url,options)=>{
    assert.equal(url,'https://api.openai.com/v1/images/edits');assert.equal(options.redirect,'error');assert.equal(options.headers.Authorization,'Bearer private-fixture');
    const form=options.body;assert.equal(form.get('n'),'1');assert.equal(form.get('model'),'gpt-image-2');assert.equal(form.get('size'),'1024x1024');assert.equal(form.get('output_format'),'png');assert.equal(form.get('moderation'),'auto');assert.equal(form.has('input_fidelity'),false);
    assert.deepEqual(Buffer.from(await form.get('image[]').arrayBuffer()),bytes);
    return Response.json({data:[{b64_json:bytes.toString('base64')}]});
  });
  const result=await provider.generate({prompt:'Teste',business:{name:'Empresa'},content:{headline:'Teste',visualBrief:'Logo oficial'}},reference);assert.deepEqual(result.bytes,bytes);
});

test('image errors and oversize are sanitized and never trigger automatic retries',async()=>{
  const reference={bytes:png(),mime:'image/png'},proposal={content:{}};
  for(const response of [Response.json({error:{message:'private-key'}},{status:403}),Response.json({data:[{url:'https://evil.test'}]}),new Response('x'.repeat(8*1024*1024+1))]){
    let calls=0;await assert.rejects(()=>createImageProvider(cfg,async()=>{calls++;return response;}).generate(proposal,reference),e=>e.status===502&&!e.message.includes('private-key'));assert.equal(calls,1);
  }
  await assert.rejects(()=>createImageProvider(cfg,async()=>{throw Error('private');}).generate(proposal,reference),e=>e.status===504&&!e.message.includes('private'));
});

test('image variation preserves original, scopes reference, binds exact revision and replays without consumption',async t=>{
  let calls=0;const s=setup(t,async()=>{calls++;return {bytes:png(),model:'gpt-image-2',provider:'openai'};});
  for(const patch of [{policyId:'old'},{confirmation:''},{revision:1}])await assert.rejects(()=>s.service.generate(owner,'act_1',{...s.input,...patch},()=>{}));
  await assert.rejects(()=>s.service.generate(owner,'act_2',s.input,()=>{}));assert.equal(calls,0);
  const result=await s.service.generate(owner,'act_1',s.input,()=>{});
  assert.equal(result.status,'ready');assert.notEqual(result.id,s.source.id);assert.equal(result.proposal.parent.id,s.source.id);assert.equal(result.proposal.reviewed,false);
  assert.equal(s.store.creative(owner,'act_1',s.source.id).revision,2);
  assert.equal((await s.service.generate(owner,'act_1',s.input,()=>{})).id,result.id);assert.equal(calls,1);
});

test('image timeout/disconnect cannot duplicate or resurrect output; quotas are separate from text',async t=>{
  const s=setup(t,async()=>{throw new AppError(504,'Sem confirmação.');});
  const result=await s.service.generate(owner,'act_1',s.input,()=>{});assert.equal(result.status,'uncertain');
  assert.equal((await s.service.generate(owner,'act_1',s.input,()=>{})).status,'uncertain');
  await s.service.generate(owner,'act_1',{...s.input,requestId:'image-request-0002'},()=>{});
  await assert.rejects(()=>s.service.generate(owner,'act_1',{...s.input,requestId:'image-request-0003'},()=>{}),e=>e.status===429);
  const p=s.store.beginCreative(owner,'act_1','text-still-available',{content:null},10);assert.equal(p.started,true);
  s.store.remove(owner);assert.equal(s.store.mediaList(owner,'act_1').length,0);
});

test('image HTTP enforces authorization, origin, account and version before consuming, then replays the receipt',async t=>{
  const s=setup(t);let calls=0;
  const provider={...cfg,name:'openai',size:'1024x1024',generate:async()=>{calls++;return {bytes:png(),provider:'openai',model:'gpt-image-2'};}};
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.test',anon:'fixture'};
  const server=createServer({store:s.store,config,imageProvider:provider,meta:{accounts:async()=>[{id:'act_1'}]},fetcher:async()=>Response.json({id:owner,email_confirmed_at:'2026-01-01'})});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));config.origin=`http://127.0.0.1:${server.address().port}`;t.after(()=>server.close());
  const post=(patch={},auth=true,origin=config.origin)=>fetch(config.origin+BASE+'/api/generate-image',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...(auth?{Authorization:'Bearer fixture'}:{})},body:JSON.stringify({...s.input,account:'act_1',...patch})});
  assert.equal((await post({},false)).status,401);
  assert.equal((await post({},true,'https://evil.test')).status,403);
  assert.equal((await post({account:'act_2'})).status,409);
  assert.equal((await post({revision:1})).status,409);
  assert.equal(calls,0);
  const capabilities=await fetch(config.origin+BASE+'/api/generate-image?account=act_1',{headers:{Authorization:'Bearer fixture'}}).then(r=>r.json());
  assert.equal(capabilities.key,undefined);assert.equal(JSON.stringify(capabilities).includes(cfg.key),false);
  const first=await post();assert.equal(first.status,200);const receipt=await first.json();assert.equal(receipt.proposal.status,'ready');
  const again=await post().then(r=>r.json());assert.equal(again.proposal.id,receipt.proposal.id);assert.equal(calls,1);
  assert.equal(JSON.stringify(receipt).includes('private-fixture'),false);
});

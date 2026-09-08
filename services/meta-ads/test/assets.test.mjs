import test from 'node:test';
import assert from 'node:assert/strict';
import {createMeta} from '../meta.mjs';
const config={version:'v26.0',secret:'fixture'};
test('asset join retains catalog and historical entries, metrics aliases and safe images',async()=>{
  const urls=[];
  const meta=createMeta(config,async (input,options)=>{
    const url=new URL(input);urls.push(url);
    if(url.pathname.endsWith('/insights'))return new Response(JSON.stringify({data:[{ad_id:'1',ad_name:'Historical name',spend:'40',actions:[{action_type:'lead',value:'2'},{action_type:'onsite_conversion.lead_grouped',value:'2'}]},{ad_id:'2',ad_name:'Missing lead event',spend:'0'},{ad_id:'3',ad_name:'Archived',spend:'10'}]}));
    assert.equal(options.method,'POST');
    const batch=JSON.parse(options.body.get('batch'));assert.ok(batch.every(x=>x.method==='GET'));assert.equal(batch.length,3);
    return new Response(JSON.stringify([{code:200,body:JSON.stringify({id:'1',name:'Ad A',effective_status:'ACTIVE',creative:{image_url:'https://evil.test/a.png',thumbnail_url:'https://scontent.xx.fbcdn.net/a.jpg'}})},{code:200,body:JSON.stringify({id:'2',name:'No activity',effective_status:'PAUSED',creative:{image_url:'javascript:alert(1)'}})},{code:400,body:'{}'}]));
  });
  const {rows}=await meta.assets('secret','act_1','last_7d','ad');
  assert.equal(rows.length,3);assert.equal(rows[0].leads,2);
  assert.equal(rows[0].creative.image,'https://scontent.xx.fbcdn.net/a.jpg');
  assert.equal(rows.find(r=>r.id==='2').leads,null);assert.equal(rows.find(r=>r.id==='2').spend,0);
  assert.equal(rows.find(r=>r.id==='3').status,'UNKNOWN');
  assert.equal(rows.find(r=>r.id==='2').creative.image,null);
  assert.ok(urls.every(u=>u.origin==='https://graph.facebook.com'));
});
test('asset and daily queries reject invalid input and never return a truncated success',async()=>{
  let calls=0;
  const meta=createMeta(config,async()=>{calls++;return new Response(JSON.stringify({data:[],paging:{next:'https://evil.test',cursors:{after:'cursor'}}}));});
  await assert.rejects(()=>meta.assets('token','act_1','last_7d','__proto__'),/Nível/);
  await assert.rejects(()=>meta.daily('token','../me','last_7d'),/conta válida/);
  await assert.rejects(()=>meta.daily('token','act_1','today'),/Período/);
  assert.equal(calls,0);
  await assert.rejects(()=>meta.daily('token','act_1','last_7d'),/1.000/);
  assert.equal(calls,10);
});
test('daily query uses day increment and preserves absent lead metrics',async()=>{
  const meta=createMeta(config,async input=>{
    const url=new URL(input);assert.equal(url.searchParams.get('time_increment'),'1');
    return new Response(JSON.stringify({data:[{date_start:'2026-09-01',spend:'15',clicks:'2'}]}));
  });
  const result=await meta.daily('token','act_1','yesterday');
  assert.equal(result.rows[0].leads,null);assert.equal(result.rows[0].spend,15);
});

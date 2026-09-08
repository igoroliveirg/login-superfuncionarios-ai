import test from 'node:test';
import assert from 'node:assert/strict';
import {fetchContentSource} from '../content-source-fetch.mjs';

test('link fetcher pins publicly resolved addresses and revalidates every redirect',async()=>{
  const seen=[];
  const resolveHost=async host=>host==='start.example.test'?['93.184.216.34']:['142.250.72.14'];
  const request=async({url,addresses})=>{seen.push({url,addresses});return url.includes('start.')?{status:302,location:'https://final.example.test/page',headers:{}}:{status:200,url,mime:'text/plain',bytes:Buffer.from('Texto público')};};
  const result=await fetchContentSource({url:'https://start.example.test/',resolveHost,request});
  assert.equal(result.text,'Texto público');
  assert.equal(seen.length,2);
  assert.deepEqual(seen[0].addresses,['93.184.216.34']);
  assert.deepEqual(seen[1].addresses,['142.250.72.14']);
});

test('link fetcher blocks private, mixed DNS, unsafe redirects and oversized responses before extraction',async()=>{
  let calls=0;
  await assert.rejects(()=>fetchContentSource({url:'https://127.0.0.1/',resolveHost:async()=>['127.0.0.1'],request:async()=>{calls++;}}),error=>error.status===422&&error.code==='unsafe_link');
  await assert.rejects(()=>fetchContentSource({url:'https://public.example.test/',resolveHost:async()=>['93.184.216.34','::1'],request:async()=>{calls++;}}),error=>error.status===422&&error.code==='unsafe_link');
  await assert.rejects(()=>fetchContentSource({url:'https://public.example.test/',resolveHost:async()=>['::ffff:7f00:1'],request:async()=>{calls++;}}),error=>error.status===422&&error.code==='unsafe_link');
  await assert.rejects(()=>fetchContentSource({url:'https://public.example.test/',resolveHost:async()=>['93.184.216.34'],request:async()=>({status:302,location:'http://127.0.0.1/'})}),error=>error.status===422&&error.code==='unsafe_link');
  await assert.rejects(()=>fetchContentSource({url:'https://public.example.test/',resolveHost:async()=>['93.184.216.34'],request:async()=>({status:200,mime:'text/plain',bytes:Buffer.alloc(11) }),maxBytes:10}),error=>error.status===413);
  assert.equal(calls,0);
});

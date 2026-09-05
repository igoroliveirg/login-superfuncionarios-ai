import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {comparisonWindows,compareSnapshots} from '../period-comparison.mjs';
import {createStore} from '../store.mjs';
import {createServer,BASE} from '../server.mjs';
import {createMeta} from '../meta.mjs';
test('equal calendar windows exclude today in account timezone across year and DST',()=>{
  const w=comparisonWindows('last_7d','America/Sao_Paulo',new Date('2026-01-01T01:00:00Z'));
  assert.deepEqual(w.current,{since:'2025-12-24',until:'2025-12-30'});assert.deepEqual(w.previous,{since:'2025-12-17',until:'2025-12-23'});
  const dst=comparisonWindows('yesterday','America/New_York',new Date('2026-03-09T12:00:00Z'));
  assert.equal(dst.current.since,'2026-03-08');assert.equal(dst.previous.until,'2026-03-07');
  assert.throws(()=>comparisonWindows('last_7d','not-a-zone'));
});
test('missing and zero baseline never fabricate a percentage; cost respects objective',()=>{
  const result=compareSnapshots({spend:100,leads:5},{spend:50,leads:5},'leads');
  assert.equal(result.find(x=>x.metric==='cost').percent,100);
  assert.equal(compareSnapshots({spend:100},{spend:0},'leads')[0].percent,null);
  assert.equal(compareSnapshots({spend:0},{spend:50},'leads')[0].percent,-100);
  assert.equal(compareSnapshots(null,{spend:50},'leads')[0].current,null);
  assert.equal(compareSnapshots({spend:100,leads:2},{spend:50,leads:2},null)[1].current,null);
});
test('Meta adapter sends explicit inclusive time range and rejects mismatched response dates',async()=>{
  let invalid=false;
  const meta=createMeta({version:'v26.0',secret:'fixture'},async url=>{
    assert.deepEqual(JSON.parse(url.searchParams.get('time_range')),{since:'2026-08-01',until:'2026-08-07'});assert.equal(url.searchParams.has('date_preset'),false);
    return Response.json({data:[{spend:'100',date_start:invalid?'2026-07-01':'2026-08-01',date_stop:'2026-08-07'}]});
  });
  const range={since:'2026-08-01',until:'2026-08-07'};
  assert.equal((await meta.overviewRange('fixture','act_1',range)).spend,100);
  invalid=true;await assert.rejects(()=>meta.overviewRange('fixture','act_1',range),/intervalo diferente/);
});
test('HTTP comparison retains a healthy interval when the other source request fails',async t=>{
  const owner='00000000-0000-4000-8000-000000000001',store=createStore(':memory:',randomBytes(32).toString('hex'));
  store.save(owner,'1','fixture',Date.now()+60000);store.select(owner,'act_1');
  let fail=false,calls=0;
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const server=createServer({config,store,fetcher:async()=>Response.json({id:owner,email_confirmed_at:'2026-01-01'}),meta:{accounts:async()=>[{id:'act_1',currency:'BRL',timezone:'America/Sao_Paulo'}],overviewRange:async(_token,account,range)=>{assert.equal(account,'act_1');calls++;if(fail&&calls%2===0)throw Error('secret upstream detail');return {spend:100,leads:5,start:range.since,end:range.until};}}});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>{server.close();store.close();});
  const url=`http://127.0.0.1:${server.address().port}${BASE}/api/period-comparison`;
  const read=()=>fetch(url,{headers:{Authorization:'Bearer fixture'}});
  assert.equal((await fetch(url)).status,401);
  let data=await(await read()).json();assert.equal(data.current.status,'ready');assert.equal(data.previous.status,'ready');assert.equal(data.metrics[0].percent,0);
  fail=true;data=await(await read()).json();assert.equal(data.current.status,'ready');assert.equal(data.previous.status,'unavailable');assert.equal(data.metrics[0].percent,null);assert.doesNotMatch(JSON.stringify(data),/secret upstream/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {publishedFixture} from './helpers/content-published-fixture.mjs';
import {createContentResults} from '../content-results.mjs';

test('results require a verified receipt and retain unavailable metrics without turning them into zero',async t=>{
  const f=await publishedFixture(t),s=await f.publish('first');assert.equal(s.state,'published');f.advance(864e5);
  const options={filename:join(f.root,'results.sqlite'),key:f.key,content:f.content,publishing:f.publishing,now:f.now},results=createContentResults(options);t.after(()=>results.close());
  const input={brandId:f.brand.id,scheduleId:s.id,windowSeconds:86400,requestId:'collect-first'},snapshot=await results.collect(f.owner,input);
  assert.equal(snapshot.status,'unavailable');assert.deepEqual(snapshot.metrics,{});assert.equal(snapshot.reason,'METRICS_PROVIDER_UNAVAILABLE');assert.deepEqual(await results.collect(f.owner,input),snapshot);
  const reopened=createContentResults(options);t.after(()=>reopened.close());assert.deepEqual(await reopened.read(f.owner,{brandId:f.brand.id,snapshotId:snapshot.id}),snapshot);
  await assert.rejects(results.read('other',{brandId:f.brand.id,snapshotId:snapshot.id}),e=>e.status===404);
  assert.equal((await results.compare(f.owner,{brandId:f.brand.id,snapshotIds:[snapshot.id],metric:'reach'})).status,'insufficient');
});

test('the real social resolver and publication adapter preserve carousel children through the complete worker',async t=>{
  const f=await publishedFixture(t),s=await f.publish('carousel',{carousel:true});assert.equal(s.state,'published');assert.equal(s.attempt.children.length,2);assert.equal(s.receipt.mediaId,'1004');
  assert.deepEqual(f.calls.filter(c=>c.method==='GET'&&c.url.includes('status_code')).map(c=>new URL(c.url).pathname),['/v99.0/1001','/v99.0/1002','/v99.0/1003']);
});

test('comparison excludes mixed paid data, absent values, wrong windows and duplicate publications',async t=>{
  const f=await publishedFixture(t),schedules=[];for(const name of ['one','two','three','mixed','missing'])schedules.push(await f.publish(name));f.advance(864e5);
  let value=10,separation='organic',missing=false;
  const provider={collect:async(scope,{period})=>({period,source:{provider:'instagram_login',apiVersion:'v99.0',evidenceId:'test-only'},paidSeparation:separation,metrics:{reach:{value:missing?null:value,unit:'accounts',denominator:null,...(missing?{reason:'not_returned'}:{})}},observedAt:f.now()})};
  const results=createContentResults({key:f.key,content:f.content,publishing:f.publishing,now:f.now,provider});t.after(()=>results.close());const snapshots=[];
  for(const [index,s] of schedules.entries()){value=(index+1)*10;separation=index===3?'mixed':'organic';missing=index===4;snapshots.push(await results.collect(f.owner,{brandId:f.brand.id,scheduleId:s.id,requestId:`collect-${index}`,windowSeconds:86400}));}
  const comparison=await results.compare(f.owner,{brandId:f.brand.id,snapshotIds:snapshots.map(s=>s.id),metric:'reach'});assert.equal(comparison.status,'available');assert.equal(comparison.sampleSize,3);assert.deepEqual(comparison.observation,{minimum:10,maximum:30,mean:20});assert.equal(comparison.excluded.length,2);assert.equal(snapshots[4].metrics.reach.value,null);
  missing=false;separation='organic';const duplicate=await results.collect(f.owner,{brandId:f.brand.id,scheduleId:schedules[0].id,requestId:'collect-again',windowSeconds:86400});
  assert.equal((await results.compare(f.owner,{brandId:f.brand.id,snapshotIds:[snapshots[0].id,duplicate.id],metric:'reach'})).sampleSize,1);
  const different=await results.collect(f.owner,{brandId:f.brand.id,scheduleId:schedules[1].id,requestId:'collect-window',windowSeconds:3600});assert.equal((await results.compare(f.owner,{brandId:f.brand.id,snapshotIds:[snapshots[0].id,different.id],metric:'reach'})).excluded[0].reason,'incompatible_window_format_or_source');
});

test('collection is idempotent during concurrent reads and rejects fabricated windows or provider payloads',async t=>{
  const f=await publishedFixture(t),s=await f.publish('one');let release,started;const entered=new Promise(r=>started=r);
  const provider={collect:async()=>{started();return new Promise(r=>release=r);}},results=createContentResults({filename:join(f.root,'metrics.sqlite'),key:f.key,content:f.content,publishing:f.publishing,now:f.now,provider});t.after(()=>results.close());
  const input={brandId:f.brand.id,scheduleId:s.id,requestId:'collect-pending',windowSeconds:3600};await assert.rejects(results.collect(f.owner,input),e=>e.code==='METRICS_WINDOW_PENDING');f.advance(3600_000);
  const first=results.collect(f.owner,input);await entered;const second=await results.collect(f.owner,input);assert.equal(second.status,'collecting');
  release({period:{start:'fabricated',end:'fabricated'},source:{token:'secret'}});const result=await first;assert.equal(result.id,second.id);assert.equal(result.status,'unavailable');assert.equal(result.reason,'METRICS_EVIDENCE_INVALID');assert.doesNotMatch(JSON.stringify(result),/secret|fabricated/);
  await assert.rejects(results.collect(f.owner,{...input,windowSeconds:1800}),e=>e.status===409);
});

test('observed cumulative values remain visible while exact-window comparison excludes them',async t=>{
  const f=await publishedFixture(t),s=await f.publish('cumulative');f.advance(2*864e5);
  const results=createContentResults({key:f.key,content:f.content,publishing:f.publishing,now:f.now,provider:{collect:async(scope,{period})=>({period,source:{provider:'instagram_login',apiVersion:'v99.0',evidenceId:'test-only'},paidSeparation:'organic',observedAt:f.now(),windowKind:'observed_cumulative',comparisonEligible:false,observationPeriod:{start:period.start,end:new Date(f.now()).toISOString()},windowUnavailableReason:'INSIGHTS_LIFETIME_NOT_HISTORICAL',metrics:{reach:{value:125,unit:'accounts',denominator:null}}})}});t.after(()=>results.close());
  const snapshot=await results.collect(f.owner,{brandId:f.brand.id,scheduleId:s.id,requestId:'collect-cumulative',windowSeconds:86400});assert.equal(snapshot.metrics.reach.value,125);assert.equal(snapshot.comparisonEligible,false);assert.notEqual(snapshot.period.end,snapshot.observationPeriod.end);
  const comparison=await results.compare(f.owner,{brandId:f.brand.id,snapshotIds:[snapshot.id],metric:'reach'});assert.equal(comparison.sampleSize,0);assert.equal(comparison.excluded[0].reason,'observed_cumulative_not_exact_window');
});

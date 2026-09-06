import test from 'node:test';
import assert from 'node:assert/strict';
import {createContentWorker} from '../content-worker.mjs';

test('disabled content worker never schedules or executes a publication',async()=>{
  let effects=0;
  const worker=createContentWorker({publishing:{tick:async()=>effects++},setTimer:()=>{throw Error('must not schedule');}});
  worker.start();await worker.stop();assert.equal(effects,0);
});

test('content worker does not overlap cycles and drains its current cycle on stop',async()=>{
  let cycle,release,runs=0,cleared=0;
  const worker=createContentWorker({enabled:true,publishing:{tick:async()=>{runs++;await new Promise(resolve=>release=resolve);}},setTimer:fn=>{cycle=fn;return 1;},clearTimer:()=>cleared++});
  worker.start();worker.start();cycle();cycle();await Promise.resolve();assert.equal(runs,1);
  let stopped=false;const pending=worker.stop().then(()=>stopped=true);
  await Promise.resolve();assert.equal(stopped,false);release();await pending;
  cycle();assert.equal(runs,1);assert.equal(cleared,1);
});

test('worker reports only a fixed sanitized failure and continues on the next cycle',async()=>{
  let cycle,runs=0;const messages=[];
  const worker=createContentWorker({enabled:true,publishing:{tick:async()=>{runs++;throw Error('secret fixture');}},setTimer:fn=>{cycle=fn;return 1;},clearTimer:()=>{},onError:message=>messages.push(message)});
  worker.start();await cycle();await cycle();await worker.stop();
  assert.equal(runs,2);assert.equal(messages.length,2);assert.equal(messages.some(m=>m.includes('secret')),false);
});

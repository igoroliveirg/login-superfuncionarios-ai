import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

test('old paid validation command is retired even with its previous authorization flag',()=>{
  const result=spawnSync(process.execPath,[fileURLToPath(new URL('./check-live-generation.mjs',import.meta.url)),'--authorized-paid-check'],{
    encoding:'utf8',timeout:3000,env:{PATH:'',OPENAI_API_KEY:'synthetic-do-not-use'}});
  assert.equal(result.status,1);
  assert.equal(result.stdout,'');
  assert.match(result.stderr,/Teste antigo desativado/);
  assert.doesNotMatch(result.stderr,/synthetic-do-not-use/);
});

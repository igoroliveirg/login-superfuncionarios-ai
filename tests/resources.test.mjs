import assert from 'node:assert/strict';
import { access, readFile, stat } from 'node:fs/promises';
import test from 'node:test';

const appSource = await readFile(new URL('../app.js', import.meta.url), 'utf8');
const hermesAsset = new URL('../assets/images/resources/tools/official/hermes.png', import.meta.url);

test('Hermes Agent appears in the tools catalog with its official destination and asset', async () => {
  assert.match(appSource, /signal:'22 ferramentas verificadas'/);
  assert.match(appSource, /name:'Hermes Agent'/);
  assert.match(appSource, /source:'Nous Research'/);
  assert.match(appSource, /href:'https:\/\/hermes-agent\.nousresearch\.com\/docs\/'/);
  assert.match(appSource, /image:'assets\/images\/resources\/tools\/official\/hermes\.png'/);

  await access(hermesAsset);
  assert.ok((await stat(hermesAsset)).size > 20_000);
});

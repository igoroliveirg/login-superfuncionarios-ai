import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const root=new URL('../',import.meta.url);
const read=name=>readFile(new URL(name,root),'utf8');

test('search and free-form AI fields disable inappropriate browser autofill',async()=>{
  const app=await read('app.js');
  const superAI=await read('super-ai.js');
  assert.match(app,/search\.autocomplete='off'/);
  assert.match(app,/resourceSearch\.autocomplete='off'/);
  assert.match(app,/designSearch\.autocomplete='off'/);
  assert.match(app,/input\.autocomplete='off';input\.focus\(\)/);
  assert.match(superAI,/querySelector\('#super-ai-answer'\)\?\.setAttribute\('autocomplete','off'\)/);
});

test('shared dialogs and dynamic status regions expose accessible names and updates',async()=>{
  const app=await read('app.js');
  assert.match(app,/dialog\.setAttribute\('aria-labelledby',heading\.id\)/);
  assert.match(app,/id="search-results" role="status" aria-live="polite"/);
  assert.match(app,/id="note-status" role="status" aria-live="polite"/);
});

test('lesson tabs use roving focus, labelled panels and arrow navigation',async()=>{
  const app=await read('app.js');
  assert.match(app,/role="tab" aria-selected="\$\{activeTab===key\}" aria-controls="lesson-panel" tabindex=/);
  assert.match(app,/role="tabpanel" aria-labelledby="lesson-tab-\$\{activeTab\}"/);
  assert.match(app,/\['ArrowLeft','ArrowRight'\]/);
  assert.match(app,/requestAnimationFrame\(\(\)=>document\.querySelector\(`/);
});

test('daylight theme keeps critical copy legible and mobile targets comfortable',async()=>{
  const css=await read('styles.css');
  assert.match(css,/html\[data-theme="light"\] \.next-transmission strong\{color:#183242\}/);
  assert.match(css,/html\[data-theme="light"\] \.bussola-cases \.cases-hero>div:first-child>p:last-child\{color:#405b6c\}/);
  assert.match(css,/html\[data-theme="light"\] \.passport-heading>div:first-child>p:last-child/);
  assert.match(css,/html\[data-theme="light"\] \.profile-identity>p:not\(\.eyebrow\)/);
  assert.match(css,/\.theme-toggle-compact,\.case-filters button\{min-height:44px\}/);
  assert.match(css,/@media\(max-width:760px\)\{\.observatory-index\{min-height:44px/);
});

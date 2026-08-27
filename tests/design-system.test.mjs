import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const designSystem = readFileSync(new URL('../design-system.html', import.meta.url), 'utf8');

test('Design System mirrors the platform navigation language at a compact scale', () => {
  assert.match(designSystem, /--sidebar:244px/);
  assert.match(designSystem, /\.brand-logo\{[^}]*width:104px/);
  assert.match(designSystem, /\.nav-glyph\{[^}]*border-radius:50%/);
  assert.match(designSystem, /assets\/icons\/home\.svg/);
  assert.match(designSystem, /assets\/icons\/systems\.svg/);
  assert.match(designSystem, /class="sidebar-meta"/);
});

test('Design System documents typography with phrases, scale, data and weights', () => {
  assert.match(designSystem, /class="font-phrase display">Conhecimento que muda a forma de operar/);
  assert.match(designSystem, /class="font-phrase interface">Continue sua jornada de aprendizagem/);
  assert.match(designSystem, /class="font-phrase body">A inteligência artificial/);
  assert.match(designSystem, /class="font-phrase data">08%/);
  assert.match(designSystem, /class="type-scale"/);
  for (const weight of ['400', '500', '600', '700']) {
    assert.match(designSystem, new RegExp(`font-weight:${weight}`));
  }
});

test('section headings stay contextual while the editorial specimen remains expressive', () => {
  assert.match(designSystem, /\.section-head h2\{[^}]*clamp\(2\.25rem,3\.8vw,4\.05rem\)/);
  assert.match(designSystem, /\.hero h1\{[^}]*clamp\(3\.6rem,6vw,6\.35rem\)/);
  assert.match(designSystem, /\.font-phrase\.display\{[^}]*clamp\(2\.65rem,4\.8vw,5\.1rem\)/);
});

test('Design System is a standalone HTML with every visual asset embedded', () => {
  assert.doesNotMatch(designSystem, /src="assets\//);
  assert.doesNotMatch(designSystem, /url\(['"]?assets\//);
  assert.match(designSystem, /src="data:image\/png;base64,/);
  assert.match(designSystem, /--glyph:url\('data:image\/svg\+xml;base64,/);
  assert.match(designSystem, /Este documento funciona sem arquivos externos/);
});

test('image direction documents reproducible prompts and reduced-size validation', () => {
  assert.match(designSystem, /id="direcao-imagem"/);
  assert.match(designSystem, /href="#direcao-imagem"/);
  assert.match(designSystem, /Nova visão[\s\S]*?Consistência[\s\S]*?Cosmovisão de IA/);
  assert.equal((designSystem.match(/data-copy-prompt/g) || []).length >= 3, true);
  assert.match(designSystem, /Matriz de diferenciação/);
  assert.match(designSystem, />64 px</);
  assert.match(designSystem, /document\.querySelectorAll\('img\[data-asset-ref\]'\)/);
});

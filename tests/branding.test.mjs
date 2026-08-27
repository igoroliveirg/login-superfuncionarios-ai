import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const designSystem = readFileSync(new URL('../design-system.html', import.meta.url), 'utf8');

test('SuperFuncionários uses the white logo in dark mode and navy logo in light mode', () => {
  assert.equal(existsSync(new URL('../assets/brand/logo-superfuncionarios-dark.png', import.meta.url)), true);
  assert.equal(existsSync(new URL('../assets/brand/logo-superfuncionarios-light.png', import.meta.url)), true);
  assert.match(index, /brand-full-dark[^>]+logo-superfuncionarios-dark\.png/);
  assert.match(index, /brand-full-light[^>]+logo-superfuncionarios-light\.png/);
  assert.match(styles, /\.sidebar-head \.brand-full\{display:block;width:75%;[^}]*margin-inline:auto/);
  assert.match(styles, /data-theme="light"[^}]+mobile-brand-dark/);
  assert.match(styles, /html\.sidebar-collapsed \.sidebar-head \.brand\{display:flex;width:100%;align-items:center;justify-content:center;margin:0\}/);
});

test('the same adaptive logo pair is documented in the Design System', () => {
  assert.match(designSystem, /brand-logo-dark[^>]+logo-superfuncionarios-dark\.png/);
  assert.match(designSystem, /brand-logo-light[^>]+logo-superfuncionarios-light\.png/);
  assert.match(designSystem, /data-theme="light"[^}]+brand-logo-dark/);
});

test('the case library search stays legible and refined in light mode', () => {
  assert.match(styles, /html\[data-theme="light"\] \.bussola-cases \.search-box\{border:1px solid rgba\(48,77,94,\.16\);border-radius:16px;background:linear-gradient/);
  assert.match(styles, /html\[data-theme="light"\] \.bussola-cases \.search-box input\{color:#183242;font-weight:600;caret-color:#9a6200\}/);
  assert.match(styles, /html\[data-theme="light"\] \.bussola-cases \.search-box input::placeholder\{color:#5f7584;opacity:1;font-weight:500\}/);
  assert.match(styles, /html\[data-theme="light"\] \.bussola-cases \.search-box:focus-within\{border-color:rgba\(154,98,0,\.48\)/);
});

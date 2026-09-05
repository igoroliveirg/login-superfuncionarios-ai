// Run against test/preview.mjs only; no authenticated production session or paid calls.
import test from 'node:test';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4198';
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))throw Error('Use an isolated localhost preview.');

test('CRM HTML proxy failure is readable and retry restores source status and numbers',async t=>{
  const browser=await chromium.launch({headless:true});t.after(()=>browser.close());
  const page=await browser.newPage();
  let fail=true;
  await page.route('**/api/commercial?*',async route=>{
    if(fail)return route.fulfill({status:200,contentType:'text/html',body:'<!DOCTYPE html><h1>private upstream details</h1>'});
    return route.continue();
  });
  await page.goto(origin+'/integracoes/meta/');
  await page.locator('.sidebar').getByRole('button',{name:'Resultados',exact:true}).click();
  const panel=page.locator('#commercial-content');
  await panel.getByRole('button',{name:'Consultar CRM novamente'}).waitFor();
  assert.match(await panel.innerText(),/CRM.*resposta inválida/i);
  assert.doesNotMatch(await panel.innerText(),/Unexpected token|DOCTYPE|private upstream/);
  fail=false;
  await panel.getByRole('button',{name:'Consultar CRM novamente'}).click();
  await panel.getByText('CRM atualizado',{exact:false}).waitFor();
  assert.match(await panel.innerText(),/10\.000,00/);
});

test('guided setup reviews suggestions and persists the chosen reference without changing campaigns',async t=>{
  const browser=await chromium.launch({headless:true});t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.goto(origin+'/integracoes/meta/');
  await page.getByRole('button',{name:'Configuração guiada',exact:true}).click();
  const dialog=page.getByRole('dialog',{name:'Configuração guiada'});
  await dialog.getByLabel('Objetivo do resumo').selectOption('purchases');
  await dialog.getByRole('button',{name:'Continuar',exact:true}).click();
  await dialog.getByLabel('Custo de referência').fill('75');
  await dialog.getByRole('button',{name:'Continuar',exact:true}).click();
  assert.match(await dialog.innerText(),/Compras Meta/);
  assert.match(await dialog.innerText(),/75/);
  await dialog.getByRole('button',{name:'Salvar configuração'}).click();
  await dialog.waitFor({state:'hidden'});
  await page.getByRole('button',{name:'Configuração guiada',exact:true}).click();
  assert.equal(await dialog.getByLabel('Objetivo do resumo').inputValue(),'purchases');
  await dialog.getByRole('button',{name:'Continuar',exact:true}).click();
  assert.equal(await dialog.getByLabel('Custo de referência').inputValue(),'75');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
});

test('a Meta summary failure does not hide healthy CRM results',async t=>{
  const browser=await chromium.launch({headless:true});t.after(()=>browser.close());
  const page=await browser.newPage();page.setDefaultTimeout(5000);
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/api/today?*',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'A Meta não respondeu. Tente novamente.'})}));
  await page.goto(origin+'/integracoes/meta/');
  await page.getByText('A Meta não respondeu.',{exact:false}).waitFor();
  await page.locator('.sidebar').getByRole('button',{name:'Resultados',exact:true}).click();
  await page.locator('#commercial-content').getByText('CRM atualizado',{exact:false}).waitFor();
  assert.match(await page.locator('#commercial-content').innerText(),/10\.000,00/);
  assert.deepEqual(errors,[]);
});

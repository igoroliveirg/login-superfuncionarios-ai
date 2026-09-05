import test from 'node:test';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4197';
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))throw Error('Local fixture required');
test('recurring audit uses explicit billing consent, runs through BYOK synthetic transport, and exposes its result',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());const page=await browser.newPage();const dialogs=[],errors=[];page.on('dialog',d=>{dialogs.push(d.message());d.accept();});page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/integracoes/meta/');await page.locator('nav [data-view=rules]').click();await page.getByText(/Serviço recorrente disponível/).waitFor();
  const name='Auditoria '+Date.now();await page.locator('#rule-value').fill('1');await page.locator('#automation-name').fill(name);await page.locator('#automation-scope').fill('100');await page.locator('#automation-limit').fill('2');await page.locator('#automation-action').selectOption('audit');await page.locator('#automation-ai-limit').fill('1');
  await page.getByRole('button',{name:'Salvar suspensa',exact:true}).click();const card=page.locator('#automation-list article').filter({has:page.getByRole('heading',{name,exact:true})});await card.getByRole('button',{name:'Revisar e ativar',exact:true}).click();
  assert.match(dialogs[0],/Autorizo a cobrança recorrente na minha OpenAI/);assert.equal(dialogs[0].includes('Sem IA paga'),false);
  await page.waitForTimeout(5500);await page.getByRole('button',{name:'Atualizar histórico',exact:true}).click();await card.getByText(/1 de 1 chamadas reservadas/).waitFor();await card.locator('summary').first().click();await card.getByText(/Auditoria salva com sua OpenAI/).waitFor();
  await card.getByRole('button',{name:'Suspender agora',exact:true}).click();await card.getByText(/^Suspensa · versão/).waitFor();await card.screenshot({path:'/tmp/ads-recurring-audit.png'});
  await page.locator('nav [data-view=overview]').click();await page.getByText('Hipóteses priorizadas pela IA para revisão. Os valores de evidência vêm exclusivamente da consulta autorizada.',{exact:true}).waitFor();assert.deepEqual(errors,[]);
});

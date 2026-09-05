import test from 'node:test';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4196';
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))throw Error('Local fixture required');
test('user simulates exact scope, saves suspended, opts in and immediately suspends a recurring monitor',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto(origin+'/integracoes/meta/');await page.locator('nav [data-view=rules]').click();await page.getByText(/Serviço recorrente disponível/).waitFor();
  const name='Monitor '+Date.now();await page.locator('#rule-value').fill('1');await page.locator('#automation-name').fill(name);await page.locator('#automation-search').fill('gestores');await page.locator('[data-automation-campaign="100"]').check();assert.equal(await page.locator('#automation-scope').inputValue(),'100');await page.locator('#automation-limit').fill('20');
  await page.getByRole('button',{name:'Simular escopo',exact:true}).click();await page.getByText('1 campanhas atingiram a condição. Simulação concluída; nenhuma rotina ativada.',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Salvar suspensa',exact:true}).click();
  const card=page.locator('#automation-list article').filter({has:page.getByRole('heading',{name,exact:true})});await card.getByText(/^Suspensa · versão/).waitFor();
  await card.getByRole('button',{name:'Revisar e ativar',exact:true}).click();await card.getByText(/^Ativa · versão/).waitFor();await card.getByRole('button',{name:'Suspender agora',exact:true}).click();await card.getByText(/^Suspensa · versão/).waitFor();
  await page.reload();await card.getByText(/^Suspensa · versão/).waitFor();assert.deepEqual(errors,[]);
  await page.locator('#rules-panel').screenshot({path:'/tmp/ads-automations.png'});
});
test('running scheduler persists one completed occurrence and stops at the authorized limit',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());const page=await browser.newPage();page.on('dialog',d=>d.accept());
  await page.goto(origin+'/integracoes/meta/');await page.locator('nav [data-view=rules]').click();await page.getByText(/Serviço recorrente disponível/).waitFor();
  const name='Uma verificação '+Date.now();await page.locator('#rule-value').fill('1');await page.locator('#automation-name').fill(name);await page.locator('#automation-scope').fill('100');await page.locator('#automation-limit').fill('1');await page.getByRole('button',{name:'Salvar suspensa',exact:true}).click();
  const card=page.locator('#automation-list article').filter({has:page.getByRole('heading',{name,exact:true})});await card.getByRole('button',{name:'Revisar e ativar',exact:true}).click();
  // Wait for the actual five-second fixture scheduler, not a mocked response.
  await page.waitForTimeout(5500);await page.getByRole('button',{name:'Atualizar histórico',exact:true}).click();await card.getByText(/^Limite atingido · versão/).waitFor();
  await card.locator('summary').first().click();await card.getByText(/Monitoramento concluído/).waitFor();assert.equal(await card.getByRole('button',{name:'Revisar e ativar',exact:true}).count(),0);
  await card.screenshot({path:'/tmp/ads-automation-completed.png'});
});
test('budget routine reviews caps, runs once with synthetic Meta, then edits to a suspended new version',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());const page=await browser.newPage();const errors=[],dialogs=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>{dialogs.push(d.message());d.accept();});
  await page.goto(origin+'/integracoes/meta/');await page.locator('nav [data-view=rules]').click();await page.getByText(/Serviço recorrente disponível/).waitFor();
  const name='Orçamento '+Date.now();await page.locator('#rule-value').fill('1');await page.locator('#automation-name').fill(name);await page.locator('#automation-scope').fill('100');await page.locator('#automation-limit').fill('1');await page.locator('#automation-action').selectOption('budget');
  await page.locator('#automation-percent').fill('10');await page.locator('#automation-daily-cap').fill('100');await page.locator('#automation-change-cap').fill('20');await page.locator('#automation-total-cap').fill('30');await page.getByRole('button',{name:'Salvar suspensa',exact:true}).click();
  const card=page.locator('#automation-list article').filter({has:page.getByRole('heading',{name,exact:true})});await card.getByRole('button',{name:'Revisar e ativar',exact:true}).click();assert.match(dialogs[0],/teto diário por campanha/);assert.match(dialogs[0],/10%/);
  await page.waitForTimeout(5500);await page.getByRole('button',{name:'Atualizar histórico',exact:true}).click();await card.getByText(/Verificado na Meta/).waitFor();await card.getByText(/^Limite atingido · versão/).waitFor();
  await card.getByRole('button',{name:'Editar e suspender',exact:true}).click();await page.locator('#automation-limit').fill('2');await page.locator('#automation-percent').fill('-10');await page.getByRole('button',{name:'Salvar suspensa',exact:true}).click();await card.getByText(/^Suspensa · versão/).waitFor();await card.getByText(/Ajustar orçamento em -10%/).first().waitFor();await card.getByText('Versões anteriores: 1',{exact:true}).waitFor();
  assert.deepEqual(errors,[]);await card.screenshot({path:'/tmp/ads-budget-automation.png'});
});

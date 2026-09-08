import test from 'node:test';import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');const origin=process.env.PREVIEW_URL;
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))throw Error('Local fixture required');
test('studio reviews context and chosen concept before generation and keeps it after reload',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(5000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/integracoes/meta/#studio');await page.locator('input[value="custom"]').waitFor();assert.match(await page.locator('#generation-context').innerText(),/versão/);
  await page.locator('input[name="creative-concept"][value="custom"]').check();await page.locator('#concept-name').fill('Atendimento contextual');await page.locator('#concept-approach').fill('Mostrar uma aplicação real');await page.locator('#concept-opening').fill('Começar pela pergunta do cliente');await page.locator('#concept-visual').fill('Gravação autorizada do produto');
  await page.locator('#creative-concepts').screenshot({path:'/tmp/ads-creative-concepts.png'});
  await page.locator('#generation-prompt').fill('Demonstrar atendimento');await page.locator('#generation-goal').selectOption('leads');await page.locator('#generation-consent').check();await page.locator('#generate-text').click();await page.locator('.concept-snapshot').waitFor();assert.match(await page.locator('.concept-snapshot').innerText(),/Gravação autorizada/);
  await page.reload();await page.locator('#proposals-history').evaluate(el=>el.open=true);await page.locator('[data-proposal]').first().click();assert.match(await page.locator('.concept-snapshot').innerText(),/Atendimento contextual/);assert.deepEqual(errors,[]);
});

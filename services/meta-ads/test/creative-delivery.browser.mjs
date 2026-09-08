import test from 'node:test';import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');const origin=process.env.PREVIEW_URL;
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))throw Error('Local fixture required');
test('ad details show video denominators and placements, absent video remains absent',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());const page=await browser.newPage({viewport:{width:1280,height:1000}});page.setDefaultTimeout(5000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/integracoes/meta/#creatives');await page.locator('[data-detail="100"]').first().click();
  await page.locator('#creative-delivery [data-reload-delivery]').waitFor();assert.match(await page.locator('#creative-delivery').innerText(),/80% das iniciadas/);assert.match(await page.locator('#creative-delivery').innerText(),/instagram · reels/);
  assert.match(await page.locator('#creative-audience').innerText(),/São Paulo/);assert.match(await page.locator('#creative-audience').innerText(),/Compradores — demonstração/);await page.locator('#creative-audience summary').click();assert.match(await page.locator('.targeting-config').innerText(),/flexible_spec/);await page.locator('#creative-audience').screenshot({path:'/tmp/ads-creative-audience.png'});await page.locator('#creative-audience summary').click();
  await page.locator('#creative-delivery').screenshot({path:'/tmp/ads-creative-delivery.png'});
  await page.keyboard.press('Escape');await page.locator('[data-detail="101"]').first().click();await page.locator('[data-reload-delivery]').waitFor();assert.match(await page.locator('#creative-delivery').innerText(),/não disponibilizou métricas de vídeo/);assert.match(await page.locator('#creative-audience').innerText(),/não disponibilizou a configuração de público/);assert.deepEqual(errors,[]);
});

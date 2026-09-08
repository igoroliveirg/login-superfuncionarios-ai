import test from 'node:test';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4196';
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))throw Error('Local fixture required');
test('period comparison and objective-aware daily chart work without AI consent',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());const page=await browser.newPage();page.setDefaultTimeout(5000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(origin+'/integracoes/meta/');
  await page.getByRole('button',{name:'Comparar períodos',exact:true}).click();await page.locator('#period-comparison-content table').waitFor();
  assert.match(await page.locator('#period-comparison-content').innerText(),/15%/);
  await page.locator('nav [data-view=campaigns]').click();await page.locator('#trend svg').first().waitFor();
  await page.locator('#trend-metric').selectOption('result');await page.getByRole('heading',{name:'Leads Meta por dia',exact:true}).waitFor();
  await page.locator('#trend-metric').selectOption('cost');await page.getByRole('heading',{name:'Custo por resultado por dia',exact:true}).waitFor();
  await page.locator('#trend-panel summary').click();assert.match(await page.locator('#daily-table').innerText(),/Custo \/ resultado/);
  await page.getByRole('button',{name:'Comparar períodos',exact:true}).click();await page.locator('#period-comparison-content table').waitFor();
  await page.evaluate(()=>scrollTo(0,0));assert.deepEqual(errors,[]);await page.screenshot({path:'/tmp/ads-period-comparison.png',fullPage:true});
});
test('comparison error is recoverable and no old table remains after period change',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());const page=await browser.newPage();page.setDefaultTimeout(5000);let fail=true;
  await page.route('**/api/period-comparison?*',route=>fail?route.fulfill({status:502,contentType:'application/json',body:JSON.stringify({error:'Fonte indisponível'})}):route.continue());
  await page.goto(origin+'/integracoes/meta/');await page.getByRole('button',{name:'Comparar períodos',exact:true}).click();
  await page.locator('#period-comparison-content').getByText(/Fonte indisponível/).waitFor();fail=false;
  await page.getByRole('button',{name:'Comparar períodos',exact:true}).click();await page.locator('#period-comparison-content table').waitFor();
  await page.locator('#period').selectOption('yesterday');assert.equal(await page.locator('#period-comparison-content table').count(),0);
});

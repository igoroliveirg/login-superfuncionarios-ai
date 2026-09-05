import test from 'node:test';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PREVIEW_URL;
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin||''))throw Error('Local fixture required');

test('comparison and grouped creatives distinguish CPM from unit result cost',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  await page.route('**/api/creative-analysis?**',async route=>{
    const response=await route.fetch(),data=await response.json();
    const measurement={goal:'impressions',label:'Impressões',result:10000,cost:10,costUnit:1000};
    data.rows[0].measurement=measurement;
    data.groups[0].measurement=measurement;
    await route.fulfill({response,json:data});
  });
  await page.goto(origin+'/integracoes/meta/');
  await page.locator('#decision-stats strong').first().waitFor();
  await page.locator('nav [data-view="creatives"]').click();
  await page.locator('[data-compare]').nth(0).check();
  await page.locator('[data-compare]').nth(1).check();
  await page.getByRole('button',{name:/Comparação 2/}).click();
  await page.getByText('Custo por mil impressões',{exact:true}).waitFor();
  assert.equal(await page.locator('.comparison-grid dt').filter({hasText:/^Custo por resultado$/}).count(),1);
  await page.screenshot({path:'/tmp/ads-creative-cpm-comparison.png',fullPage:true});
  await page.getByRole('button',{name:'Agrupar mesma peça',exact:true}).click();
  assert.match(await page.locator('#creative-groups').innerText(),/por mil impressões/);
  assert.match(await page.locator('#creative-groups').innerText(),/por resultado/);
  await page.screenshot({path:'/tmp/ads-creative-cpm-groups.png',fullPage:true});
});

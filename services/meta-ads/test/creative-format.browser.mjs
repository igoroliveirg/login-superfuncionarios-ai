import test from 'node:test';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PREVIEW_URL;
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin||''))throw Error('Local fixture required');
test('format filter combines with search, preserves comparison and clears an empty result',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());const page=await browser.newPage();
  await page.route('**/api/creative-analysis?**',async route=>{
    const response=await route.fetch(),data=await response.json();
    data.rows.forEach((row,i)=>{row.creative={...row.creative,type:i===0?'VIDEO':i===1?'PHOTO':'UNKNOWN'};});
    await route.fulfill({response,json:data});
  });
  await page.goto(origin+'/integracoes/meta/');await page.locator('#decision-stats strong').first().waitFor();
  await page.locator('nav [data-view="creatives"]').click();await page.locator('#creative-grid article').first().waitFor();
  const total=await page.locator('#creative-grid article').count();assert.ok(total>2);
  await page.locator('#creative-format').selectOption('VIDEO');assert.equal(await page.locator('#creative-grid article').count(),1);
  const selected=await page.locator('#creative-grid [data-compare]').getAttribute('data-compare');await page.locator('#creative-grid [data-compare]').check();
  await page.locator('#creative-format').selectOption('PHOTO');assert.equal(await page.locator('#creative-grid article').count(),1);
  assert.notEqual(await page.locator('#creative-grid [data-compare]').getAttribute('data-compare'),selected);
  assert.equal(await page.locator('#compare-count').textContent(),'1');
  await page.locator('#creative-search').fill('sem-correspondencia-xy');assert.equal(await page.locator('#creative-grid article').count(),0);
  await page.getByRole('button',{name:'Limpar filtros',exact:true}).click();assert.equal(await page.locator('#creative-grid article').count(),total);
  await page.locator('#creative-format').selectOption('UNKNOWN');assert.equal(await page.locator('#creative-grid article').count(),total-2);
  await page.screenshot({path:'/tmp/ads-creative-format.png',fullPage:true});
});

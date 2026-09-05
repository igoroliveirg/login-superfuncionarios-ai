import test from 'node:test';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PREVIEW_URL;
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin||''))throw Error('Local fixture required');
test('Results renders activity costs from the authorized report and explains their denominator',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  const response=page.waitForResponse(r=>r.url().includes('/commercial?')&&r.status()===200,{timeout:10000});
  await page.goto(origin+'/integracoes/meta/');
  await page.locator('#decision-stats strong').first().waitFor();
  await page.locator('nav [data-view="results"]').click();
  const report=await (await response).json();
  await page.locator('.commercial-table th').filter({hasText:'Custo / reunião realizada'}).waitFor();
  const rows=page.locator('.commercial-table tbody tr');
  assert.equal(await rows.count(),report.analysis.rows.length);
  const money=value=>value==null?'—':new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(value);
  for(let i=0;i<report.analysis.rows.length;i++){
    const cells=await rows.nth(i).locator('td').allTextContents();
    assert.equal(cells.at(-2),money(report.analysis.rows[i].meetingCost));
    assert.equal(cells.at(-1),money(report.analysis.rows[i].customerCost));
  }
  assert.match(await page.locator('#commercial-content').textContent(),/não é CAC de novos clientes/);
  const revenue=page.locator('.revenue-comparison');
  assert.match(await revenue.textContent(),/ROAS informado pela Meta/);
  assert.match(await revenue.textContent(),/Receita geral do CRM autorizado/);
  assert.equal(await revenue.locator('dd').nth(0).textContent(),new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}).format(report.metaRoas)+'×');
  assert.equal(await revenue.locator('dd').nth(1).textContent(),new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}).format(report.generalRoas.value)+'×');
  assert.match(await revenue.textContent(),/não comprova atribuição nem representa investimento de todas as contas/);
  assert.equal(await revenue.locator('dd').nth(2).textContent(),money(report.totals.revenueMinor/100));
  assert.equal(await revenue.locator('dd').nth(3).textContent(),money(report.general.revenueMinor/100));
  await page.screenshot({path:'/tmp/ads-commercial-costs.png',fullPage:true});
});

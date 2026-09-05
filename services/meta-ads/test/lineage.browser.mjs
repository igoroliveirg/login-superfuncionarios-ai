import test from 'node:test';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4194';
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))throw Error('Only synthetic local preview');
test('variation retains origin and hypothesis after synthetic generation and reload',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());const page=await browser.newPage();page.setDefaultTimeout(5000);
  await page.goto(origin+'/integracoes/meta/');await page.locator('nav [data-view=creatives]').click();await page.locator('[data-compare]').nth(0).check();await page.locator('[data-compare]').nth(1).check();
  await page.getByRole('button',{name:/Comparação 2/}).click();await page.getByRole('button',{name:'Preparar variação',exact:true}).first().click();
  assert.equal(await page.locator('#generation-consent').isChecked(),false);await page.locator('#lineage-criterion').fill('Comparar custo após 20 resultados');
  await page.locator('input[name="creative-concept"][value="demonstration"]').check();await page.locator('#generation-consent').check();await page.locator('#generate-text').click();await page.locator('#proposal-editor').getByText(/Variação vinculada ao anúncio/).waitFor();
  assert.match(await page.locator('#proposal-editor').innerText(),/Comparar custo após 20 resultados/);
  await page.reload();await page.locator('#proposals-history summary').click();await page.locator('#proposals-list').getByRole('button',{name:'Conferir proposta',exact:true}).first().click();
  await page.locator('#proposal-editor').getByText(/Variação vinculada ao anúncio/).waitFor();await page.locator('#proposal-editor .notice').first().screenshot({path:'/tmp/ads-lineage.png'});
});

import test from 'node:test';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4196';
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))throw Error('Local fixture required');
test('manual creative classification persists and appears alongside metrics in comparison',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/integracoes/meta/');await page.locator('nav [data-view=creatives]').click();await page.locator('#creative-grid [data-edit-tags="100"]').click();
  await page.locator('#tag-format').fill('Carrossel');await page.locator('#tag-offer').fill('Imersão');await page.locator('#tag-approach').fill('Demonstração');await page.locator('#tag-hook').fill('Veja como funciona');await page.getByRole('button',{name:'Salvar minha classificação',exact:true}).click();await page.getByText('Classificação salva. Suas correções têm prioridade sobre sugestões da IA.',{exact:true}).waitFor();
  await page.locator('#detail').evaluate(d=>d.close());await page.reload();await page.locator('#creative-grid [data-edit-tags="100"]').click();assert.equal(await page.locator('#tag-approach').inputValue(),'Demonstração');await page.locator('#detail').evaluate(d=>d.close());
  await page.locator('[data-compare="100"]').check();await page.locator('[data-compare="101"]').check();await page.locator('[data-creative-mode="compare"]').click();await page.locator('#creative-comparison').getByText('Carrossel',{exact:true}).waitFor();await page.locator('#creative-comparison').getByText('Classificação revisada pelo usuário.',{exact:true}).waitFor();
  await page.locator('#creative-comparison').screenshot({path:'/tmp/ads-creative-tags.png'});assert.deepEqual(errors,[]);
});

import test from 'node:test';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4199';
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))throw Error('Local synthetic preview required');

test('six task screens expose functioning comparison, saved views and commercial results',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/integracoes/meta/');
  await page.locator('#priority-cards article').first().waitFor();
  const nav=page.locator('.sidebar nav');assert.equal(await nav.getByRole('button').count(),6);
  await nav.getByRole('button',{name:'Campanhas',exact:true}).click();
  await page.locator('#rows tr').first().waitFor();
  await page.locator('#search').fill('Remarketing');await page.locator('#saved-view-name').fill('Revisar remarketing');
  await page.getByRole('button',{name:'Salvar filtros',exact:true}).click();
  await page.locator('#saved-view-list').getByRole('button',{name:'Revisar remarketing'}).waitFor();
  await page.reload();await page.locator('#saved-view-list').getByRole('button',{name:'Revisar remarketing'}).click();
  await page.locator('#rows tr').first().waitFor();assert.equal(await page.locator('#search').inputValue(),'Remarketing');assert.equal(await page.locator('#rows tr').count(),1);
  await nav.getByRole('button',{name:'Criativos',exact:true}).click();
  await page.locator('[data-compare]').first().waitFor();
  await page.getByRole('button',{name:'Agrupar mesma peça',exact:true}).click();
  await page.locator('.creative-group').first().waitFor();
  await page.locator('.creative-group summary').first().click();
  await page.locator('.group-ad button').first().click();await page.locator('#detail').waitFor();
  await page.keyboard.press('Escape');await page.getByRole('button',{name:'Galeria',exact:true}).click();
  await page.locator('[data-compare]').nth(0).check();await page.locator('[data-compare]').nth(1).check();
  await page.getByRole('button',{name:/Comparação 2/}).click();assert.equal(await page.locator('.comparison-grid article').count(),2);
  await page.locator('.comparison-grid').getByRole('button',{name:'Preparar variação'}).first().click();
  await page.getByRole('heading',{name:'Estúdio de anúncios',exact:true}).waitFor();assert.match(await page.locator('#generation-prompt').inputValue(),/variação do anúncio/);assert.equal(await page.locator('#generation-consent').isChecked(),false);
  await nav.getByRole('button',{name:'Resultados',exact:true}).click();await page.locator('.funnel-grid article').first().waitFor();assert.equal(await page.locator('.funnel-grid article').count(),4);
  await nav.getByRole('button',{name:'Automações',exact:true}).click();
  await page.getByRole('button',{name:/Revisar concentração de verba/}).click();await page.locator('#rule-value').fill('600');await page.locator('#rule-form button').click();await page.locator('#rule-results').getByRole('heading',{name:'2 campanhas elegíveis'}).waitFor();
  assert.deepEqual(errors,[]);
});

test('dismissal survives reload and can be reopened without modifying Meta',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());const page=await browser.newPage();
  await page.goto(origin+'/integracoes/meta/');
  await page.locator('.recommendation [data-decision]:enabled').first().click();
  await page.locator('#dismiss-reason').fill('Já estamos revisando esta campanha.');await page.getByRole('button',{name:'Confirmar descarte'}).click();
  await page.locator('#detail').waitFor({state:'hidden'});await page.reload();await page.locator('#priority-cards article').first().waitFor();
  await page.getByRole('button',{name:'Descartadas',exact:true}).click();await page.getByRole('button',{name:'Reabrir',exact:true}).waitFor();
  await page.getByRole('button',{name:'Reabrir',exact:true}).click();await page.locator('#today-recommendations .empty').waitFor();
});

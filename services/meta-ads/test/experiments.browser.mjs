import test from 'node:test';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4195';
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))throw Error('Local fixture required');
test('hypothesis is persisted, identical readings are skipped and conclusion survives reload',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());const page=await browser.newPage();page.setDefaultTimeout(5000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const hypothesis='Uma abertura direta pode reduzir o custo '+Date.now();
  const card=page.locator('#experiments-list article').filter({has:page.getByRole('heading',{name:hypothesis,exact:true})});
  await page.goto(origin+'/integracoes/meta/');await page.locator('nav [data-view=creatives]').click();await page.getByRole('button',{name:'Acompanhar teste',exact:true}).first().click();
  await page.locator('#experiment-hypothesis').fill(hypothesis);await page.locator('#experiment-criterion').fill('Comparar custo depois de 20 resultados, sem concluir causalidade');await page.locator('#experiment-sample').fill('20');
  await page.getByRole('button',{name:'Registrar teste',exact:true}).click();await card.waitFor();
  await page.reload();await page.getByRole('button',{name:'Testes e hipóteses',exact:true}).click();await card.getByRole('button',{name:'Registrar observação atual',exact:true}).click();
  await page.getByText('Os dados não mudaram. Nenhuma observação duplicada foi criada.',{exact:true}).waitFor();
  await card.getByRole('button',{name:'Encerrar com conclusão',exact:true}).click();await page.locator('#experiment-conclusion').fill('Amostra insuficiente para decidir');await page.getByRole('button',{name:'Salvar conclusão',exact:true}).click();
  await card.getByText(/Conclusão registrada por você: Amostra insuficiente/).waitFor();await page.reload();await page.getByRole('button',{name:'Testes e hipóteses',exact:true}).click();
  await card.getByText(/Conclusão registrada por você: Amostra insuficiente/).waitFor();assert.deepEqual(errors,[]);
  await card.screenshot({path:'/tmp/ads-experiment.png'});
});
test('published variation binding shows pending baseline without presenting old metrics as new',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());const page=await browser.newPage();
  const e={id:'test-fixture',revision:1,status:'observing',adId:'1',variantId:'1',hypothesis:'Hipótese de vínculo',criterion:'Custo',minResults:10,observations:[],baseline:{original:{id:'1',name:'Original',measurement:{cost:10},start:'2026-08-01',end:'2026-08-07'},variant:{id:'1',name:'Original',measurement:{cost:10}}}};
  const publication={id:'publication-fixture',status:'paused',proposal:{mode:'paused',lineage:{experimentId:e.id},remote:{adId:'2'}}};let bound=false;
  await page.route('**/api/publications*',r=>r.fulfill({json:{publications:[publication]}}));
  await page.route('**/api/experiments*',async r=>{
    if(r.request().method()==='POST'){
      const input=r.request().postDataJSON();assert.equal(input.operation,'bind-publication');assert.equal(input.id,e.id);assert.equal(input.publicationId,publication.id);assert.equal(input.revision,1);
      bound=true;e.revision=2;e.variantId='2';e.binding={publicationId:publication.id,baselinePending:true};e.segments=[{baseline:e.baseline,variantId:'1',observations:[]}];
      return r.fulfill({json:{experiment:e}});
    }
    return r.fulfill({json:{experiments:[e]}});
  });
  await page.goto(origin+'/integracoes/meta/');await page.locator('nav [data-view=creatives]').click();await page.getByRole('button',{name:'Testes e hipóteses',exact:true}).click();
  await page.getByRole('button',{name:'Vincular anúncio publicado 2',exact:true}).click();
  await page.getByText(/Variação vinculada: ID 2/).waitFor();assert.equal(bound,true);
  assert.equal(await page.locator('#experiments-list').getByText(/Última leitura:/).count(),0);
  assert.equal(await page.locator('#experiments-list').getByText(/Baseline registrada/).count(),0);
  await page.locator('#experiments-list').screenshot({path:'/tmp/ads-experiment-binding.png'});
});

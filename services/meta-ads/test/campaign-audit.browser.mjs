import test from 'node:test';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4196';
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))throw Error('Local fixture required');
test('audit UI requires consent, renders evidence and marks reuse; model transport is stubbed in this UI test',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  let saved=null,requests=0;
  await page.route('**/api/campaign-audits*',async route=>{
    if(route.request().method()==='POST'){
      const body=route.request().postDataJSON();assert.equal(body.confirmation,'ANALISAR COM MINHA OPENAI');assert.equal(body.credentialRevision,'fixture-reviewed-key');assert.deepEqual(body.campaignIds,['100']);requests++;
      saved={id:'audit-fixture',status:'ready',created:Date.now(),model:'gpt-4.1-mini',snapshot:{source:'Meta Ads',period:'last_7d',contextRevision:1},result:{summary:'Compare a amostra antes de decidir.',findings:[{name:'Campanha sintética',metric:'cost',observed:20,goal:'leads',start:'2026-08-01',end:'2026-08-07',observation:'Custo observado na amostra.',nextStep:'Conferir a referência.',limitation:'Não comprova causalidade.'}]}};
      return route.fulfill({json:{audit:saved,reused:requests>1}});
    }
    return route.fulfill({json:{enabled:true,ai:{connected:true,revision:'fixture-reviewed-key',textModel:'gpt-4.1-mini',textLimit:5,usage:{counts:{text:saved?1:0}}},audits:saved?[saved]:[]}});
  });
  await page.goto(origin+'/integracoes/meta/');await page.locator('#audit-scope input[value="100"]').waitFor();assert.equal(await page.locator('#audit-consent').isChecked(),false);
  await page.locator('#audit-scope input[value="100"]').check();await page.getByRole('button',{name:'Analisar com minha OpenAI',exact:true}).click();assert.equal(requests,0);
  await page.locator('#audit-consent').check();await page.getByRole('button',{name:'Analisar com minha OpenAI',exact:true}).click();await page.getByText('Sugestão: Conferir a referência.',{exact:true}).waitFor();assert.equal(await page.locator('#audit-consent').isChecked(),false);
  await page.locator('#audit-scope input[value="100"]').check();await page.locator('#audit-consent').check();await page.getByRole('button',{name:'Analisar com minha OpenAI',exact:true}).click();await page.getByText('Análise compatível reutilizada, sem nova chamada à OpenAI.',{exact:true}).waitFor();
  await page.locator('#audit-history').screenshot({path:'/tmp/ads-campaign-audit.png'});assert.deepEqual(errors,[]);
});

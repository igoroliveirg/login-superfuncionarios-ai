// Isolated preview: synthetic data, no paid generation or Meta writes.
import test from 'node:test';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4197';
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))throw Error('Local synthetic preview required');
test('six screens fit mobile and desktop in both themes',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());
  for(const width of [1440,390])for(const theme of ['light','dark']){
    const page=await browser.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});
    page.setDefaultTimeout(5000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(value=>localStorage.setItem('immersao-theme',value),theme);
    await page.goto(origin+'/integracoes/meta/');
    for(const [view,ready] of [['overview','#decision-stats strong'],['campaigns','#rows tr'],['creatives','[data-compare]'],['results','.funnel-grid article'],['studio','#generation-form'],['rules','#rule-form']]){
      await page.locator('nav [data-view="'+view+'"]').click();await page.locator(ready).first().waitFor();
      await page.evaluate(()=>document.fonts.ready);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${view} overflows ${width}px ${theme}`);
      assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
      assert.ok(await page.locator('nav button').evaluateAll(buttons=>buttons.every(b=>b.scrollWidth<=b.clientWidth+1)),`navigation labels clipped at ${width}px`);
      if(process.env.CAPTURE_UI==='1')await page.screenshot({path:`/tmp/ads-${view}-${width}-${theme}.png`,fullPage:true,animations:'disabled'});
    }
    assert.deepEqual(errors,[]);await page.close();
  }
});

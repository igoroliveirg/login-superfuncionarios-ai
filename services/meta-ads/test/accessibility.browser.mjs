// Local fixture only. These checks do not claim a complete screen-reader audit.
import test from 'node:test';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PREVIEW_URL;
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin||''))throw Error('Local fixture required');
test('keyboard skip, dialog containment and return focus work without a pointer',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());const page=await browser.newPage({reducedMotion:'reduce'});page.setDefaultTimeout(5000);
  await page.goto(origin+'/integracoes/meta/');await page.locator('#decision-stats strong').first().waitFor();
  await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('class'),'skip');await page.keyboard.press('Enter');assert.equal(await page.locator(':focus').getAttribute('id'),'main');
  await page.locator('#guided-setup').focus();await page.keyboard.press('Enter');assert.ok(await page.locator('#guided-dialog').evaluate(e=>e.open));
  for(let i=0;i<15;i++){await page.keyboard.press('Tab');assert.ok(await page.evaluate(()=>document.activeElement===document.body||!!document.activeElement.closest('#guided-dialog')),'focus reached a background control');}
  await page.keyboard.press('Escape');assert.equal(await page.locator(':focus').getAttribute('id'),'guided-setup');
  await page.locator('nav [data-view="creatives"]').focus();await page.keyboard.press('Enter');await page.locator('#creative-grid [data-detail="100"]').waitFor();await page.locator('#main:not([aria-busy])').waitFor();await page.locator('#creative-grid [data-detail="100"]').focus();await page.keyboard.press('Enter');await page.locator('#creative-audience').waitFor();
  await page.keyboard.press('Escape');assert.equal(await page.locator(':focus').getAttribute('data-detail'),'100');
});
test('six screens reflow at 320 CSS pixels with enlarged text and named controls',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());
  for(const theme of ['light','dark']){
    const page=await browser.newPage({viewport:{width:320,height:800},reducedMotion:'reduce'});page.setDefaultTimeout(5000);
    await page.addInitScript(v=>localStorage.setItem('immersao-theme',v),theme);await page.goto(origin+'/integracoes/meta/');
    // DevTools-style text enlargement, without weakening the application's CSP.
    await page.evaluate(()=>document.documentElement.style.setProperty('font-size','200%','important'));
    for(const [view,ready] of [['overview','#decision-stats strong'],['campaigns','#rows tr'],['creatives','[data-compare]'],['results','.funnel-grid article'],['studio','#generation-form'],['rules','#rule-form']]){
      await page.locator('nav [data-view="'+view+'"]').click();await page.locator(ready).first().waitFor();
      const audit=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,unnamed:[...document.querySelectorAll('button,input:not([type=hidden]),select,textarea')].filter(e=>e.checkVisibility({checkVisibilityCSS:true})&&!e.disabled).filter(e=>!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')&&!e.labels?.length&&!(e.tagName==='BUTTON'&&(e.textContent.trim()||e.querySelector('img[alt]')?.alt))).map(e=>e.id||e.outerHTML.slice(0,100))}));
      assert.equal(audit.overflow,false,`${view} horizontal overflow ${theme}`);assert.deepEqual(audit.unnamed,[],`${view} unnamed controls`);
    }
    await page.screenshot({path:`/tmp/ads-reflow-320-${theme}.png`,fullPage:true});await page.close();
  }
});

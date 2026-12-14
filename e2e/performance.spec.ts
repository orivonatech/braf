import {test,expect} from '@playwright/test';
test('public route startup performance baseline',async({page},info)=>{
 await page.addInitScript(()=>localStorage.setItem('braf-visit-opt-out','1'));
 await page.route('**/rest/v1/**',route=>['GET','HEAD','OPTIONS'].includes(route.request().method())?route.continue():route.abort());
 for(const path of ['/','/programs','/resources']){
  await page.goto(path,{waitUntil:'domcontentloaded'});
  await expect(page.locator('main h1').first()).toBeVisible({timeout:10000});
  const metrics=await page.evaluate(()=>{
   const nav=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
   return {ttfb:Math.round(nav.responseStart),domContentLoaded:Math.round(nav.domContentLoadedEventEnd),headingReady:Math.round(performance.now()),fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime??0)};
  });
  console.log('BRAF performance',info.project.name,path,JSON.stringify(metrics));
  expect(metrics.headingReady).toBeLessThan(10000);
 }
});

import {test,expect} from '@playwright/test';
test.beforeEach(async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('braf-visit-opt-out','1'));
 // Ensure browser verification cannot write production data.
 await page.route('**/rest/v1/**',route=>['GET','HEAD','OPTIONS'].includes(route.request().method())?route.continue():route.abort());
});
test('homepage layout and compact footer',async({page},info)=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'How BRAF works'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'STEM projects'})).toBeVisible();
 await expect(page.locator('footer')).toBeVisible();
 const mobile=info.project.name==='mobile';
 await expect(page.getByRole('navigation',{name:'Mobile footer navigation',includeHidden:true}))[mobile?'toBeVisible':'toBeHidden']();
 await expect(page.getByRole('navigation',{name:'Footer programs',includeHidden:true}))[mobile?'toBeHidden':'toBeVisible']();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
});
test('program navigation excludes STEM and legacy URL redirects to projects',async({page})=>{
 await page.goto('/programs');
 await expect(page.getByRole('heading',{name:'Programs',exact:true,level:1})).toBeVisible();
 await expect(page.getByRole('heading',{name:'All programs',exact:true})).toBeVisible();
 await expect(page.locator('a[href*="category=STEM"]')).toHaveCount(0);
 await page.goto('/programs?category=STEM');
 await expect(page).toHaveURL(/\/#stem-projects$/);
 await expect(page.getByRole('heading',{name:'STEM projects'})).toBeVisible();
});
test('private dashboards require sign in',async({page})=>{
 for(const route of ['/dashboard','/admin']){
  await page.goto(route);
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading',{name:'Welcome Back'})).toBeVisible();
 }
});
test('STEM gallery shows summary and allows selecting images',async({page})=>{
 await page.goto('/#stem-projects');
 await expect(page.getByRole('heading',{name:'AquaSmart',exact:true})).toBeVisible({timeout:20000});
 const next=page.getByRole('button',{name:'Next project image'});
 await expect(next).toBeEnabled();
 await next.click();
 await expect(page.getByText(/Image 2 of /)).toBeVisible();
 await expect(page.getByRole('button',{name:'Show project image 2'})).toHaveAttribute('aria-pressed','true');
});

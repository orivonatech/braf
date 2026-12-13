import {test,expect} from '@playwright/test';
test.beforeEach(async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('braf-visit-opt-out','1'));
 // Ensure browser verification cannot write production data.
 await page.route('**/rest/v1/**',route=>['GET','HEAD','OPTIONS'].includes(route.request().method())?route.continue():route.abort());
});
test('homepage layout and grouped full mobile footer',async({page},info)=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'How BRAF works'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'STEM projects'})).toBeVisible();
 await expect(page.locator('footer')).toBeVisible();
 const mobile=info.project.name==='mobile';
 await expect(page.getByRole('navigation',{name:'Mobile footer navigation',includeHidden:true}))[mobile?'toBeVisible':'toBeHidden']();
 await expect(page.getByRole('navigation',{name:'Footer programs',includeHidden:true}))[mobile?'toBeHidden':'toBeVisible']();
 const footer=page.locator('footer#footer');
 await expect(footer.getByRole('navigation',{name:'Social media'})).toBeVisible();
 await expect(footer.getByRole('heading',{name:'Contact',exact:true})).toBeVisible();
 await expect(footer.getByRole('link',{name:'Privacy Policy'})).toBeVisible();
 await expect(footer.getByRole('link',{name:'Terms of Service'})).toBeVisible();
 await expect(footer.locator('a[href^="mailto:"]')).toBeVisible();
 await expect(footer.locator('a[href^="tel:"]')).toBeVisible();
 if(mobile){
  const groups=footer.getByRole('navigation',{name:'Mobile footer navigation'});
  const quick=groups.locator('details').filter({has:page.locator('summary',{hasText:'Quick Links'})});
  const programs=groups.locator('details').filter({has:page.locator('summary',{hasText:'Programs'})});
  await expect(quick).not.toHaveAttribute('open','');
  await expect(programs).not.toHaveAttribute('open','');
  await quick.locator('summary').click();
  await expect(quick.getByRole('link',{name:'STEM projects',exact:true})).toBeVisible();
  await quick.locator('summary').click();
  await expect(quick.getByRole('link',{name:'STEM projects',exact:true,includeHidden:true})).toBeHidden();
  await programs.locator('summary').click();
  await expect(programs.getByRole('link',{name:'All programs',exact:true})).toBeVisible();
  await programs.locator('summary').click();
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
});
test('program navigation excludes STEM and legacy URL redirects to projects',async({page})=>{
 await page.goto('/programs');
 await expect(page.getByRole('heading',{name:'Academic Programs',exact:true,level:1})).toBeVisible();
 await expect(page.getByRole('heading',{name:'All academic programs',exact:true})).toBeVisible();
 await expect(page.locator('a[href*="category=STEM"]')).toHaveCount(0);
 await page.goto('/programs?category=STEM');
 await expect(page).toHaveURL(/\/#stem-projects$/);
 await expect(page.getByRole('heading',{name:'STEM projects'})).toBeVisible();
});
test('private dashboards require sign in',async({page})=>{
 for(const route of ['/dashboard','/admin']){
  await page.goto(route);
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading',{name:'Welcome back'})).toBeVisible();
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

test('program search pages and free learning resources have distinct canonical URLs',async({page})=>{
 await page.goto('/programs?category=Digital+Skills');
 await expect(page).toHaveURL(/\/programs\/digital-skills$/);
 await expect(page.getByRole('heading',{name:'Digital Skills',level:1})).toBeVisible();
 await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://braf.vercel.app/programs/digital-skills');
 await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
 await page.getByRole('link',{name:'Explore free learning resources',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Free learning resources',level:1})).toBeVisible();
 await page.getByRole('link',{name:/Create a simple monthly budget in Excel/}).click();
 await expect(page.getByRole('heading',{name:'Create a simple monthly budget in Excel',level:1})).toBeVisible();
 await expect(page.getByText(/The result should be 60000/)).toBeVisible();
 await expect(page.getByRole('navigation',{name:'Share this page'}).getByRole('link',{name:'WhatsApp'})).toBeVisible();
 await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://braf.vercel.app/resources/excel-budget');
});

test('talent pages are public showcases without enrollment or coursework',async({page})=>{for(const [slug,title] of [['arts','Arts'],['sports','Sports'],['martial-arts','Martial Arts']]){await page.goto('/programs/'+slug);await expect(page).toHaveURL(new RegExp('/talents/'+slug+'$'));await expect(page.getByRole('heading',{name:title,level:1,exact:true})).toBeVisible();await expect(page.getByText('No enrollment is required.',{exact:false})).toBeVisible();await expect(page.getByRole('button',{name:/enroll|start assessment/i})).toHaveCount(0);await expect(page.getByRole('link',{name:/enroll now|start assessment/i})).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);}});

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
  await expect(programs.getByRole('link',{name:'All programs',exact:true})).toHaveCount(0);
  await expect(programs.locator('a[href="/programs/digital-skills"]')).toBeVisible();
  await programs.locator('summary').click();
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
});
test('program navigation excludes STEM and legacy URL redirects to projects',async({page})=>{
 await page.goto('/programs');
 await expect(page.getByRole('heading',{name:'Academic Programs',exact:true,level:1})).toBeVisible();
 const directory=page.getByTestId('academic-program-grid');
 await expect(directory).toBeVisible();
 await expect(directory.getByRole('link')).toHaveCount(8);
 await expect(directory.locator('[data-program-icon][aria-hidden="true"]')).toHaveCount(8);
 await expect(directory.locator('svg.lucide-arrow-right')).toHaveCount(8);
 await expect(page.getByRole('navigation',{name:'Program categories',includeHidden:true})).toHaveCount(0);
 await expect(page.locator('#program-category')).toHaveCount(0);
 await expect(directory.getByRole('link',{name:'Free learning resources',exact:true})).toBeVisible();
 await expect(directory.getByTestId('academic-program-entry')).toHaveCount(7);
 await expect(page.locator('main a[href="/enroll/digital-skills"], main a[href="/enroll"]')).toHaveCount(1);
 await expect(directory.getByText('Explore program',{exact:true})).toHaveCount(7);
 await expect(directory.getByText('Explore resources',{exact:true})).toHaveCount(1);
 expect(await page.getByTestId('academic-page-shell').evaluate(el=>el.getBoundingClientRect().width)).toBeLessThanOrEqual(1201);
 for(const entry of await directory.locator('article').all()){const icon=await entry.locator('[data-program-icon]').boundingBox(),heading=await entry.getByRole('heading').boundingBox();expect(icon!.width).toBeCloseTo(50,0);expect(heading!.y).toBeGreaterThan(icon!.y+icon!.height-1);expect(Math.abs((heading!.x+heading!.width/2)-(icon!.x+icon!.width/2))).toBeLessThan(2);expect(await entry.locator('[data-program-icon]').evaluate(el=>getComputedStyle(el).borderRadius)).toBe('9999px');expect(await entry.evaluate(el=>getComputedStyle(el).borderTopWidth)).toBe('0px');}
 expect(await directory.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(await page.evaluate(()=>window.innerWidth>=1024?4:window.innerWidth>=640?2:1));
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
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
 expect(await page.getByTestId('projects-page-shell').evaluate(el=>el.getBoundingClientRect().width)).toBeLessThanOrEqual(1201);
 const next=page.getByRole('button',{name:'Next project image'});
 await expect(next).toBeEnabled();
 await next.click();
 await expect(page.getByText(/Image 2 of /)).toBeVisible();
 await expect(page.getByRole('button',{name:'Show project image 2'})).toHaveAttribute('aria-pressed','true');
 const article=page.getByTestId('stem-project-article').filter({has:page.getByRole('heading',{name:'AquaSmart',exact:true})});
 const gallery=article.getByTestId('stem-project-gallery'),copy=article.getByTestId('stem-project-copy');
 const image=gallery.getByRole('img',{name:'AquaSmart — image 2'});
 await expect(image).toBeVisible();
 expect(await image.evaluate(el=>el.getBoundingClientRect().height)).toBeLessThanOrEqual(261);
 expect(await image.evaluate(el=>getComputedStyle(el).objectFit)).toBe('contain');
 expect(await article.evaluate(el=>getComputedStyle(el).borderTopWidth)).toBe('0px');
 for(const thumb of await gallery.getByRole('button',{name:/Show project image/}).all()){
  const bounds=await thumb.boundingBox();
  expect(bounds!.width).toBeLessThanOrEqual(76);
  expect(bounds!.height).toBeGreaterThanOrEqual(44);
  expect(bounds!.height).toBeLessThanOrEqual(56);
 }
 const a=await copy.boundingBox(),b=await gallery.boundingBox();
 if(await page.evaluate(()=>window.innerWidth>=1024)){expect(b!.x).toBeGreaterThan(a!.x+a!.width-1);expect(Math.abs(a!.y-b!.y)).toBeLessThan(2);}
 else expect(b!.y).toBeGreaterThanOrEqual(a!.y+a!.height);
 await expect(gallery.getByRole('link',{name:/View full-size image/})).toHaveAttribute('target','_blank');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);

});

test('program search pages and free learning resources have distinct canonical URLs',async({page})=>{
 await page.goto('/programs?category=Digital+Skills');
 await expect(page).toHaveURL(/\/programs\/digital-skills$/);
 await expect(page.getByRole('heading',{name:'Digital Skills',level:1})).toBeVisible();
 await expect(page.getByRole('navigation',{name:'Program categories',includeHidden:true})).toHaveCount(1);
 await expect(page.locator('#program-category')).toHaveCount(1);
 await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://braf.vercel.app/programs/digital-skills');
 await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
 await page.getByRole('link',{name:'Explore free learning resources',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Free learning resources',level:1})).toBeVisible();
 await page.getByRole('link',{name:/Create a simple monthly budget in Excel/}).click();
 await expect(page.getByRole('heading',{name:'Create a simple monthly budget in Excel',level:1})).toBeVisible();
 await expect(page.getByText(/The result should be 60000/)).toBeVisible();
 await page.getByLabel('Transport amount (RWF)').fill('12000');
 await expect(page.getByTestId('budget-total')).toHaveText('62,000');
 await expect(page.getByTestId('budget-remaining')).toHaveText('18,000');
 await page.getByRole('button',{name:'Reset exercise'}).click();
 await expect(page.getByTestId('budget-total')).toHaveText('60,000');
 await expect(page.getByRole('link',{name:'Download CSV'})).toHaveAttribute('href','/practice/braf-monthly-budget.csv');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 const share=page.getByRole('navigation',{name:'Share this page'});
 await expect(share.getByRole('link',{name:'WhatsApp',includeHidden:true})).toBeHidden();
 await share.locator('summary').click();
 await expect(share.getByRole('link',{name:'WhatsApp'})).toBeVisible();
 await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://braf.vercel.app/resources/excel-budget');
});

test('all talents are on one public page, with legacy links and no enrollment',async({page})=>{
 await page.goto('/talents');
 await expect(page.getByRole('heading',{name:'Talents',level:1,exact:true})).toBeVisible();
 await expect(page.locator('main [data-program-icon][aria-hidden="true"]')).toHaveCount(6);
 expect(await page.getByTestId('talent-page-shell').evaluate(el=>el.getBoundingClientRect().width)).toBeLessThanOrEqual(1201);
 for(const title of ['Arts','Sports','Martial Arts'])await expect(page.getByRole('heading',{name:title,level:2,exact:true})).toBeVisible();
 for(const title of ['Volleyball','Basketball','Kung Fu','Karate'])await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible();
 await expect(page.getByText('No enrollment is required.',{exact:false})).toBeVisible();
 await page.getByRole('navigation',{name:'On this page'}).getByRole('link',{name:'Sports',exact:true}).click();
 await expect(page).toHaveURL(/\/talents#sports$/);
 for(const slug of ['arts','sports','martial-arts'])for(const prefix of ['/programs/','/talents/']){
  await page.goto(prefix+slug);
  await expect(page).toHaveURL(new RegExp('/talents#'+slug+'$'));
  await expect(page.locator('#'+slug)).toBeVisible();
  await expect(page.getByRole('heading',{name:'Talents',level:1,exact:true})).toBeVisible();
 }
 await expect(page.getByRole('button',{name:/enroll|start assessment/i})).toHaveCount(0);
 await expect(page.getByRole('link',{name:/enroll now|start assessment/i})).toHaveCount(0);
 await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://braf.vercel.app/talents');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
});

test('Word and research resources have interactive exercises and practice files',async({page,request})=>{
 await page.goto('/resources/word-professional-letter');
 await page.getByLabel('Letter subject').fill('Training schedule');
 await expect(page.getByRole('article',{name:'Letter preview'})).toContainText('Subject: Training schedule');
 await expect(page.getByRole('link',{name:'Download RTF'})).toHaveAttribute('href','/practice/braf-professional-letter.rtf');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.goto('/resources/safe-internet-research');
 await page.getByRole('radio',{name:/Source A/}).check();
 await expect(page.getByRole('status')).toContainText('better supported');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 for(const [file,marker] of [['braf-monthly-budget.csv','=SUM(B2:B5)'],['braf-professional-letter.rtf','rtf1'],['braf-source-comparison.csv','Publication date']]){const response=await request.get('/practice/'+file);expect(response.ok()).toBe(true);expect(await response.text()).toContain(marker);}
});

test('free lessons share a compact responsive side-by-side reading and practice layout',async({page})=>{
 for(const slug of ['excel-budget','word-professional-letter','safe-internet-research']){
  await page.goto('/resources/'+slug);
  const layout=page.getByTestId('resource-lesson-layout'),guide=page.getByTestId('resource-guide'),practice=page.getByTestId('resource-practice');
  await expect(guide).toBeVisible();await expect(practice).toBeVisible();
  const desktop=await page.evaluate(()=>window.innerWidth>=1024);
  expect(await layout.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(desktop?2:1);
  const a=await guide.boundingBox(),b=await practice.boundingBox();
  if(desktop){expect(Math.abs(a!.y-b!.y)).toBeLessThan(2);expect(b!.x).toBeGreaterThan(a!.x+a!.width-1);}
  else{expect(b!.y).toBeGreaterThanOrEqual(a!.y+a!.height);}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
  await expect(practice.getByRole('button',{name:'Reset exercise'})).toBeVisible();
  const tools=page.getByTestId('resource-tools'),nav=page.getByTestId('resource-navigation');
  await expect(tools.getByRole('link',{name:/Download (CSV|RTF)/})).toBeVisible();
  await expect(nav.getByRole('link',{name:'Explore Digital Skills training',exact:true})).toHaveCount(0);
  await expect(nav.locator('a[href="/resources"]')).toHaveCount(0);
  await expect(page.getByRole('navigation',{name:'Resource breadcrumb'}).locator('a[href="/resources"]')).toHaveCount(1);
  const toolsBox=await tools.boundingBox();
  if(desktop){expect(Math.abs(toolsBox!.x-a!.x)).toBeLessThan(2);expect(toolsBox!.y-a!.y-a!.height).toBeLessThanOrEqual(16);expect(Math.abs(toolsBox!.width-a!.width)).toBeLessThan(2);}
  else{expect(toolsBox!.y).toBeGreaterThanOrEqual(b!.y+b!.height);}
 }
});

test('STEM projects use one accessible laboratory directory entry',async({page})=>{
 await page.goto('/#stem-projects');
 const entry=page.getByTestId('virtual-laboratories-entry');
 await expect(entry).toBeVisible();
 await expect(entry).toHaveAttribute('href','/labs');
 await expect(page.locator('#stem-projects a[href="/labs"]')).toHaveCount(1);
 await expect(page.locator('#stem-projects a[href="/labs/bcd-decoder"]')).toHaveCount(0);
 await expect(entry.locator('a,button')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
});

test('homepage process timeline is card-free and responsive',async({page})=>{
 await page.goto('/#solution');
 const journey=page.getByTestId('learning-journey');
 await expect(journey.getByRole('listitem')).toHaveCount(5);
 const items=journey.getByRole('listitem');
 const first=await items.nth(0).boundingBox(),second=await items.nth(1).boundingBox();
 if(await page.evaluate(()=>window.innerWidth>=1024)){expect(second!.x).toBeGreaterThan(first!.x);expect(Math.abs(second!.y-first!.y)).toBeLessThan(2);}
 else{expect(second!.y).toBeGreaterThan(first!.y);}
 for(const item of await items.all()){
  expect(await item.evaluate(el=>getComputedStyle(el).borderTopWidth)).toBe('0px');
  expect(await item.locator('p').evaluate(el=>getComputedStyle(el).textAlign)).not.toBe('justify');
 }
 await expect(page.locator('#solution').getByRole('link',{name:'Explore available Digital Skills training',exact:true})).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
});

test('redundant promotional links are removed without losing main destinations',async({page})=>{
 await page.goto('/');
 await expect(page.locator('#programs').getByRole('link',{name:'View all programs',exact:true})).toHaveCount(0);
 await expect(page.locator('#talents').getByRole('link',{name:'View all talents',exact:true})).toHaveCount(0);
 await expect(page.locator('#community').getByRole('link',{name:'Partner with BRAF',exact:true})).toHaveCount(0);
 await expect(page.locator('#partnerships a[href^="mailto:"]')).toHaveCount(1);
 await expect(page.locator('#programs a[href="/enroll/digital-skills"], #programs a[href="/enroll"]')).toHaveCount(1);
 await expect(page.locator('footer').getByRole('link',{name:'All programs',exact:true,includeHidden:true})).toHaveCount(0);
 await page.goto('/programs/photography');
 await expect(page.locator('main').getByRole('link',{name:'Explore free learning resources',exact:true})).toHaveCount(0);
 await page.goto('/programs/digital-skills');
 await expect(page.locator('main').getByRole('link',{name:'Explore free learning resources',exact:true})).toBeVisible();
 await page.goto('/resources');
 await expect(page.locator('main').getByRole('link',{name:'Explore Digital Skills training',exact:true})).toHaveCount(0);
});

test('keyboard skip navigation, mobile menu dismissal and protected laboratory routes',async({page},info)=>{
 await page.goto('/programs');
 // Wait for the lazy-loaded interactive route before sending a real keyboard event.
 await expect(page.getByTestId('academic-program-grid')).toBeVisible();
 const skip=page.getByRole('link',{name:'Skip to main content'});
 await expect(skip).toBeAttached();
 await page.keyboard.press('Tab');
 await expect(skip).toBeFocused();
 await page.keyboard.press('Enter');
 await expect(page.locator('main#main-content')).toBeFocused();
 if(info.project.name==='mobile'){
  const menu=page.getByRole('button',{name:'Open navigation'});
  await menu.click();
  await expect(page.getByRole('button',{name:'Close navigation'})).toHaveAttribute('aria-expanded','true');
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded','false');
  await expect(menu).toBeFocused();
 }
 for(const route of ['/labs','/labs/bcd-decoder','/labs/logic-gates/assessment']){
  await page.goto(route);
  await expect(page).toHaveURL(/\/login$/);
 }
});

test('unknown route provides accessible recovery navigation',async({page})=>{
 await page.goto('/not-a-real-braf-page');
 await expect(page.getByRole('heading',{name:"We couldn't find that page."})).toBeVisible();
 await page.getByRole('link',{name:'Academic programs',exact:true}).click();
 await expect(page).toHaveURL(/\/programs$/);
 await expect(page.getByTestId('academic-program-grid')).toBeVisible();
});

test('brand hierarchy and compact navigation remain responsive',async({page})=>{
 await page.goto('/programs');
 await expect(page.getByTestId('academic-program-grid')).toBeVisible();
 const nav=page.getByRole('navigation',{name:'Main navigation'});
 await expect(nav).toBeVisible();
 const width=await page.evaluate(()=>window.innerWidth);
 if(width>=1024)await expect(nav.getByRole('button',{name:'Academic',exact:true})).toHaveAttribute('aria-current','page');
 await expect(page.locator('.braf-enrollment-band')).toBeVisible();
 await expect(page.locator('.braf-enrollment-band a[href="/enroll/digital-skills"], .braf-enrollment-band a[href="/enroll"]')).toHaveCount(1);
 await page.setViewportSize({width:320,height:700});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.goto('/login');
 await expect(page.locator('.auth-brand img')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
});

test('editorial slideshow stays clean and responsive without visible carousel chrome',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.clock.install();
 await page.goto('/');
 const hero=page.locator('#home');
 const stage=hero.getByTestId('hero-editorial-stage'),copy=hero.getByTestId('hero-editorial-copy'),photo=hero.getByTestId('hero-editorial-photo');
 await expect(stage).toBeVisible();
 await expect(hero.getByRole('button',{name:'Play slideshow'})).toHaveCount(0);
 await expect(hero.getByRole('button',{name:'Pause slideshow'})).toHaveCount(0);
 await expect(hero.locator('.editorial-controls,.editorial-number,.editorial-progress,.editorial-track')).toHaveCount(0);
 await expect(hero.getByRole('button',{name:'Next slide'})).toHaveCount(0);
 await expect(hero.getByRole('button',{name:'Previous slide'})).toHaveCount(0);
 const originalHeight=(await stage.boundingBox())!.height;
 const desktop=await page.evaluate(()=>innerWidth>=768);
 const a=(await copy.boundingBox())!,b=(await photo.boundingBox())!;
 if(desktop){expect(b.x).toBeGreaterThanOrEqual(a.x+a.width-1);expect(Math.abs(a.y-b.y)).toBeLessThan(2);}
 else{expect(b.y).toBeGreaterThanOrEqual(a.y+a.height-1);}
 await page.clock.fastForward(12100);
 await expect(hero.getByRole('heading',{name:'Build skills for work and business'})).toBeVisible();
 await page.clock.fastForward(12000);
 await expect(hero.getByRole('heading',{name:'Turn ideas into practical projects'})).toBeVisible();
 await expect(hero.getByRole('link',{name:'Explore Projects'})).toHaveAttribute('href','/#projects');
 const image=hero.locator('[data-hero-image="active"]');
 await expect.poll(()=>image.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true);
 await expect(image).toHaveAttribute('src',/photo-presentation/);
 expect(Math.abs((await stage.boundingBox())!.height-originalHeight)).toBeLessThanOrEqual(1);
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(photo).toHaveAttribute('data-running','false');
 await page.clock.fastForward(13000);
 await expect(hero.getByRole('heading',{name:'Turn ideas into practical projects'})).toBeVisible();
 await page.setViewportSize({width:320,height:700});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
});

test('expanded academic descriptions are shared by both public directories',async({page})=>{
 let original:string[]=[];
 for(const path of ['/','/programs']){
  await page.goto(path);
  const grid=page.getByTestId('academic-program-grid');
  await expect(grid).toBeVisible();
  const summaries=grid.getByTestId('academic-summary');
  await expect(summaries).toHaveCount(8);
  const contents=await summaries.allTextContents();
  for(const summary of contents)expect(summary.trim().split(/\s+/).length).toBeGreaterThanOrEqual(20);
  if(original.length)expect(contents).toEqual(original);else original=contents;
  await expect(grid.getByRole('link')).toHaveCount(8);
  await expect(page.locator('.braf-enrollment-band a[href="/enroll/digital-skills"], .braf-enrollment-band a[href="/enroll"]')).toHaveCount(1);
  expect(await summaries.first().evaluate(el=>getComputedStyle(el).textAlign)).toBe(await page.evaluate(()=>innerWidth>=640?'justify':'left'));
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 }
 await page.setViewportSize({width:320,height:700});
 await expect(page.getByTestId('academic-summary')).toHaveCount(8);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('shared typography uses the new families without changing directory type sizes',async({page})=>{
 await page.goto('/programs');
 const grid=page.getByTestId('academic-program-grid');
 await expect(grid).toBeVisible();
 const heading=grid.getByRole('heading').first();
 const summary=grid.getByTestId('academic-summary').first();
 await expect(heading).toHaveCSS('font-family',/Poppins/);
 await expect(summary).toHaveCSS('font-family',/Inter/);
 await expect(heading).toHaveCSS('font-size','16px');
 await expect(summary).toHaveCSS('font-size','14px');
 const nav=page.getByRole('navigation',{name:'Main navigation'});
 await expect(nav).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.goto('/login');
 await expect(page.getByRole('heading',{name:'Welcome back'})).toHaveCSS('font-family',/Poppins/);
});

test('visitor can open public content immediately without entrance rendering animations',async({page})=>{
 await page.goto('/');
 await expect(page.locator('#home h1')).toBeVisible();
 expect(await page.locator('#home h1').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
 expect(await page.locator('.public-section-reveal').count()).toBe(0);
 await page.goto('/programs');
 await expect(page.getByRole('heading',{name:'Academic Programs',level:1})).toBeVisible();
 expect(await page.locator('main.public-page-entry').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
});

test('academic programs reveal gently without a page loading animation and respect reduced motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/programs');
 const grid=page.getByTestId('academic-program-grid');
 const entries=grid.locator(':scope > article');
 await expect(entries).toHaveCount(8);
 await expect(entries.first()).toHaveCSS('animation-name','braf-academic-reveal');
 await expect(entries.first()).toHaveCSS('animation-duration','1.5s');
 await expect(entries.nth(1)).toHaveCSS('animation-delay','0.2s');
 await expect(entries.last()).toHaveCSS('animation-delay','1.4s');
 await expect(page.locator('main.program-catalog')).toHaveCSS('animation-name','none');
 await expect(grid.getByRole('link').first()).toBeEnabled();
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(entries.first()).toHaveCSS('animation-name','none');
 await page.goto('/programs/website-development');
 await expect(page.locator('.academic-detail-reveal')).toBeVisible();
 await expect(page.locator('.academic-detail-reveal')).toHaveCSS('animation-name','none');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await expect(page.locator('.academic-detail-reveal')).toHaveCSS('animation-name','braf-academic-reveal');
 await expect(page.locator('.academic-detail-reveal')).toHaveCSS('animation-duration','1.5s');
 await page.goto('/');
 await expect(page.locator('#home h1')).toBeVisible();
 await expect(page.locator('.academic-slow-display')).toHaveCount(0);
});

test('refresh never displays a simplified alternate website while scripts download',async({page})=>{
 const entry='**/assets/index-*.js';
 const block=async(route:import('@playwright/test').Route)=>route.abort();
 await page.route(entry,block);
 for(const path of ['/','/programs','/programs/website-development','/resources']){
  const response=await page.goto(path,{waitUntil:'domcontentloaded'});
  expect(response?.status()).toBe(200);
  const html=await response!.text();
  expect(html).not.toContain('data-public-first-paint');
  expect(html).toContain('<div id="root"></div>');
  expect(await page.locator('#root').evaluate(el=>el.childElementCount)).toBe(0);
 }
 await page.unroute(entry,block);
 await page.goto('/programs');
 const grid=page.getByTestId('academic-program-grid');
 await expect(grid.locator(':scope > article')).toHaveCount(8);
 await page.reload();
 await expect(grid.locator(':scope > article')).toHaveCount(8);
 await expect(page.locator('[data-public-first-paint]')).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'Academic Programs',level:1})).toBeVisible();
});

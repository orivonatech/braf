import {test,expect} from '@playwright/test';
import {mockLearningBackend,signIn,moduleId,certificateId,draftModuleId,webCertificateId} from './fixtures/learningBackend';
test('registration without a session routes to sign-in (simulated service)',async({page})=>{
 const state=await mockLearningBackend(page,{profile:'pending',enrollment:null});
 await page.goto('/register?enroll=digital-skills');
 await page.getByLabel('Full Name *',{exact:true}).fill('Fixture Learner');
 await page.getByLabel('Age *',{exact:true}).fill('25');
 await page.getByLabel('Education Level *',{exact:true}).selectOption('University');
 await page.getByLabel('Location *',{exact:true}).fill('Kigali');
 await page.getByLabel('Email *',{exact:true}).fill('learner@example.invalid');
 await page.getByLabel('Password *',{exact:true}).fill('fixture-only-password');
 await page.getByRole('button',{name:'Create Account'}).click();
 await expect(page).toHaveURL(/\/login\?registered=1/);
 await expect(page.getByText('Account created! Sign in with your email and password.')).toBeVisible();
 expect(state.signup).not.toBeNull();
 expect(state.writes).toEqual([]);
});
test('free enrollment activates immediately for pending members and revocation still blocks access',async({page})=>{
 const state=await mockLearningBackend(page,{profile:'pending',enrollment:null,fee:0});
 await signIn(page);
 await expect(page.getByText('Enroll for free and start learning immediately. No administrator approval is required.')).toBeVisible();
 expect(state.privateReads).toEqual([]);
 await page.getByRole('button',{name:'Start learning',exact:true}).click();
 await expect(page.getByText('Free enrollment active')).toBeVisible();
 expect(state.enrollment).toBe('approved');
 expect(state.profile).toBe('pending');
 await page.getByRole('link',{name:'Continue learning'}).click();
 await expect(page.getByRole('heading',{name:'My learning · Digital Skills'})).toBeVisible();
 await page.goto('/learn/'+moduleId);
 await expect(page.getByRole('heading',{name:'Learning objectives',exact:true})).toBeVisible();
 await expect(page.getByText('Identify a cell.',{exact:true})).toBeVisible();
 state.enrollment='revoked';
 await page.reload();
 await expect(page.getByText('Your enrollment is not active. Contact BRAF for a review.')).toBeVisible();
 await expect(page.getByText('Identify a cell.',{exact:true})).toHaveCount(0);
});
test('paid enrollment still requires account and enrollment approval',async({page})=>{
 const state=await mockLearningBackend(page,{profile:'pending',enrollment:null,fee:25000});
 await signIn(page);
 await expect(page.getByText('Your account must be approved for paid enrollment, or is not eligible for free enrollment.')).toBeVisible();
 expect(state.privateReads).toEqual([]);
 state.profile='approved';
 await page.reload();
 await page.getByRole('button',{name:'Enroll now',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Enrollment pending'})).toBeVisible();
 expect(state.enrollment).toBe('pending');
 await expect(page.getByText('Payment verification and enrollment approval are required.')).toBeVisible();
});

test('managed quiz, account progress and assignment draft survive refresh',async({page})=>{
 const state=await mockLearningBackend(page);
 await signIn(page);
 await page.goto('/learn/'+moduleId+'?activity=excel-quiz');
 const quiz=page.getByRole('region',{name:'Module practice quiz'});
 await expect(quiz).toBeVisible();
 await quiz.getByRole('button',{name:'Start practice quiz'}).click();
 await quiz.getByRole('radio',{name:'A. A1',exact:true}).check();
 await page.reload();
 await expect(quiz.getByRole('radio',{name:'A. A1',exact:true})).toBeChecked();
 await quiz.getByRole('button',{name:'Finish and review answers'}).click();
 await expect(quiz.getByText('Practice completion saved.')).toBeVisible();
 expect(state.progress.some(p=>String(p.topic_key).startsWith('workshop-managed-quiz-'))).toBe(true);
 await page.goto('/learn/'+moduleId+'?activity=assignment');
 await page.getByLabel('Assignment response').fill('I used SUM to total the fictional workbook.');
 await page.reload();
 await expect(page.getByLabel('Assignment response')).toHaveValue('I used SUM to total the fictional workbook.');
 await page.getByRole('button',{name:'Submit assignment',exact:true}).click();
 await expect(page.getByText('I used SUM to total the fictional workbook.',{exact:true})).toBeVisible();
 await expect.poll(()=>state.submissions.length).toBe(1);
 await expect(page.getByRole('button',{name:'Submit assignment',exact:true})).toHaveCount(0);
});
test('administrator preview cannot submit; certificate revocation hides printing',async({page})=>{
 const state=await mockLearningBackend(page,{admin:true});
 await signIn(page);
 await page.goto('/learn/'+moduleId+'?activity=assignment');
 await expect(page.getByRole('link',{name:'Manage module'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Submit assignment',exact:true})).toHaveCount(0);
 await page.goto('/learn/'+moduleId+'?activity=excel-quiz');
 const quiz=page.getByRole('region',{name:'Module practice quiz'});
 await quiz.getByRole('button',{name:'Start practice quiz'}).click();
 await quiz.getByRole('radio',{name:'A. A1',exact:true}).check();
 await quiz.getByRole('button',{name:'Finish and review answers'}).click();
 await expect(quiz.getByText('Practice result',{exact:true})).toBeVisible();
 expect(state.writes).toEqual([]);
 await page.goto('/learning/certificates/'+certificateId);
 await expect(page.getByRole('heading',{name:'Certificate of Completion'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Print / Save PDF'})).toBeVisible();
 state.revoked=true;
 await page.reload();
 await expect(page.getByText('This certificate has been revoked.')).toBeVisible();
 await expect(page.getByRole('button',{name:'Print / Save PDF'})).toHaveCount(0);
});

test('BCD laboratory includes original video and responsive interactive circuit',async({page,request})=>{
 await mockLearningBackend(page);
 await signIn(page);
 await page.goto('/labs/bcd-decoder');
 await expect(page.getByRole('heading',{name:'Binary to 7-segment display',level:1})).toBeVisible();
 await expect(page.locator('main a[href="/labs"]')).toHaveCount(1);
 await expect(page.locator('main').getByRole('link',{name:'All laboratories',exact:true})).toBeVisible();
 const video=page.getByTestId('bcd-demonstration-video');
 await expect(video).toBeVisible();
 await expect(video.locator('source')).toHaveAttribute('src','/images/Bibary.mp4');
 expect(await video.evaluate((el:HTMLVideoElement)=>el.controls&&!el.autoplay&&el.playsInline)).toBe(true);
 const response=await request.get('/images/Bibary.mp4');
 expect(response.ok()).toBe(true);
 expect(response.headers()['content-type']).toContain('video/mp4');
 expect((await response.body()).subarray(4,8).toString()).toBe('ftyp');
 const layout=page.getByTestId('bcd-lab-layout');
 expect(await layout.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(await page.evaluate(()=>window.innerWidth>=1024?2:1));
 const circuit=page.getByTestId('bcd-compact-circuit'),explanation=page.getByTestId('bcd-explanation');
 await expect(explanation).toBeVisible();
 if(await page.evaluate(()=>window.innerWidth>=1024)){
  expect(await circuit.evaluate(el=>getComputedStyle(el).position)).toBe('sticky');
  const a=await circuit.boundingBox(),b=await explanation.boundingBox();
  expect(a!.width).toBeLessThanOrEqual(381);
  expect(b!.x).toBeGreaterThan(a!.x+a!.width-1);
  expect(Math.abs(a!.y-b!.y)).toBeLessThan(2);
 }
 await page.getByRole('group',{name:'Try the worked examples'}).getByRole('button',{name:'0110',exact:true}).click();
 await expect(page.getByTestId('bcd-result')).toHaveText('0110 = 6');
 await expect(page.getByTestId('bcd-explanation-result')).toHaveText('0110 = 6');
 await page.getByRole('button',{name:'Display digit 5'}).click();
 await expect(page.getByTestId('bcd-result')).toHaveText('0101 = 5');
 await expect(page.getByTestId('bcd-explanation-result')).toHaveText('0101 = 5');
 await page.getByRole('button',{name:'Try binary 1010'}).click();
 await expect(page.getByTestId('bcd-result')).toHaveText('1010 = blank');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.getByRole('link',{name:'Open practice assessment'}).click();
 await expect(page).toHaveURL(/\/labs\/bcd-decoder\/assessment$/);
});

test('shared learning layout preserves notes, demonstrations and separate assessments',async({page})=>{
 await mockLearningBackend(page);
 await signIn(page);
 await page.goto('/learn/'+moduleId);
 const workspace=page.getByTestId('learning-workspace');
 await expect(workspace).toHaveAttribute('data-subject','excel');
 const topic=page.getByTestId('learning-topic-layout');
 await expect(topic).toBeVisible();
 await expect(topic).toHaveAttribute('data-layout','stacked');
 await expect(topic.getByRole('heading',{name:'Learning objectives',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Working with cells',level:1})).toBeVisible();
 await expect(page.getByText('Identify a cell.',{exact:true})).toBeVisible();
 const noteBox=await topic.locator('section').first().boundingBox(),demoBox=await topic.locator('.learning-demo').boundingBox();
 expect(demoBox!.y).toBeGreaterThanOrEqual(noteBox!.y+noteBox!.height);
 const diagram=topic.locator('[data-diagram-id]');
 await expect(diagram).toHaveCount(1);
 await expect(diagram).toBeVisible();
 expect(await diagram.evaluate(el=>el.getBoundingClientRect().width)).toBeLessThanOrEqual(361);
 await expect(topic.getByRole('button',{name:'Next',exact:true})).toBeVisible();
 if(await page.evaluate(()=>window.innerWidth>=1024)){
  expect(await workspace.locator('aside').evaluate(el=>el.getBoundingClientRect().width)).toBeCloseTo(248,0);
 }
 expect(await page.getByTestId('study-toolbar').evaluate(el=>el.getBoundingClientRect().height)).toBeLessThan(145);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.goto('/learn/'+moduleId+'?activity=assignment');
 await expect(page.getByTestId('learning-assignment-layout')).toBeVisible();
 await expect(page.getByLabel('Assignment response')).toBeVisible();
 await page.goto('/labs/logic-gates');
 await expect(page.getByTestId('virtual-lab-layout')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
});

test('laboratory directory is grouped, card-free and responsive with all experiment links',async({page})=>{
 await mockLearningBackend(page);
 await signIn(page);
 await page.goto('/labs');
 await expect(page.getByRole('heading',{name:'Interactive learning laboratories',level:1})).toBeVisible();
 const directory=page.getByTestId('lab-directory');
 await expect(directory.getByRole('heading',{level:2})).toHaveCount(8);
 await expect(directory.getByRole('link')).toHaveCount(10);
 await expect(directory.getByText('Open experiment',{exact:true})).toHaveCount(0);
 const paths=['bcd-decoder','logic-gates','ohms-law','series-parallel','computer-architecture','networking','robotics','motion','linear-functions','algorithms'];
 for(const path of paths)await expect(directory.locator('a[href="/labs/'+path+'"]')).toHaveCount(1);
 for(const item of await directory.getByTestId('lab-directory-entry').all())expect(await item.evaluate(el=>getComputedStyle(el).borderTopWidth)).toBe('0px');
 expect(await directory.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(await page.evaluate(()=>window.innerWidth>=640?2:1));
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await directory.getByRole('link',{name:'Logic gates and Boolean algebra',exact:true}).click();
 await expect(page).toHaveURL(/\/labs\/logic-gates$/);
 await expect(page.getByTestId('virtual-lab-layout')).toBeVisible();
 await page.getByRole('link',{name:'Open practice assessment'}).click();
 await expect(page).toHaveURL(/\/labs\/logic-gates\/assessment$/);
 await expect(page.getByText('Practice assessment only.',{exact:false})).toBeVisible();
});

test('registration validation identifies invalid fields without sending signup',async({page})=>{
 const state=await mockLearningBackend(page,{profile:'pending',enrollment:null});
 await page.goto('/register');
 await page.getByRole('button',{name:'Create Account'}).click();
 await expect(page.getByRole('alert')).toContainText('Please correct the highlighted fields.');
 const name=page.getByLabel('Full Name *',{exact:true});
 await expect(name).toBeFocused();
 await expect(name).toHaveAttribute('aria-invalid','true');
 await expect(name).toHaveAccessibleDescription('Full name is required');
 expect(state.signup).toBeNull();
});

test('administrator can preview draft web lessons and quizzes without writes',async({page})=>{
 const state=await mockLearningBackend(page,{admin:true});
 await signIn(page);
 await page.goto('/learn/'+draftModuleId+'?preview=draft');
 await expect(page.getByText('Administrator · Draft preview')).toBeVisible();
 await expect(page.getByText('Distinguish the Internet from the Web.',{exact:true})).toBeVisible();
 await expect(page.getByRole('region',{name:'Web request'})).toBeVisible();
 await page.getByRole('region',{name:'Web request'}).getByRole('button',{name:'Next',exact:true}).click();
 await expect(page.getByRole('button',{name:/Server lookup/})).toHaveAttribute('aria-pressed','true');
 await expect(page).toHaveURL(/preview=draft/);
 await page.goto('/learn/'+draftModuleId+'?preview=draft&activity=quiz');
 await page.getByRole('button',{name:'Start practice quiz'}).click();
 await expect(page.getByText('Which component requests a web document?')).toBeVisible();
 await page.goto('/learn/'+draftModuleId+'?preview=draft&activity=assignment');
 await expect(page.getByRole('link',{name:'Manage module'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Submit assignment'})).toHaveCount(0);
 expect(state.writes).toEqual([]);
});
test('ordinary learner cannot read an administrator draft preview',async({page})=>{
 const state=await mockLearningBackend(page);
 await signIn(page);
 await page.goto('/learn/'+draftModuleId+'?preview=draft');
 await expect(page.getByRole('alert')).toHaveText('Draft preview unavailable.');
 expect(state.privateReads).toEqual([]);
});

test('unpublished Website Development course cannot be enrolled in directly',async({page})=>{
 const state=await mockLearningBackend(page,{profile:'pending',enrollment:null});
 await signIn(page);
 await page.goto('/enroll/website-development');
 await expect(page.getByText('This course is being prepared. Online enrollment is not open yet.')).toBeVisible();
 await expect(page.getByRole('button',{name:'Start learning',exact:true})).toHaveCount(0);
 expect(state.writes).toEqual([]);
 await page.goto('/enroll/digital-skills');
 await expect(page.getByRole('button',{name:'Start learning',exact:true})).toBeVisible();
});
test('website development authentication return stays on the selected course',async({page})=>{
 await mockLearningBackend(page);
 await page.goto('/login?enroll=website-development');
 await expect(page.getByRole('link',{name:'Create account'})).toHaveAttribute('href','/register?enroll=website-development');
 await page.getByLabel('Email',{exact:true}).fill('learner@example.invalid');
 await page.getByLabel('Password',{exact:true}).fill('fixture-only-password');
 await page.getByRole('button',{name:'Sign In',exact:true}).click();
 await expect(page).toHaveURL(/\/enroll\/website-development$/);
 await expect(page.getByText('This course is being prepared. Online enrollment is not open yet.')).toBeVisible();
});

test('published free web course supports isolated learner study, quiz, assignment and certificate',async({page})=>{
 const state=await mockLearningBackend(page,{profile:'pending',enrollment:null,webPublished:true});
 await signIn(page);
 await page.goto('/enroll/website-development');
 await page.getByRole('button',{name:'Start learning',exact:true}).click();
 await expect(page.getByText('Free enrollment active')).toBeVisible();
 expect(state.webEnrollment).toBe('approved');
 expect(state.enrollment).toBeNull();
 await page.getByRole('link',{name:'Continue learning'}).click();
 await expect(page.getByRole('heading',{name:'My learning · Website Development'})).toBeVisible();
 await expect(page.getByText('0 of 5 published modules approved.',{exact:false})).toBeVisible();
 await expect(page.getByText('Microsoft Excel',{exact:true})).toHaveCount(0);
 await page.goto('/learn/'+draftModuleId+'?activity=quiz');
 const quiz=page.getByRole('region',{name:'Module practice quiz'});
 await quiz.getByRole('button',{name:'Start practice quiz'}).click();
 await quiz.getByRole('radio',{name:'A. Web browser',exact:true}).check();
 await quiz.getByRole('button',{name:'Finish and review answers'}).click();
 await expect(quiz.getByText('Practice completion saved.')).toBeVisible();
 await page.goto('/learn/'+draftModuleId+'?activity=assignment');
 await page.getByLabel('Assignment response').fill('I tested the fictional PHP course example.');
 await page.getByRole('button',{name:'Submit assignment',exact:true}).click();
 await expect(page.getByText('I tested the fictional PHP course example.',{exact:true})).toBeVisible();
 await expect.poll(()=>state.submissions.length).toBe(1);
 expect(state.submissions[0].module_id).toBe(draftModuleId);
 state.submissions[0].status='approved';state.submissions[0].score=85;
 await page.goto('/dashboard?tab=learning&course=website-development');
 await expect(page.getByText('1 of 5 published modules approved.',{exact:false})).toBeVisible();
 // Simulate the remaining four reviewed assignments; the app must request issuance.
 // Production eligibility is enforced and tested separately by the database.
 for(let i=2;i<=5;i++)state.submissions.push({id:'fixture-approved-web-'+i,user_id:state.submissions[0].user_id,module_id:'97baf600-2026-4000-8000-'+String(i).padStart(12,'0'),status:'approved',score:85,response:'Reviewed fixture work',submitted_at:'2026-01-01T08:00:00.000Z'});
 await page.reload();
 await expect(page.getByText('5 of 5 published modules approved.',{exact:false})).toBeVisible();
 await expect.poll(()=>state.webCertificate).toBe(true);
 expect(state.writes.filter(w=>w==='training_certificates')).toHaveLength(1);
 await page.reload();
 await page.getByRole('link',{name:'View certificate'}).click();
 await expect(page).toHaveURL(new RegExp(webCertificateId+'$'));
 await expect(page.getByRole('heading',{name:'Website Development',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Fixture Learner',exact:true})).toBeVisible();
 expect(state.writes.filter(w=>w==='training_certificates')).toHaveLength(1);
 await page.goto('/learn/'+moduleId);
 await expect(page.getByRole('button',{name:'Start learning',exact:true})).toBeVisible();
 state.webEnrollment='revoked';
 await page.goto('/learn/'+draftModuleId);
 await expect(page.getByText('Your enrollment is not active. Contact BRAF for a review.')).toBeVisible();
});
test('paid Website Development requires approval in the simulated learner journey',async({page})=>{
 const state=await mockLearningBackend(page,{profile:'pending',enrollment:null,webPublished:true,webFee:25000});
 await signIn(page);
 await page.goto('/enroll/website-development');
 await expect(page.getByText('Your account must be approved for paid enrollment, or is not eligible for free enrollment.')).toBeVisible();
 expect(state.writes).toEqual([]);
 state.profile='approved';await page.reload();
 await page.getByRole('button',{name:'Enroll now',exact:true}).click();
 await expect(page.getByText('Payment verification and enrollment approval are required.')).toBeVisible();
 expect(state.webEnrollment).toBe('pending');
 await page.goto('/learn/'+draftModuleId);
 await expect(page.getByText('Payment verification and enrollment approval are required.')).toBeVisible();
 await expect(page.getByText('Distinguish the Internet from the Web.',{exact:true})).toHaveCount(0);
});

test('published courses share one enrollment entry with a course chooser',async({page})=>{
 await mockLearningBackend(page,{webPublished:true});
 await page.goto('/programs');
 const band=page.locator('.braf-enrollment-band');
 await expect(band.getByText('Online enrollment is available for Digital Skills and Website Development.')).toBeVisible();
 await expect(band.getByRole('link')).toHaveCount(1);
 await band.getByRole('link',{name:'Enroll now'}).click();
 await expect(page.getByRole('heading',{name:'Choose your course'})).toBeVisible();
 await expect(page.getByRole('main').getByRole('link',{name:'Digital Skills',exact:true})).toHaveAttribute('href','/enroll/digital-skills');
 await expect(page.getByRole('main').getByRole('link',{name:'Website Development',exact:true})).toHaveAttribute('href','/enroll/website-development');
});

test('one web simulation per lesson, with visible state and changed input',async({page})=>{
 await mockLearningBackend(page,{profile:'pending',webPublished:true,webEnrollment:'approved'});
 await signIn(page);
 await page.goto('/learn/'+draftModuleId+'?topic=1');
 const demo=page.getByTestId('web-course-demo');
 await expect(demo).toHaveCount(1);
 await expect(demo.locator('[data-diagram-id]')).toHaveCount(1);
 expect(await demo.locator('[data-diagram-id]').evaluate(el=>el.getBoundingClientRect().width)).toBeLessThanOrEqual(361);
 await expect(demo.getByText('GET /courses HTTP/1.1',{exact:false})).toBeVisible();
 await demo.getByLabel('Choose a page').selectOption('1');
 await demo.getByRole('button',{name:'Next',exact:true}).click();
 await demo.getByRole('button',{name:'Next',exact:true}).click();
 await expect(demo.getByTestId('simulation-state').getByText('404 Not Found',{exact:true})).toBeVisible();
 await page.goto('/learn/'+draftModuleId+'?topic=2');
 await expect(page.getByTestId('learning-topic-layout')).toBeVisible();
 await expect(page.getByTestId('web-course-demo')).toHaveCount(0);
});

test('guided web tutorial appears once on the existing practical page with an accessible coding project link',async({page})=>{
 await mockLearningBackend(page,{profile:'pending',webPublished:true,webEnrollment:'approved'});
 await signIn(page);
 await page.goto('/learn/'+draftModuleId+'?topic=3');
 const tutorial=page.getByTestId('guided-tutorial');
 await expect(tutorial).toHaveCount(1);
 await expect(tutorial.getByRole('heading',{name:'Understand the concept'})).toBeVisible();
 await expect(tutorial.getByRole('heading',{name:'Expected result'})).toBeVisible();
 await expect(tutorial.getByRole('heading',{name:'Common mistake to avoid'})).toBeVisible();
 await expect(tutorial.locator('ol li')).toHaveCount(4);
 await expect(tutorial.getByRole('link',{name:'Open the complete local coding project'})).toHaveAttribute('href','https://github.com/orivonatech/braf/tree/main/docs/courses/web-projects/01-php');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.goto('/learn/'+draftModuleId+'?topic=2');
 await expect(page.getByTestId('learning-topic-layout')).toBeVisible();
 await expect(tutorial).toHaveCount(0);
});

import type {Page,Route} from '@playwright/test';
export const learnerId='11111111-1111-4111-8111-111111111111';
export const moduleId='22222222-2222-4222-8222-222222222222';
export const draftModuleId='97baf600-2026-4000-8000-000000000001';
export const certificateId='33333333-3333-4333-8333-333333333333';
const stamp='2026-01-01T08:00:00.000Z';
const user={id:learnerId,aud:'authenticated',role:'authenticated',email:'learner@example.invalid',email_confirmed_at:stamp,created_at:stamp,updated_at:stamp,app_metadata:{provider:'email',providers:['email']},user_metadata:{full_name:'Fixture Learner'},identities:[]};
const trainingModule={id:moduleId,category:'Digital Skills',position:3,title:'Microsoft Excel',status:'published',description:'Fixture module',sessions:6,practical_task:'Prepare a fictional workbook and explain your formulas.',resource_url:null,created_at:stamp,updated_at:stamp};
const draftModule={...trainingModule,id:draftModuleId,title:'Web Basics, PHP and MVC',category:'Website Development',status:'draft',sessions:1};
const lesson={id:'44444444-4444-4444-8444-444444444444',module_id:moduleId,position:1,title:'Working with cells',objective:'Identify a cell.',lesson_body:'# Cells\nA cell is the intersection of a row and a column.',practice:'Enter a value in A1.',check_question:'What is A1?',check_answer:'Column A, row 1.',status:'published',updated_at:stamp};
const draftLesson={...lesson,id:'44444444-4444-4444-8444-444444444445',module_id:draftModuleId,title:'Internet, World Wide Web and browsers',objective:'Distinguish the Internet from the Web.',lesson_body:'## Key concepts\nThe Web uses network infrastructure.',status:'draft'};
const question={id:'55555555-5555-4555-8555-555555555555',module_id:moduleId,position:1,topic:'Cells',question:'Which address identifies column A, row 1?',options:['A1','B1','A2','B2'],correct_index:0,explanation:'A1 identifies the first column and row.',status:'published',updated_at:stamp};
const draftQuestion={...question,id:'55555555-5555-4555-8555-555555555556',module_id:draftModuleId,topic:'Web',question:'Which component requests a web document?',options:['Web browser','Database table','HTML tag','Network cable'],status:'draft'};
type Row=Record<string,unknown>;
export type BackendState={profile:'pending'|'approved'|'rejected';fee:number;enrollment:null|'pending'|'approved'|'revoked';admin:boolean;position:Row|null;progress:Row[];submissions:Row[];revoked:boolean;writes:string[];signup:Row|null;privateReads:string[];authError:string|null;emailRequests:string[]};
const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET, HEAD, POST, PATCH, OPTIONS','access-control-expose-headers':'content-range, x-total-count','content-type':'application/json'};
export async function mockLearningBackend(page:Page,overrides:Partial<BackendState>={}){
 const state:BackendState={profile:'approved',fee:0,enrollment:'approved',admin:false,position:null,progress:[],submissions:[],revoked:false,writes:[],signup:null,privateReads:[],authError:null,emailRequests:[],...overrides};
 await page.addInitScript(()=>localStorage.setItem('braf-visit-opt-out','1'));
 // Intercept ALL Supabase API and auth traffic; never forward a fixture request.
 await page.context().route('https://*.supabase.co/**',async(route:Route)=>{
  const req=route.request(),url=new URL(req.url()),method=req.method(),path=url.pathname;
  const json=(data:unknown,status=200,extra:Record<string,string>={})=>route.fulfill({status,headers:{...headers,...extra},body:method==='HEAD'||status===204?undefined:JSON.stringify(data)});
  if(method==='OPTIONS')return json(null,204);
  if(path==='/auth/v1/signup'&&method==='POST'){state.signup=req.postDataJSON();return json({...user,email_confirmed_at:null,identities:[{id:learnerId,user_id:learnerId,provider:'email'}]});}
  if((path==='/auth/v1/resend'||path==='/auth/v1/recover')&&method==='POST'){state.emailRequests.push(path);return json({});}
  if(path==='/auth/v1/token'&&method==='POST'){
   if(state.authError)return json({code:state.authError,msg:'Email not confirmed'},400);
   const payload=Buffer.from(JSON.stringify({sub:learnerId,role:'authenticated',aud:'authenticated',exp:Math.floor(Date.now()/1000)+3600})).toString('base64url');
   const token=Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url')+'.'+payload+'.fixture';
   return json({access_token:token,token_type:'bearer',expires_in:3600,refresh_token:'fixture-refresh-token',user});
  }
  if(path==='/auth/v1/user')return json(user);
  if(path==='/auth/v1/logout')return json(null,204);
  if(!path.startsWith('/rest/v1/'))return json({message:'Fixture route not available'},404);
  const table=path.split('/').pop()!,body=method==='POST'||method==='PATCH'?req.postDataJSON():null;
  const single=(req.headers().accept??'').includes('vnd.pgrst.object+json');
  const rows=(data:Row[])=>json(single?(data[0]??null):data,200,{'content-range':data.length?'0-'+(data.length-1)+'/'+data.length:'*/0'});
  const allowed=state.admin||(state.enrollment==='approved'&&(state.profile==='approved'||(state.profile==='pending'&&state.fee===0)));
  const enrollmentRow=()=>({user_id:learnerId,category:'Digital Skills',status:state.enrollment,fee_rwf:state.fee,payment_instructions:state.fee>0?'Fixture payment instructions':null,payment_verified_at:null});
  if(method==='GET'||method==='HEAD'){
   switch(table){
    case 'user_roles':return rows(state.admin?[{role:'admin'}]:[]);
    case 'profiles':return rows([{user_id:learnerId,full_name:'Fixture Learner',location:'Kigali',talent_category:'Digital Skills',status:state.profile}]);
    case 'training_enrollments':return rows(state.enrollment?[enrollmentRow()]:[]);
    case 'program_settings':return rows([{category:'Digital Skills',name:'Digital Skills',description:'Fixture program',fee_rwf:state.fee,payment_instructions:state.fee>0?'Fixture payment instructions':null}]);
    case 'training_module_catalog':return rows([trainingModule]);
    case 'training_modules':state.privateReads.push(table);if(url.searchParams.get('id')==='eq.'+draftModuleId)return rows(state.admin&&url.searchParams.get('status')==='eq.draft'?[draftModule]:[]);if(url.searchParams.get('category')==='eq.Website Development')return rows([]);return rows(allowed?[trainingModule]:[]);
    case 'training_lessons':state.privateReads.push(table);if(url.searchParams.get('module_id')==='eq.'+draftModuleId)return rows(state.admin?[draftLesson]:[]);return rows(allowed?[lesson]:[]);
    case 'training_practice_questions':state.privateReads.push(table);if(url.searchParams.get('module_id')==='eq.'+draftModuleId)return rows(state.admin?[draftQuestion]:[]);return rows(allowed?[question]:[]);
    case 'training_study_positions':return rows(state.position?[state.position]:[]);
    case 'training_topic_progress':return rows(state.progress);
    case 'training_submissions':return rows(state.submissions);
    case 'training_certificates':return rows([{id:certificateId,user_id:learnerId,category:'Digital Skills',recipient_name:'Fixture Learner',program_name:'Digital Skills',module_count:10,average_score:85,issued_at:stamp,revoked_at:state.revoked?stamp:null}]);
    case 'site_settings':return rows([{hero_title:'BRAF',hero_description:'Fixture',contact_location:'Kigali',contact_email:'info@example.invalid',contact_phone:'+250000000000'}]);
    case 'website_visit_totals':return rows([{total_visits:0,latest_day:'2026-01-01',daily_visits:0}]);
    default:return rows([]);
   }
  }
  if(table==='training_enrollments'&&method==='POST'&&(state.profile==='approved'||(state.profile==='pending'&&state.fee===0))&&!state.enrollment){state.writes.push(table);state.enrollment=state.fee===0?'approved':'pending';return json(null,201);}
  if(!allowed||state.admin)return json({code:'42501',message:'Fixture access denied'},403);
  if(table==='training_study_positions'){
   if(method==='PATCH'&&!state.position)return rows([]);
   if(method==='PATCH'||method==='POST'){state.writes.push(table);state.position={user_id:learnerId,module_id:moduleId,notes:'',...state.position,...body,updated_at:stamp};return rows([state.position]);}
  }
  if(table==='training_topic_progress'&&method==='POST'){state.writes.push(table);if(state.progress.some(p=>p.topic_key===body.topic_key))return json({code:'23505',message:'Already reviewed'},409);state.progress.push({...body,completed_at:stamp});return json(null,201);}
  if(table==='training_submissions'&&method==='POST'){state.writes.push(table);const row={id:'fixture-submission-'+(state.submissions.length+1),user_id:learnerId,status:'submitted',score:null,feedback:null,submitted_at:new Date().toISOString(),...body};state.submissions.unshift(row);return rows([row]);}
  return json({code:'42501',message:'Unexpected fixture write'},403);
 });
 return state;
}
export async function signIn(page:Page){
 await page.goto('/login?enroll=digital-skills');
 await page.getByLabel('Email',{exact:true}).fill('learner@example.invalid');
 await page.getByLabel('Password',{exact:true}).fill('fixture-only-password');
 await page.getByRole('button',{name:'Sign In',exact:true}).click();
 await page.waitForURL('**/enroll/digital-skills');
}

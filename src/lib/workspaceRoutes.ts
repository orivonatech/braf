export const adminGroups=[
 {id:'overview',label:'Overview',sections:[{id:'overview',label:'Overview'}]},
 {id:'website',label:'Website',sections:[{id:'website',label:'Website settings'},{id:'articles',label:'Articles & media'},{id:'projects',label:'Projects'}]},
 {id:'learning',label:'Learning',sections:[{id:'programs',label:'Programs'},{id:'modules',label:'Modules & lessons'},{id:'submissions',label:'Assignment reviews'}]},
 {id:'members',label:'Members',sections:[{id:'users',label:'Accounts'},{id:'enrollments',label:'Enrollments'}]},
 {id:'finance',label:'Finance',sections:[{id:'pricing',label:'Pricing'},{id:'payments',label:'Payment register'}]},
 {id:'certificates',label:'Certificates',sections:[{id:'certificates',label:'Certificate register'}]},
 {id:'assessments',label:'Talent assessment',sections:[{id:'assessments',label:'Assessments'}]},
] as const;
export function adminSection(value:string|null){return adminGroups.flatMap(g=>[...g.sections] as {id:string;label:string}[]).some(s=>s.id===value)?value!:'overview';}
export function adminPath(section:string='overview'){const safe=adminSection(section);return safe==='overview'?'/admin':'/admin?section='+encodeURIComponent(safe);}
export function legacyAdminPath(search:string){const p=new URLSearchParams(search);switch(p.get('tab')){case 'users':return adminPath('users');case 'content':return adminPath('articles');case 'platform':return adminPath(adminSection(p.get('section')??'website'));default:return adminPath();}}

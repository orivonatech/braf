import {siteOrigin,temporarySiteOrigin} from './siteOrigin';
import {categoryFromSlug,resolveProgramCategory} from './programLinks';
export const visitorStorageKey='braf-daily-visit-v1';
export const visitorOptOutKey='braf-visit-opt-out';
export function kigaliDay(date=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Kigali',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
 const val=(type:string)=>parts.find(p=>p.type===type)?.value??'';
 return val('year')+'-'+val('month')+'-'+val('day');
}
export function isPublicVisit(path:string){
 return path==='/'||path==='/programs'||path==='/resources'||/^\/resources\/[a-z-]+\/?$/.test(path)||categoryFromSlug(path.split('/')[2])!=='all'&&path.startsWith('/programs/')||/^\/programs\/(articles|modules)\/[^/]+\/?$/.test(path)||path==='/enroll/digital-skills'||path==='/privacy'||path==='/terms';
}
export function trackingAllowed(storage:Storage,navigator:{doNotTrack?:string|null;globalPrivacyControl?:boolean}){
 return navigator.doNotTrack!=='1'&&navigator.globalPrivacyControl!==true&&storage.getItem(visitorOptOutKey)!=='1';
}
export function dailyToken(storage:Storage,day:string,generate:()=>string){
 const previous=storage.getItem(visitorStorageKey);
 if(previous){try{const data=JSON.parse(previous);if(data.day===day&&typeof data.token==='string'&&/^[0-9a-f-]{36}$/i.test(data.token))return data;}catch{/* replace invalid record */}}
 const next={day,token:generate()};storage.setItem(visitorStorageKey,JSON.stringify(next));return next;
}

export function landingGroup(path:string,search=''){
 if(path==='/')return 'Home';
 if(path==='/programs'){const c=resolveProgramCategory(new URLSearchParams(search).get('category'));return c==='all'?'Programs':c;}
 if(path.startsWith('/programs/articles/'))return 'Articles';
 if(path.startsWith('/programs/modules/'))return 'Training modules';
 if(path.startsWith('/programs/')){const c=categoryFromSlug(path.split('/')[2]);return c==='all'?'Programs':c;}
 if(path.startsWith('/resources'))return 'Resources';
 if(path.startsWith('/enroll/'))return 'Enrollment';
 return 'Legal';
}
export function trafficSource(search:string,referrer:string){
 const known:Record<string,string>={google:'Google',whatsapp:'WhatsApp',facebook:'Facebook',instagram:'Instagram',linkedin:'LinkedIn',youtube:'YouTube',tiktok:'TikTok',bing:'Other search',duckduckgo:'Other search'};
 const utm=(new URLSearchParams(search).get('utm_source')??'').toLowerCase();
 if(Object.prototype.hasOwnProperty.call(known,utm))return known[utm];
 try{const h=new URL(referrer).hostname.toLowerCase();
 const match=(domain:string)=>h===domain||h.endsWith('.'+domain);
 if(match(new URL(siteOrigin).hostname)||match(new URL(temporarySiteOrigin).hostname))return 'Direct / unknown';
 if(match('google.com')||match('google.rw')||match('google.co.uk'))return 'Google';
 if(match('bing.com')||match('duckduckgo.com')||match('search.yahoo.com'))return 'Other search';
 for(const [domain,name] of [['wa.me','WhatsApp'],['whatsapp.com','WhatsApp'],['facebook.com','Facebook'],['fb.com','Facebook'],['instagram.com','Instagram'],['linkedin.com','LinkedIn'],['youtube.com','YouTube'],['youtu.be','YouTube'],['tiktok.com','TikTok']])if(match(domain))return name;
 return 'Other referral';
 }catch{return 'Direct / unknown';}
}

export const visitorStorageKey='braf-daily-visit-v1';
export const visitorOptOutKey='braf-visit-opt-out';
export function kigaliDay(date=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Kigali',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
 const val=(type:string)=>parts.find(p=>p.type===type)?.value??'';
 return val('year')+'-'+val('month')+'-'+val('day');
}
export function isPublicVisit(path:string){
 return path==='/'||path==='/programs'||/^\/programs\/(articles|modules)\/[^/]+\/?$/.test(path)||path==='/enroll/digital-skills'||path==='/privacy'||path==='/terms';
}
export function trackingAllowed(storage:Storage,navigator:{doNotTrack?:string|null;globalPrivacyControl?:boolean}){
 return navigator.doNotTrack!=='1'&&navigator.globalPrivacyControl!==true&&storage.getItem(visitorOptOutKey)!=='1';
}
export function dailyToken(storage:Storage,day:string,generate:()=>string){
 const previous=storage.getItem(visitorStorageKey);
 if(previous){try{const data=JSON.parse(previous);if(data.day===day&&typeof data.token==='string'&&/^[0-9a-f-]{36}$/i.test(data.token))return data;}catch{/* replace invalid record */}}
 const next={day,token:generate()};storage.setItem(visitorStorageKey,JSON.stringify(next));return next;
}

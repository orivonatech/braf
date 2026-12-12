export const temporarySiteOrigin='https://braf.vercel.app';
export function configuredSiteOrigin(value?:string){
 if(!value?.trim())return temporarySiteOrigin;
 const url=new URL(value.trim());
 if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash||url.port)throw new Error('VITE_SITE_ORIGIN must be an HTTPS origin without a path, port or credentials');
 return url.origin;
}
export const siteOrigin=configuredSiteOrigin(import.meta.env?.VITE_SITE_ORIGIN);
export function authRedirect(path:'/dashboard'|'/enroll/digital-skills'|'/reset-password',origin=siteOrigin){return configuredSiteOrigin(origin)+path;}

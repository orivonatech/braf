import {createElement,lazy,type ComponentType} from 'react';
// Once a public bundle has been preloaded, use the resolved component synchronously.
// This avoids replacing the delivered HTML with a Suspense placeholder on first mount.
function preloadable<P extends object>(load:()=>Promise<{default:ComponentType<P>}>){
 let resolved:ComponentType<P>|undefined,pending:Promise<{default:ComponentType<P>}>|undefined;
 const preload=()=>pending??=(load().then(m=>{resolved=m.default;return m;}).catch(error=>{pending=undefined;throw error;}));
 const Lazy=lazy(preload);
 function Page(props:P){return createElement((resolved??Lazy) as ComponentType<P>,props);}
 return {Page,preload};
}
const programs=preloadable(()=>import('@/pages/Programs'));
const talents=preloadable(()=>import('@/pages/Talents'));
const resources=preloadable(()=>import('@/pages/Resources'));
const article=preloadable(()=>import('@/pages/ProgramArticle'));
const modulePage=preloadable(()=>import('@/pages/TrainingModule'));
const legal=preloadable(()=>import('@/pages/LegalInformation'));
export const publicRoutes={programs:programs.preload,talents:talents.preload,resources:resources.preload,article:article.preload,module:modulePage.preload,legal:legal.preload};
export const publicPages={programs:programs.Page,talents:talents.Page,resources:resources.Page,article:article.Page,module:modulePage.Page,legal:legal.Page};
export function publicRouteLoader(path:string){
 if(/^\/programs\/articles\/[^/]+\/?$/.test(path))return publicRoutes.article;
 if(/^\/programs\/modules\/[^/]+\/?$/.test(path))return publicRoutes.module;
 if(/^\/programs(?:\/[^/]+)?\/?$/.test(path))return publicRoutes.programs;
 if(/^\/talents(?:\/[^/]+)?\/?$/.test(path))return publicRoutes.talents;
 if(/^\/resources(?:\/[^/]+)?\/?$/.test(path))return publicRoutes.resources;
 if(/^\/(privacy|terms)\/?$/.test(path))return publicRoutes.legal;
}
export function preloadPublicRoute(path:string){return publicRouteLoader(path)?.();}
export function installPublicLinkPrefetch(){
 const warm=(event:Event)=>{const target=event.target;if(!(target instanceof Element))return;const link=target.closest('a[href]');if(!(link instanceof HTMLAnchorElement)||link.origin!==window.location.origin)return;void preloadPublicRoute(link.pathname)?.catch(()=>{});};
 document.addEventListener('pointerover',warm,{passive:true});document.addEventListener('focusin',warm);document.addEventListener('touchstart',warm,{passive:true});
}

export const publicRoutes={
 programs:()=>import('@/pages/Programs'),
 talents:()=>import('@/pages/Talents'),
 resources:()=>import('@/pages/Resources'),
 article:()=>import('@/pages/ProgramArticle'),
 module:()=>import('@/pages/TrainingModule'),
 legal:()=>import('@/pages/LegalInformation')
};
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

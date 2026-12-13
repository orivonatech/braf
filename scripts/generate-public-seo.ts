import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {homeSeo,directorySeo,talentsSeo,programPages} from '../src/lib/publicSeo';
import {TALENT_CATEGORIES,programLink,programSlugs} from '../src/lib/programLinks';
import {categoryDescriptions} from '../src/lib/programPresentation';
import {configuredSiteOrigin,temporarySiteOrigin} from '../src/lib/siteOrigin';
const siteOrigin=configuredSiteOrigin(process.env.VITE_SITE_ORIGIN);
import {guides} from '../src/lib/freeResources';
const esc=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const original=readFileSync('dist/index.html','utf8').replaceAll(temporarySiteOrigin,siteOrigin);
// Dynamic public articles and private routes need a neutral shell, not the homepage canonical.
writeFileSync('dist/app-shell.html',original);
const link=(path:string,title:string)=>'<li><a href="'+esc(path)+'">'+esc(title)+'</a></li>';
const talents=TALENT_CATEGORIES.map(c=>link(programLink(c),c)).join('');
const programs=programPages.filter(p=>p.path.startsWith('/programs/')).map(p=>link(p.path,p.category)).join('');
const resources=guides.map(g=>link('/resources/'+g.slug,g.title)).join('');
const pages=[
 {...homeSeo,body:'<p>'+esc(homeSeo.description)+'</p><h2>Academic programs</h2><ul>'+programs+'</ul><h2>Talents</h2><ul>'+talents+'</ul><h2>Free learning resources</h2><ul>'+resources+'</ul>'},
 {...talentsSeo,body:'<ul>'+talents+'</ul>'+TALENT_CATEGORIES.map(c=>'<section id="'+esc(programSlugs[c])+'"><h2>'+esc(c)+'</h2><p>'+esc(categoryDescriptions[c].body)+'</p></section>').join('')},
 {...directorySeo,body:'<ul>'+programs+'</ul><p><a href="/resources">Free learning resources</a></p>'},
 ...programPages.map(p=>({...p,body:'<p>'+esc(p.body)+'</p>'+ (p.path.startsWith('/talents/')?'<p><a href="/talents">All talents</a></p>':'<p><a href="/programs">All programs</a> · <a href="/resources">Free resources</a></p>')+ (p.category==='Digital Skills'?'<p>'+esc(p.description)+'</p><a href="/enroll/digital-skills">Enrollment information</a>':'')})),
 {title:'Free Digital Skills Learning Resources | BRAF Ltd',description:'Free practical guides for Excel, Microsoft Word and safe internet research from BRAF Ltd in Rwanda.',path:'/resources',body:'<ul>'+resources+'</ul>'},
 ...guides.map(g=>({title:g.title+' | BRAF Ltd',description:g.description,path:'/resources/'+g.slug,body:g.sections.map(([h,p])=>'<h2>'+esc(h)+'</h2><p>'+esc(p)+'</p>').join('')+'<a href="/programs/digital-skills">Explore Digital Skills training</a>'}))
];
const setMeta=(html:string,key:string,value:string)=>html.replace(new RegExp('<meta[^>]*(?:name|property)="'+key+'"[^>]*>','g'),'<meta data-rh="true" '+(key.startsWith('og:')?'property':'name')+'="'+key+'" content="'+esc(value)+'">');
for(const p of pages){
 let html=original.replace(/<title>[^<]*<\/title>/,'<title>'+esc(p.title)+'</title>');
 for(const key of ['description','og:description','twitter:description'])html=setMeta(html,key,p.description);
 for(const key of ['og:title','twitter:title'])html=setMeta(html,key,p.title);
 html=setMeta(html,'og:url',siteOrigin+p.path);
 html=html.replace('</head>','<link data-rh="true" rel="canonical" href="'+esc(siteOrigin+p.path)+'"></head>');
 const logo=readdirSync('dist/assets').find(f=>f.startsWith('braf-logo.png-')&&f.endsWith('.webp'));
 const hero=readdirSync('dist/assets').find(f=>f.startsWith('hero-bg.jpg-')&&f.endsWith('.webp'));
 const brand='<a href="/" style="display:flex;align-items:center;gap:8px;color:#fff;text-decoration:none;font-weight:700;font-size:20px">'+(logo?'<img alt="" width="40" height="40" src="/assets/'+esc(logo)+'" style="background:white;border-radius:6px;object-fit:contain">':'')+'BRAF Ltd</a>';
 const nav='<header style="background:#102440;color:white"><nav aria-label="Main navigation" style="max-width:1200px;margin:auto;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 16px">'+brand+'<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><a href="/programs" style="color:white">Academic</a><a href="/talents" style="color:white">Talents</a><a href="/resources" style="color:white">Resources</a><a href="/login" style="background:#f5b944;color:#102440;padding:8px 12px;border-radius:5px;font-weight:600">Sign In</a></div></nav></header>';
 const home=p.path==='/';
 const first=home?'<section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));align-items:center;background:#f4f5f7"><div style="padding:clamp(24px,4vw,54px)"><p style="font-size:12px;font-weight:700;color:#92520c;text-transform:uppercase">Youth talent development · Rwanda</p><h1 style="font-size:clamp(28px,4vw,46px);font-weight:700;line-height:1.15;margin:12px 0">Discover and Develop Youth Talent Early</h1><p style="line-height:1.65;margin-bottom:20px">BRAF Ltd identifies, measures, and transforms raw potential into real-world skills and income opportunities.</p><a href="/programs" style="display:inline-block;background:#f5b944;color:#102440;padding:12px 16px;font-weight:650;border-radius:7px">Explore Academic Programs</a></div>'+(hero?'<img alt="BRAF learning activities" fetchpriority="high" width="640" height="400" src="/assets/'+esc(hero)+'" style="width:100%;height:auto;object-fit:cover">':'')+'</section>':'<h1 style="font-size:clamp(22px,3vw,30px);font-weight:700;margin:8px 0 16px">'+esc(p.title.split(' | ')[0])+'</h1>';
 const body='<div data-public-first-paint style="min-height:100vh;background:white;color:#102440;font-family:system-ui,sans-serif">'+nav+'<main id="main-content" style="max-width:1200px;margin:auto;padding:'+(home?'0':'16px')+'">'+first+'<div style="padding:16px;line-height:1.7" class="public-first-paint-content">'+p.body+'</div></main></div>';
 html=html.replace('<div id="root"></div>','<div id="root">'+body+'</div>');
 const file=p.path==='/'?'dist/index.html':join('dist',p.path.slice(1)+'.html');
 mkdirSync(dirname(file),{recursive:true});writeFileSync(file,html);
 if(!html.includes('href="'+siteOrigin+p.path+'"'))throw Error('Missing canonical '+p.path);
}
const config=JSON.parse(readFileSync('config/braftalents-public.json','utf8'));
const key=process.env.VITE_SUPABASE_PUBLISHABLE_KEY||config.publishableKey;
const list=async(table:string,query:string)=>{
 const rows=[];for(let offset=0;;offset+=500){
 const response=await fetch(config.url+'/rest/v1/'+table+'?'+query+'&order=id&limit=500&offset='+offset,{headers:{apikey:key},signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error('Public sitemap source unavailable: '+table);
 const batch=await response.json();rows.push(...batch);if(batch.length<500)break;}return rows;
};
const articles=await list('program_content','select=id&published=eq.true');
const modules=await list('training_module_catalog','select=id');
const valid=(id:unknown)=>typeof id==='string'&&/^[0-9a-f-]{36}$/i.test(id);
const urls=[...pages.map(p=>p.path),...articles.filter(x=>valid(x.id)).map(x=>'/programs/articles/'+x.id),...modules.filter(x=>valid(x.id)).map(x=>'/programs/modules/'+x.id),'/privacy','/terms'];
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...new Set(urls)].map(p=>'<url><loc>'+esc(siteOrigin+p)+'</loc></url>').join('\n')+'\n</urlset>\n');
console.log('Generated '+pages.length+' searchable HTML pages and '+new Set(urls).size+' sitemap URLs');

writeFileSync('dist/robots.txt',readFileSync('public/robots.txt','utf8').replaceAll(temporarySiteOrigin,siteOrigin));

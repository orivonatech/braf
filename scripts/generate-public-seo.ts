import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {homeSeo,directorySeo,talentsSeo,programPages} from '../src/lib/publicSeo';
import {TALENT_CATEGORIES,programLink,programSlugs} from '../src/lib/programLinks';
import {categoryDescriptions} from '../src/lib/programPresentation';
import {configuredSiteOrigin,temporarySiteOrigin} from '../src/lib/siteOrigin';
const siteOrigin=configuredSiteOrigin(process.env.VITE_SITE_ORIGIN);
import {guides} from '../src/lib/freeResources';
const esc=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const manifest=JSON.parse(readFileSync('dist/.vite/manifest.json','utf8')) as Record<string,{file:string;imports?:string[]}>;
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
 // Never place an alternate design in the application root. The real React
 // route is the only visible design in a JavaScript-enabled browser.
 const fallback='<noscript><main><h1>'+esc(p.title.split(' | ')[0])+'</h1>'+p.body+'<p>Enable JavaScript to use BRAF’s interactive features.</p></main></noscript>';
 html=html.replace('</body>',fallback+'</body>');
 const route=p.path.startsWith('/programs')?'src/pages/Programs.tsx':p.path.startsWith('/talents')?'src/pages/Talents.tsx':p.path.startsWith('/resources')?'src/pages/Resources.tsx':null;
 if(route){
  const visited=new Set<string>(),assets=new Set<string>();
  function collect(key:string){if(visited.has(key))return;visited.add(key);const chunk=manifest[key];if(!chunk)return;if(chunk.file.endsWith('.js'))assets.add(chunk.file);for(const imported of chunk.imports??[])collect(imported);}
  if(!manifest[route])throw Error('Missing public route chunk '+route);
  collect(route);
  const preloads=[...assets].filter(file=>!html.includes('href="/'+file+'"')).map(file=>'<link rel="modulepreload" crossorigin href="/'+esc(file)+'">').join('');
  html=html.replace('</head>',preloads+'</head>');
 }
 if(!html.includes('<div id="root"></div>')||html.includes('data-public-first-paint'))throw Error('Unexpected visible placeholder for '+p.path);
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

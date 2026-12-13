import {useState} from 'react';
import {Link} from 'react-router-dom';
import {useArticleCatalog} from '@/hooks/useArticleCatalog';
import {useProgramSettings} from '@/hooks/useProgramSettings';
import {ARTICLE_PAGE_SIZE} from '@/lib/articleCatalog';
import {STEM_PROJECT_CATEGORY} from '@/lib/programLinks';
import {stemProjectOverview} from '@/lib/programPresentation';
import StemProjectCard from './StemProjectCard';
import {shortProjectSummary} from '@/lib/stemProjects';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ExternalLink, Code2, Atom, ChevronLeft, ChevronRight } from 'lucide-react';
import { safeProjectUrl } from '@/lib/projectPortfolio';

export const projectQueryKey = ['braf-published-projects'] as const;
type Project = { id:string; title:string; description:string; category:string; website_url:string|null };
function usePublishedProjects(category?:string) {
  return useQuery({
    queryKey: [...projectQueryKey, category ?? 'all'],
    queryFn: async () => {
      let request = supabase.from('projects').select('id,title,description,category,website_url').eq('status','published');
      if(category) request=request.eq('category',category);
      const {data,error}=await request.order('created_at',{ascending:false}).limit(50);
      if(error) throw error;
      return data as Project[];
    },
    retry:false,
  });
}
function ProjectCards({projects}:{projects:Project[]}) {
  return <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 items-stretch">
    {projects.map(p=>{
      const url=safeProjectUrl(p.website_url);
      return <article key={p.id} className="rounded-[8px] bg-card border border-border p-4 min-w-0 flex flex-col gap-2">
        <div className="flex items-center gap-3 min-w-0"><span className="inline-flex w-10 h-10 shrink-0 items-center justify-center rounded-[8px] bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200"><Code2 size={22} aria-hidden="true"/></span><div className="min-w-0"><span className="block text-xs font-medium text-muted-foreground break-words">{p.category}</span><h3 className="font-heading text-base font-semibold leading-snug break-words">{p.title}</h3></div></div>
        <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap break-words flex-1 public-prose">{p.category===STEM_PROJECT_CATEGORY?shortProjectSummary(p.description,p.title):p.description}</p>
        {url && <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline min-h-10 self-start">Visit website <ExternalLink size={14} aria-hidden="true"/></a>}
      </article>;
    })}
  </div>;
}
export function ProgramProjects({category,name}:{category:string;name:string}) {
  const query=usePublishedProjects(category);
  if(!query.isError&&!query.data?.length)return null;
  return <section aria-label={name+" projects"} className="space-y-2">
    <h3 className="font-heading font-semibold text-lg text-foreground">Projects</h3>
    <p className="text-sm text-muted-foreground">Explore projects developed through {name}.</p>
    {query.isError && !query.data ? <div role="alert" className="text-sm py-3">Unable to load projects. <button onClick={()=>query.refetch()} className="font-semibold underline">Retry</button></div> : <ProjectCards projects={query.data??[]}/>}
  </section>;
}
function StemProjects({projects}:{projects:Project[]}){
 const settings=useProgramSettings(),configured=settings.find(STEM_PROJECT_CATEGORY);
 const [page,setPage]=useState(1);
 const query=useArticleCatalog(STEM_PROJECT_CATEGORY,'','newest',page);
 const total=query.data?.count??0,articles=query.data?.items??[];
 const pages=Math.max(1,Math.ceil(total/ARTICLE_PAGE_SIZE));
 return <section id="stem-projects" aria-labelledby="stem-projects-heading" className="scroll-mt-20 space-y-3">
  <header className="flex items-start gap-3"><div className="rounded-lg bg-primary/10 text-primary p-2 shrink-0"><Atom size={23} aria-hidden="true"/></div><div className="min-w-0"><h3 id="stem-projects-heading" className="font-heading text-lg font-bold">STEM projects</h3><p className="text-sm text-muted-foreground">{configured?.headline??stemProjectOverview.headline}</p></div></header>
  <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground public-prose">{shortProjectSummary(configured?.description??stemProjectOverview.body,"",180)}</p>
  <Link to="/labs" data-testid="virtual-laboratories-entry" className="group block min-w-0 rounded-[8px] border border-sky-200 dark:border-sky-800 bg-sky-50/60 dark:bg-sky-950/30 p-4 space-y-2 hover:border-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
   <div className="flex items-center gap-3"><span className="inline-flex w-10 h-10 shrink-0 items-center justify-center rounded-[8px] bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200"><Atom size={23} strokeWidth={1.8} aria-hidden="true"/></span><div className="min-w-0"><h4 className="font-heading font-semibold text-base leading-snug group-hover:text-primary">Virtual Laboratories</h4><p className="text-sm text-muted-foreground">Explore interactive science, electronics, technology and mathematics experiments.</p></div></div>
   <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-sky-800 dark:text-sky-200 pl-0 sm:pl-[52px]">{['Electronics','Physics','Mathematics','Programming'].map(topic=><span key={topic}>{topic}</span>)}</div>
   <span className="block text-sm font-semibold text-primary sm:pl-[52px]">Open Virtual Laboratories</span>
  </Link>
  {!!projects.length&&<ProjectCards projects={projects}/>}
  {query.isError?<p role="alert" className="text-sm">Unable to load STEM project articles. <button type="button" className="underline" onClick={()=>query.refetch()}>Retry</button></p>:query.isLoading?<p role="status" className="text-sm text-muted-foreground">Loading STEM projects…</p>:articles.length?<div className="space-y-3"><div className="space-y-3">{articles.map(item=><StemProjectCard key={item.id} item={item}/>)}</div>{pages>1&&<nav aria-label="STEM project article pages" className="flex items-center gap-2 text-sm"><button type="button" disabled={page<=1} onClick={()=>setPage(p=>p-1)} className="inline-flex items-center gap-1 border rounded-md px-3 min-h-10 disabled:opacity-40"><ChevronLeft size={15}/>Previous</button><span>Page {page} of {pages}</span><button type="button" disabled={page>=pages} onClick={()=>setPage(p=>p+1)} className="inline-flex items-center gap-1 border rounded-md px-3 min-h-10 disabled:opacity-40">Next<ChevronRight size={15}/></button></nav>}</div>:null}
 </section>;
}
export default function ProjectsSection() {
  const query=usePublishedProjects();
  const data=query.data??[];
  const stem=data.filter(p=>p.category===STEM_PROJECT_CATEGORY),other=data.filter(p=>p.category!==STEM_PROJECT_CATEGORY);
  return <section id="projects" className="py-6 sm:py-8 bg-background scroll-mt-16">
    <div data-testid="projects-page-shell" className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 space-y-3">
      <header><h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">Projects and innovations</h2><p className="mt-1 text-sm text-muted-foreground public-prose">Practical projects help connect knowledge with real-world challenges. Explore STEM innovation and published work from BRAF to discover ideas, approaches and examples of how skills can be applied. Each project reflects its own objectives and scope.</p></header>
      <StemProjects projects={stem}/>
      {query.isError&&!data.length?<p role="alert" className="text-sm">Unable to load other projects. <button type="button" onClick={()=>query.refetch()} className="underline font-semibold">Retry</button></p>:other.length>0&&<section aria-label="Other projects" className="space-y-2"><h3 className="font-heading font-semibold text-lg">Other projects</h3><ProjectCards projects={other}/></section>}
    </div>
  </section>;
}

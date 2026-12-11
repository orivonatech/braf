import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ExternalLink, Code2 } from 'lucide-react';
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
      return <article key={p.id} className="rounded-lg bg-card border border-border p-4 min-w-0 flex flex-col">
        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground"><Code2 size={16} className="shrink-0 text-accent"/><span className="break-words">{p.category}</span></div>
        <h3 className="font-heading text-base font-semibold mt-2 break-words">{p.title}</h3>
        <p className="mt-2 mb-2 text-sm text-muted-foreground whitespace-pre-wrap break-words flex-1 public-prose">{p.description}</p>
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
export default function ProjectsSection() {
  const query=usePublishedProjects();
  const data=query.data??[];
  if(!query.isError&&!data.length) return null;
  return <section id="projects" className="py-6 sm:py-8 bg-background scroll-mt-16">
    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
      <header className="mb-3"><h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">Projects and innovations</h2><p className="mt-1 text-sm text-muted-foreground public-prose">Practical projects help connect knowledge with real-world challenges. Explore published work across BRAF programs to discover ideas, approaches and examples of how skills can be applied. Each project reflects its own objectives and scope.</p></header>
      {query.isError&&!data.length?<p role="alert" className="text-sm">Unable to load projects. <button type="button" onClick={()=>query.refetch()} className="underline font-semibold">Retry</button></p>:<ProjectCards projects={data}/>}
    </div>
  </section>;
}

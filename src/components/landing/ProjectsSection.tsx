import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ExternalLink, Code2 } from 'lucide-react';
import { WEBSITE_DEVELOPMENT, safeProjectUrl } from '@/lib/projectPortfolio';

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
  return <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
    {projects.map(p=>{
      const url=safeProjectUrl(p.website_url);
      return <article key={p.id} className="braf-card border border-border p-4 min-w-0 flex flex-col">
        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground"><Code2 size={16} className="shrink-0 text-accent"/><span className="break-words">{p.category}</span></div>
        <h3 className="font-heading text-lg font-semibold mt-2 break-words">{p.title}</h3>
        <p className="mt-2 mb-3 text-sm text-muted-foreground whitespace-pre-wrap break-words flex-1">{p.description}</p>
        {url && <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline min-h-10 self-start">Visit website <ExternalLink size={14} aria-hidden="true"/></a>}
      </article>;
    })}
  </div>;
}
export function WebsiteProjects() {
  const query=usePublishedProjects(WEBSITE_DEVELOPMENT);
  return <section aria-label="Website development projects" className="mb-5 lg:mb-6">
    <h3 className="font-heading font-bold text-xl text-foreground mb-1">Projects</h3>
    <p className="text-sm text-muted-foreground mb-3">Explore websites developed through the Website Development program.</p>
    {query.isLoading ? <p role="status" className="text-sm text-muted-foreground py-3">Loading projects…</p> : query.isError && !query.data ? <div role="alert" className="text-sm py-3">Unable to load projects. <button onClick={()=>query.refetch()} className="font-semibold underline">Retry</button></div> : !query.data?.length ? <div className="rounded-lg border border-dashed border-border bg-card p-4 text-sm text-muted-foreground">Completed website projects will appear here once published.</div> : <ProjectCards projects={query.data}/>}
  </section>;
}
export default function ProjectsSection() {
  const {data}=usePublishedProjects();
  if(!data?.length) return null;
  return <section id="projects" className="public-section bg-background">
    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
      <h2 className="font-heading text-3xl font-bold mb-6 text-foreground">Our Projects</h2>
      <ProjectCards projects={data}/>
    </div>
  </section>;
}

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
export const projectQueryKey = ['braf-published-projects'] as const;

export default function ProjectsSection() {
  const { data } = useQuery({
    queryKey: projectQueryKey,
    queryFn: async () => {
      const { data, error } = await supabase.from('projects')
        .select('id,title,description,category').eq('status','published').order('created_at',{ascending:false}).limit(50);
      if (error) throw error;
      return data;
    },
    retry: false,
  });
  if (!data?.length) return null;
  return <section id="projects" className="public-section bg-background">
    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
      <h2 className="font-heading text-3xl font-bold mb-6 text-foreground">Our Projects</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.map(p => <article key={p.id} className="braf-card p-5 min-w-0">
          <p className="text-xs font-semibold text-secondary break-words">{p.category}</p>
          <h3 className="font-heading text-xl font-semibold mt-2 break-words">{p.title}</h3>
          <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap break-words">{p.description}</p>
        </article>)}
      </div>
    </div>
  </section>;
}

import {Link} from 'react-router-dom';
import {BookOpen,ArrowRight} from 'lucide-react';
import {usePublicTrainingCatalog,modulePath,DIGITAL_SKILLS} from '@/hooks/useTrainingModules';
export default function TrainingCurriculum({compact=false}:{compact?:boolean}){
 const query=usePublicTrainingCatalog(DIGITAL_SKILLS);
 if(query.isLoading)return <p role="status" className="text-sm text-muted-foreground py-3">Loading curriculum…</p>;
 if(query.isError)return <p role="alert" className="text-sm py-3">Unable to load curriculum. <button type="button" className="underline" onClick={()=>query.refetch()}>Retry</button></p>;
 const modules=query.data??[];
 if(!modules.length)return null;
 return <section id="training-modules" className="space-y-3 mb-5 scroll-mt-20">
  <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-heading font-bold text-xl">Training modules</h2><span className="text-sm text-muted-foreground">{modules.length} modules · {modules.reduce((sum,m)=>sum+m.sessions,0)} sessions</span></div>
  <p className="text-sm text-muted-foreground">Explore the curriculum. Register and enroll to access full learning materials.</p>
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
   {(compact?modules.slice(0,4):modules).map(m=><Link key={m.id} to={modulePath(m.id)} className="group flex gap-3 items-start rounded-lg border border-border bg-card p-3 sm:p-4 focus-visible:ring-2 focus-visible:ring-accent hover:border-primary/50">
    <span className="shrink-0 w-9 h-9 rounded-md bg-muted flex items-center justify-center text-sm font-bold tabular-nums">{String(m.position).padStart(2,'0')}</span>
    <span className="min-w-0 flex-1 space-y-1"><span className="block font-semibold text-foreground">{m.title}</span><span className="block text-xs text-muted-foreground">{m.sessions} {m.sessions===1?'session':'sessions'}</span><span className="block text-sm text-muted-foreground line-clamp-2">{m.outcomes}</span><span className="inline-flex items-center gap-1 text-sm font-semibold text-primary group-hover:underline"><BookOpen size={14}/> View module overview <ArrowRight size={14}/></span></span>
   </Link>)}
  </div>
  {!compact&&<Link to="/dashboard?tab=learning" className="btn-accent inline-flex items-center gap-2"><BookOpen size={16}/>Enroll or open My learning</Link>}
  {compact&&<Link to="/programs?category=Digital+Skills#training-modules" className="inline-flex text-primary font-semibold text-sm hover:underline">View full curriculum <ArrowRight size={16}/></Link>}
 </section>;
}

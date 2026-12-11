import {usePublicTrainingCatalog,DIGITAL_SKILLS} from '@/hooks/useTrainingModules';
import {ListTree,ChevronDown} from 'lucide-react';
export default function TrainingCurriculum({compact=false}:{compact?:boolean}){
 const query=usePublicTrainingCatalog(DIGITAL_SKILLS);
 if(query.isLoading)return null;
 if(query.isError)return <p role="alert" className="text-sm text-muted-foreground">Unable to load curriculum. <button type="button" className="underline" onClick={()=>query.refetch()}>Retry</button></p>;
 const modules=query.data??[];
 if(!modules.length)return null;
 return <details id={compact?undefined:'training-modules'} className="rounded-lg border border-border bg-card mb-4 scroll-mt-20 group">
  <summary className="flex flex-wrap items-center gap-2 cursor-pointer px-3 sm:px-4 py-3 list-none [&::-webkit-details-marker]:hidden"><ListTree size={17}/><span className="font-semibold text-sm">Course curriculum</span><span className="ml-auto text-xs text-muted-foreground">{modules.length} modules · {modules.reduce((sum,m)=>sum+m.sessions,0)} sessions</span><ChevronDown size={16} className="group-open:rotate-180"/></summary>
  <div className="border-t border-border divide-y divide-border">{modules.map(m=><div key={m.id} className="flex items-center gap-3 px-3 sm:px-4 py-2.5 text-sm"><span className="text-xs tabular-nums text-muted-foreground w-5">{String(m.position).padStart(2,'0')}</span><span className="flex-1 min-w-0 font-medium">{m.title}</span><span className="text-xs text-muted-foreground shrink-0">{m.sessions} {m.sessions===1?'session':'sessions'}</span></div>)}</div>
 </details>;
}

import {usePublicTrainingCatalog,DIGITAL_SKILLS} from '@/hooks/useTrainingModules';
import {ListTree,ChevronDown} from 'lucide-react';
export default function TrainingCurriculum({compact=false,category=DIGITAL_SKILLS}:{compact?:boolean;category?:string}){
 const query=usePublicTrainingCatalog(category);
 if(query.isLoading)return null;
 if(query.isError)return <p role="alert" className="text-sm text-muted-foreground">Unable to load curriculum. <button type="button" className="underline" onClick={()=>query.refetch()}>Retry</button></p>;
 const modules=(query.data??[]).filter(m=>m.category===category);
 if(!modules.length)return null;
 return <details open id={compact?undefined:'training-modules'} className="rounded-lg border border-border bg-card scroll-mt-20 group">
  <summary className="flex flex-wrap items-center gap-2 cursor-pointer px-3 sm:px-4 py-2.5 list-none [&::-webkit-details-marker]:hidden"><ListTree size={17}/><span className="font-semibold text-sm">Course curriculum</span><span className="ml-auto text-xs text-muted-foreground">{modules.length} modules · {modules.reduce((sum,m)=>sum+m.sessions,0)} sessions</span><ChevronDown size={16} className="group-open:rotate-180"/></summary>
  <div className="border-t border-border grid sm:grid-cols-2">{modules.map(m=><div key={m.id} className="flex items-center gap-2 px-3 sm:px-4 py-2 text-sm min-w-0 border-b border-border last:border-b-0 sm:[&:nth-last-child(-n+2)]:border-b-0 sm:odd:border-r"><span className="text-xs tabular-nums text-muted-foreground w-5">{String(m.position).padStart(2,'0')}</span><span className="flex-1 min-w-0 font-medium break-words">{m.title}</span><span className="text-xs text-muted-foreground shrink-0">{m.sessions} {m.sessions===1?'session':'sessions'}</span></div>)}</div>
 </details>;
}

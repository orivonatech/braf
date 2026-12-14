import {useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight,Search,Atom,Binary,Bot,Calculator,Code2,Cpu,Network,Zap,type LucideIcon} from 'lucide-react';
import {bcdLab,virtualLabs,type VirtualLab} from '@/lib/virtualLabs';

const subjects:Record<string,{icon:LucideIcon;color:string}>={
 'Digital electronics':{icon:Binary,color:'text-indigo-700 dark:text-indigo-300'},
 'Electrical circuits':{icon:Zap,color:'text-amber-700 dark:text-amber-300'},
 'Computer fundamentals':{icon:Cpu,color:'text-sky-700 dark:text-sky-300'},
 'Networking':{icon:Network,color:'text-teal-700 dark:text-teal-300'},
 'Robotics':{icon:Bot,color:'text-violet-700 dark:text-violet-300'},
 'Physics':{icon:Atom,color:'text-rose-700 dark:text-rose-300'},
 'Mathematics':{icon:Calculator,color:'text-emerald-700 dark:text-emerald-300'},
 'Programming':{icon:Code2,color:'text-blue-700 dark:text-blue-300'},
};
const groups=new Map<string,VirtualLab[]>();
for(const lab of [bcdLab,...virtualLabs]){
 const entries=groups.get(lab.category)??[];
 groups.set(lab.category,[...entries,lab]);
}

export default function LabDirectory(){
 const [search,setSearch]=useState(""),[subject,setSubject]=useState("all");
 const filtered=Array.from(groups,([category,labs])=>[category,labs.filter(l=>`${l.title} ${l.description} ${category}`.toLowerCase().includes(search.trim().toLowerCase()))] as const).filter(([category,labs])=>labs.length&&(subject==="all"||subject===category));
 return <div className="space-y-4"><div className="lab-directory-tools"><label className="flex items-center gap-2 rounded-md border bg-card px-3"><Search size={17} aria-hidden="true"/><input aria-label="Search laboratories" placeholder="Search laboratories" value={search} onChange={e=>setSearch(e.target.value)} className="min-h-11 min-w-0 w-full bg-transparent"/></label><select aria-label="Filter laboratories by subject" value={subject} onChange={e=>setSubject(e.target.value)} className="rounded-md border bg-card min-h-11 px-3 text-sm"><option value="all">All subjects</option>{Array.from(groups.keys()).map(c=><option key={c}>{c}</option>)}</select><span className="text-xs text-muted-foreground self-center" aria-live="polite">{filtered.reduce((n,[,labs])=>n+labs.length,0)} experiments</span></div><div data-testid="lab-directory" className="braf-lab-directory grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
  {filtered.map(([category,labs],index)=>{
   const {icon:Icon,color}=subjects[category]??{icon:Atom,color:'text-primary'};
   return <section key={category} aria-labelledby={'lab-subject-'+index} className="lab-subject min-w-0 border-t border-border pt-3">
    <h2 id={'lab-subject-'+index} className="flex items-center gap-2 font-heading text-base font-semibold text-foreground"><Icon size={21} strokeWidth={1.8} aria-hidden="true" className={'shrink-0 '+color}/>{category}</h2>
    <ul className="mt-1.5 space-y-1.5 pl-[29px]">
     {labs.map(lab=><li key={lab.slug} data-testid="lab-directory-entry" className="min-w-0">
      <h3 className="font-heading font-semibold text-sm leading-snug"><Link to={'/labs/'+lab.slug} className="inline-flex min-h-9 items-center text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">{lab.title}<ArrowRight size={14} className="ml-2 shrink-0" aria-hidden="true"/></Link></h3>
      <p className="text-sm text-muted-foreground leading-relaxed break-words">{lab.description}</p>
     </li>)}
    </ul>
   </section>;
  })}
 </div>{!filtered.length&&<p className="text-sm text-muted-foreground">No matching laboratories. <button className="underline" onClick={()=>{setSearch("");setSubject("all");}}>Clear filters</button></p>}</div>;
}

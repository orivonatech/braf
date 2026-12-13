import { ACADEMIC_CATEGORIES, type ProgramCategory } from '@/lib/programLinks';
import {ChevronRight,ListTree} from 'lucide-react';
type Props={active:string;onSelect:(value:ProgramCategory|'all')=>void;name:(category:string)=>string;includeAll?:boolean};
export default function ProgramNavigation({active,onSelect,name,includeAll=true}:Props){
 const categories:(ProgramCategory|'all')[]=includeAll?['all',...ACADEMIC_CATEGORIES]:[...ACADEMIC_CATEGORIES];
 const label=(category:ProgramCategory|'all')=>category==='all'?'All programs':name(category);
 return <aside className="min-w-0 lg:sticky lg:top-20 self-start lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto">
  <div className="lg:hidden rounded-lg border border-border bg-card p-3">
   <label htmlFor="program-category" className="block text-xs font-semibold text-muted-foreground mb-1">Choose a program</label>
   <select id="program-category" value={active} onChange={e=>{const c=categories.find(c=>c===e.target.value);if(c)onSelect(c);}} className="w-full min-h-11 rounded-md border border-border bg-background px-3 text-base">
    {categories.map(c=><option value={c} key={c}>{label(c)}</option>)}
   </select>
  </div>
  <nav aria-label="Program categories" className="hidden lg:block rounded-lg border border-border bg-card p-1.5">
   <div className="flex items-center gap-2 px-2.5 py-2 text-[11px] uppercase tracking-wide font-semibold text-muted-foreground"><ListTree size={15}/>Academic programs</div>
   <div className="space-y-0.5">{categories.map(c=><button key={c} type="button" aria-current={active===c?'page':undefined} onClick={()=>onSelect(c)} className={'flex w-full items-center gap-2 text-left border-l-2 px-2.5 py-1 min-h-8 rounded-r-md text-sm leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary '+(active===c?'border-accent bg-muted/60 text-foreground font-semibold':'border-transparent text-foreground hover:bg-muted/40')}><span className="min-w-0 flex-1 break-words">{label(c)}</span>{active===c&&<ChevronRight size={14} className="shrink-0 text-muted-foreground" aria-hidden="true"/>}</button>)}</div>
  </nav>
 </aside>;
}

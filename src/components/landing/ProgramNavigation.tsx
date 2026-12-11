import { PROGRAM_CATEGORIES, type ProgramCategory } from '@/lib/programLinks';
import {ChevronRight,ListTree} from 'lucide-react';
type Props={active:string;onSelect:(value:ProgramCategory|'all')=>void;name:(category:string)=>string;includeAll?:boolean};
export default function ProgramNavigation({active,onSelect,name,includeAll=true}:Props){
 const categories:(ProgramCategory|'all')[]=includeAll?['all',...PROGRAM_CATEGORIES]:[...PROGRAM_CATEGORIES];
 const label=(category:ProgramCategory|'all')=>category==='all'?'All programs':name(category);
 return <aside className="min-w-0 lg:sticky lg:top-20 self-start">
  <div className="lg:hidden rounded-lg border border-border bg-card p-3">
   <label htmlFor="program-category" className="block text-xs font-semibold text-muted-foreground mb-1">Choose a program</label>
   <select id="program-category" value={active} onChange={e=>{const c=categories.find(c=>c===e.target.value);if(c)onSelect(c);}} className="w-full min-h-11 rounded-md border border-border bg-background px-3 text-base">
    {categories.map(c=><option value={c} key={c}>{label(c)}</option>)}
   </select>
  </div>
  <nav aria-label="Program categories" className="hidden lg:block rounded-lg border border-border bg-card p-2">
   <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground"><ListTree size={15}/>Programs</div>
   <div className="space-y-0.5">{categories.map(c=><button key={c} type="button" aria-current={active===c?'page':undefined} onClick={()=>onSelect(c)} className={'flex w-full items-center gap-2 text-left px-3 py-2.5 rounded-md text-sm leading-snug transition-colors '+(active===c?'bg-accent text-accent-foreground font-semibold':'text-foreground hover:bg-muted/60')}><span className="min-w-0 flex-1 break-words">{label(c)}</span>{active===c&&<ChevronRight size={14} className="shrink-0" aria-hidden="true"/>}</button>)}</div>
  </nav>
 </aside>;
}

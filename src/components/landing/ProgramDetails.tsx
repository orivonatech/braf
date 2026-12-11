import {programDetails} from '@/lib/programDetails';
import {BookOpen,Target,Briefcase,Lightbulb} from 'lucide-react';

export default function ProgramDetails({category}:{category:string}){
 const info=programDetails[category];
 if(!info)return null;
 const active=category==='Digital Skills';
 return <section aria-label="Program learning information" className="rounded-lg border border-border bg-card p-4 space-y-4 min-w-0">
  <header className="space-y-2"><h2 className="font-heading text-lg font-semibold flex items-center gap-2"><BookOpen size={18} aria-hidden="true"/>About this program</h2><p className="text-sm leading-relaxed text-black dark:text-foreground max-w-3xl public-prose">{info.intro}</p></header>
  <div className="border-t border-border pt-3 space-y-2">
   <h3 className="text-sm font-heading font-semibold flex items-center gap-2"><Target size={17} aria-hidden="true"/>{active?'Learning objectives':'Development objectives'}</h3>
   <ul className="list-disc pl-5 space-y-1 text-sm leading-relaxed text-black dark:text-foreground">{info.objectives.map(item=><li key={item}>{item}</li>)}</ul>
  </div>
  <div className="grid sm:grid-cols-2 gap-3">
   <div className="rounded-md bg-background p-3 space-y-2"><h3 className="text-sm font-heading font-semibold flex items-center gap-2"><Lightbulb size={17} aria-hidden="true"/>{active?'Practical learning':'Possible practical activities'}</h3><p className="text-sm leading-relaxed text-black dark:text-foreground public-prose">{info.practice}</p></div>
   <div className="rounded-md bg-background p-3 space-y-2"><h3 className="text-sm font-heading font-semibold flex items-center gap-2"><Briefcase size={17} aria-hidden="true"/>Potential pathways</h3><p className="text-sm leading-relaxed text-black dark:text-foreground public-prose">{info.pathways}</p></div>
  </div>
  <p className="text-xs leading-relaxed text-muted-foreground border-t border-border pt-3 public-prose">{active?'Digital Skills has structured online learning and an enrollment process. Career pathways are examples of possible future directions, not guarantees of employment.':'This describes the intended development area, not a confirmed course syllabus or enrollment offer. Contact BRAF to confirm training availability, activities and requirements. Pathways are examples, not guarantees of employment or professional accreditation.'}</p>
 </section>;
}

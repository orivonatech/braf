import {useId,useRef,useState,type CSSProperties} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {Info,Briefcase,BookOpen,Rocket,Target,RotateCcw,ChevronDown,Save,ArrowRight} from 'lucide-react';
import {calculateTIS,getTier} from '@/lib/tis';
import {toast} from 'sonner';

const initial={potential:50,skill:50,consistency:50,marketValue:50};
type Scores=typeof initial;
const dimensions=[
 {key:'potential',label:'Potential',weight:25,help:'How confidently do you learn new skills and solve unfamiliar problems?',icon:Rocket},
 {key:'skill',label:'Skill level',weight:30,help:'How independently can you perform practical tasks in your chosen field?',icon:Target},
 {key:'consistency',label:'Consistency',weight:20,help:'How regularly do you practice, finish tasks and meet commitments?',icon:BookOpen},
 {key:'marketValue',label:'Market value',weight:25,help:'How well do your current skills match real customer or employer needs?',icon:Briefcase},
] as const;
const guidance:Record<string,string>={
 'High Talent':'Challenge yourself with advanced projects and seek independent feedback on your work.',
 'Emerging Talent':'Strengthen your skills through focused training and portfolio projects.',
 'Raw Talent':'Build a strong foundation through guided practice and regular feedback.',
 'Undiscovered':'Explore your interests and start with introductory learning activities.'
};
interface AssessmentToolProps{
 onSave?:(scores:Scores&{tis:number;tier:string})=>void|Promise<void>;
 showSaveCTA?:boolean;
}
export function AssessmentTool({onSave,showSaveCTA=true}:AssessmentToolProps){
 const navigate=useNavigate(),uid=useId();
 const [scores,setScores]=useState<Scores>({...initial});
 const [touched,setTouched]=useState(false),[saving,setSaving]=useState(false);
 const lock=useRef(false);
 const tis=calculateTIS(scores.potential,scores.skill,scores.consistency,scores.marketValue);
 const tier=getTier(tis);
 function reset(){setScores({...initial});setTouched(false);}
 async function save(){
  if(lock.current)return;lock.current=true;setSaving(true);
  try{
   const data={...scores,tis,tier:tier.label};
   if(onSave)await onSave(data);
   else{localStorage.setItem('braf_assessment',JSON.stringify({...data,id:crypto.randomUUID()}));navigate('/register');}
  }catch{toast.error('Unable to save your assessment. Please try again.');}
  finally{lock.current=false;setSaving(false);}
 }
 return <div className={(onSave?'max-w-5xl mx-auto ':'w-full ')+'rounded-[10px] border border-border bg-card p-3 sm:p-4 space-y-2.5'}>
  <header className="flex flex-wrap items-center justify-between gap-2">
   <p className="text-sm text-muted-foreground">Rate your current abilities from 0 to 100.</p>
   <button type="button" disabled={saving} onClick={reset} className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 min-h-9 text-xs font-semibold hover:bg-muted disabled:opacity-50"><RotateCcw size={14}/>Reset</button>
  </header>
  <details className="rounded-md border border-border group">
   <summary className="flex items-center gap-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden px-3 py-2 text-sm font-medium"><Info size={16}/>How to rate yourself<ChevronDown size={15} className="ml-auto group-open:rotate-180"/></summary>
   <div className="px-3 pb-3 text-sm text-muted-foreground leading-relaxed"><p>Use 0 for no experience, 50 for developing ability and 100 for strong, independently demonstrated ability. Consider examples of your own work rather than your aspirations. The starting values are illustrative; adjust each slider to reflect your experience.</p></div>
  </details>
  <div className={onSave?'grid sm:grid-cols-[minmax(0,1fr)_180px] gap-3 items-start':'grid md:grid-cols-[minmax(0,1fr)_minmax(240px,0.48fr)] gap-3 lg:gap-4 items-start'}>
   <div className="min-w-0">
    <div className={onSave?'grid grid-cols-1 gap-2':'grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2'}>
    {dimensions.map(d=>{
     const Icon=d.icon,id=uid+'-'+d.key;
     return <div key={d.key} className="min-w-0 rounded-md border border-border p-2.5 space-y-1">
      <div className="flex justify-between items-center gap-2"><label htmlFor={id} className="inline-flex items-center gap-2 text-sm font-semibold"><Icon size={16} className="text-muted-foreground shrink-0" aria-hidden="true"/>{d.label}</label><span aria-hidden="true" className="text-sm font-bold tabular-nums">{scores[d.key]}<span className="text-xs font-normal text-muted-foreground"> / 100</span></span></div>
      <p id={id+'-help'} className="text-xs leading-snug text-muted-foreground sm:min-h-[2.1em]">{d.help}</p>
      <input type="range" id={id} aria-describedby={id+'-help'} min={0} max={100} step={1} disabled={saving} value={scores[d.key]} onChange={e=>{setTouched(true);setScores(prev=>({...prev,[d.key]:Number(e.target.value)}));}} style={{'--rating':scores[d.key]+'%'} as CSSProperties} className="braf-assessment-range block w-full h-7 cursor-pointer focus-visible:outline-primary"/>
     </div>;
    })}
    </div>
    <div className="mt-1 flex justify-between text-[11px] text-muted-foreground"><span>No experience</span><span>Strong ability</span></div>
   </div>
   <section aria-label="Live assessment result" className="rounded-md border border-border bg-background p-3 flex flex-col items-center text-center gap-1.5">
    <h3 className="text-sm font-semibold">Talent Index Score</h3>
    <svg viewBox="0 0 120 120" className="w-24 sm:w-28" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="hsl(var(--border))" strokeWidth="9"/><circle cx="60" cy="60" r="50" fill="none" stroke="#F59E0B" strokeWidth="9" strokeLinecap={tis>0?'round':'butt'} strokeDasharray={String(tis/100*314.159)+' 314.159'} transform="rotate(-90 60 60)"/><text x="60" y="61" textAnchor="middle" dominantBaseline="middle" fontSize="29" fontWeight="700" fill="currentColor">{Math.round(tis)}</text><text x="60" y="80" textAnchor="middle" fontSize="10" fill="currentColor">out of 100</text></svg>
    <div role="status" aria-live="polite" className="space-y-1"><span className="sr-only">Talent Index Score: {Math.round(tis)} out of 100.</span><p className="font-semibold text-sm">{touched?tier.label:'Example score'}</p><p className="text-xs text-muted-foreground leading-relaxed">{touched?(guidance[tier.label]??'Continue practicing your skills.'):'Adjust the ratings to see your preliminary result.'}</p></div>
    <p className="border-t border-border pt-2 text-xs leading-relaxed text-muted-foreground w-full">Self-assessment only. This is not a verified competency grade or a guarantee of employment.</p>
   </section>
  </div>
  <details className="rounded-md border border-border group">
   <summary className="flex items-center gap-2 px-3 py-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden text-sm font-medium">How your score is calculated<ChevronDown size={15} className="ml-auto group-open:rotate-180"/></summary>
   <div className="px-3 pb-3 space-y-2 text-xs text-muted-foreground"><p>Weighted average: Potential × 25% + Skill × 30% + Consistency × 20% + Market value × 25%.</p><p>Existing score bands: 80–100 High Talent; 60 to below 80 Emerging Talent; 40 to below 60 Raw Talent; below 40 Undiscovered. These labels describe self-reported scores, not independently verified ability.</p></div>
  </details>
  {showSaveCTA&&<div className="flex flex-wrap items-center justify-start gap-2 border-t border-border pt-2">
   {!onSave&&<Link to="/programs" className="inline-flex items-center gap-1.5 rounded-md bg-accent text-accent-foreground px-3 min-h-9 font-semibold text-sm hover:opacity-90">Explore programs<ArrowRight size={16}/></Link>}
   <button type="button" onClick={save} disabled={saving||!touched} className={'inline-flex items-center gap-1.5 px-3 min-h-10 rounded-md text-sm font-semibold disabled:opacity-50 '+(onSave?'bg-accent text-accent-foreground':'border border-border hover:bg-muted')}><Save size={15}/>{saving?'Saving…':onSave?'Save assessment':'Save my results'}</button>
   {!onSave&&<p className="w-full text-xs text-muted-foreground">Try without an account. Register only if you want to save your results.</p>}
  </div>}
 </div>;
}
export default function AssessmentSection(){
 return <section id="assessment" className="py-6 sm:py-8 scroll-mt-16 bg-background">
  <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6">
   <header className="mb-3"><h2 className="font-heading font-bold text-xl sm:text-2xl text-foreground">Talent assessment</h2><p className="text-sm text-muted-foreground mt-1 italic">Discover your strengths and identify areas for development.</p></header>
   <AssessmentTool/>
  </div>
 </section>;
}

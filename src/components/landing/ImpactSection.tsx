import { useEffect, useState, useRef } from 'react';
import { GraduationCap, Briefcase, Handshake, Award, Globe, CalendarDays } from 'lucide-react';
import { useInView, useReducedMotion } from 'framer-motion';
import photoAward from '@/assets/photo-award.jpg';
import { useWebsiteVisits } from '@/hooks/useWebsiteVisits';

const targets = [
 {value:1015,label:'Youth assessed',icon:GraduationCap,color:'text-amber-300'},
 {value:870,label:'Talents deployed',icon:Briefcase,color:'text-sky-300'},
 {value:57,label:'Learners certified',icon:Award,color:'text-emerald-300'},
 {value:9,label:'Partner organizations',icon:Handshake,color:'text-violet-300'},
];

function Counter({value,suffix='',visible,reduced}:{value:number|undefined;suffix?:string;visible:boolean;reduced:boolean}){
 const [count,setCount]=useState(0);
 const last=useRef(0);
 useEffect(()=>{
  if(value===undefined||!visible)return;
  if(reduced){last.current=value;setCount(value);return;}
  const from=last.current;
  let frame:number,start:number|undefined;
  const tick=(now:number)=>{
   start??=now;
   const t=Math.min(1,(now-start)/1400);
   const next=Math.round(from+(value-from)*(1-Math.pow(1-t,3)));
   last.current=next;setCount(next);
   if(t<1)frame=requestAnimationFrame(tick);
  };
  frame=requestAnimationFrame(tick);
  return()=>cancelAnimationFrame(frame);
 },[value,visible,reduced]);
 const format=(n:number)=>n.toLocaleString('en-RW')+suffix;
 return <><span aria-hidden="true">{value===undefined?'—':format(reduced?value:count)}</span><span className="sr-only">{value===undefined?'Not yet confirmed':format(value)}</span></>;
}

export default function ImpactSection(){
 const visits=useWebsiteVisits();
 const ref=useRef<HTMLElement>(null);
 const visible=useInView(ref,{once:true,amount:0.15});
 const reduced=!!useReducedMotion();
 return <section ref={ref} id="impact" aria-labelledby="impact-title" className="relative overflow-hidden bg-slate-950 text-white mx-2 sm:mx-4 rounded-[12px] sm:rounded-[16px]">
  <div aria-hidden="true" className="absolute inset-0"><img src={photoAward} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover"/><div className="absolute inset-0 bg-slate-950/95"/></div>
  <div className="relative w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-0">
   <header className="text-center mb-4"><h2 id="impact-title" className="font-heading text-xl sm:text-2xl font-bold text-white">Our Reach &amp; Impact</h2></header>
   <div className="grid lg:grid-cols-[3fr_2fr] gap-4 lg:gap-6 items-start w-full">
    <div className="min-w-0">
     <p className="text-center text-xs font-medium text-white mb-3">Organizational impact</p>
     <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4">
      {targets.map(item=><div key={item.label} className="flex flex-col items-center text-center gap-1 min-w-0">
       <item.icon size={23} className={item.color} aria-hidden="true"/>
       <div className={'font-heading text-xl sm:text-3xl font-bold tabular-nums break-words '+item.color}><Counter value={item.value} visible={visible} reduced={reduced}/></div>
       <p className="text-xs sm:text-sm text-white leading-snug">{item.label}</p>
      </div>)}
     </div>
    </div>
    <div className="min-w-0 border-t lg:border-t-0 lg:border-l border-white/20 pt-2 lg:pt-0 lg:pl-4">
     <p className="text-center text-[11px] font-medium text-white mb-1.5">{visits.isError?'Visitor statistics temporarily unavailable.':'Recorded browser visits · Rwanda time'}</p>
     <div className="grid grid-cols-2 gap-2 sm:gap-3">
      {[{label:'Total website visits',value:visits.data?.total,icon:Globe},{label:'Visits today',value:visits.data?.today,icon:CalendarDays}].map(item=><div key={item.label} className="flex flex-col items-center text-center gap-0.5 min-w-0"><item.icon size={17} className="text-emerald-300" aria-hidden="true"/><div className="font-heading text-lg sm:text-xl font-bold leading-tight tabular-nums break-words text-emerald-300"><Counter value={item.value} visible={visible} reduced={reduced}/></div><p className="text-[11px] sm:text-xs text-white leading-tight">{item.label}</p></div>)}
     </div>
    </div>
   </div>
  </div>
 </section>;
}

import { useEffect, useState, useRef } from 'react';
import { GraduationCap, Briefcase, HeartHandshake, Handshake, Globe, CalendarDays } from 'lucide-react';
import { useInView, useReducedMotion } from 'framer-motion';
import photoAward from '@/assets/photo-award.jpg';
import { useWebsiteVisits } from '@/hooks/useWebsiteVisits';

const targets = [
 {value:2400,suffix:'+',label:'Youth assessed',icon:GraduationCap,color:'text-amber-300'},
 {value:870,label:'Talents deployed',icon:Briefcase,color:'text-sky-300'},
 {value:undefined,label:'Lives impacted',icon:HeartHandshake,color:'text-emerald-300'},
 {value:34,label:'Partner organizations',icon:Handshake,color:'text-violet-300'},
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
 return <section ref={ref} id="impact" aria-labelledby="impact-title" className="relative overflow-hidden bg-slate-950 text-white">
  <div aria-hidden="true" className="absolute inset-0"><img src={photoAward} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover"/><div className="absolute inset-0 bg-slate-950/85"/></div>
  <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
   <header className="text-center mb-5"><p className="text-xs font-semibold uppercase tracking-widest text-amber-300 mb-2">Our reach &amp; impact</p><h2 id="impact-title" className="font-heading text-xl sm:text-3xl font-bold text-white">Growing Talent. Creating Opportunities.</h2><p className="text-sm text-white mt-2">Building Rwanda's talent economy through learning and innovation.</p></header>
   <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
    {targets.map(item=><article key={item.label} className="flex flex-col items-center text-center gap-2 p-3 sm:p-5 rounded-xl border border-white/20 bg-white/10 motion-safe:transition-colors hover:bg-white/15">
     <div className={'w-11 h-11 rounded-full bg-white/10 grid place-items-center '+item.color}><item.icon size={23} aria-hidden="true"/></div>
     <div className={'font-heading text-2xl sm:text-4xl font-bold tabular-nums '+item.color}><Counter value={item.value} suffix={item.suffix} visible={visible} reduced={reduced}/></div>
     <h3 className="text-sm font-semibold text-white">{item.label}</h3><p className="text-xs text-white">{item.value===undefined?'Figure pending':'Target'}</p>
    </article>)}
   </div>
   <p className="text-center text-xs text-white mt-3">Organizational targets — not verified achievements.</p>
   <div className="mt-5 pt-4 border-t border-white/20 flex flex-wrap items-center justify-center gap-x-12 gap-y-3">
    {[{label:'Total website visits',value:visits.data?.total,icon:Globe},{label:'Visits today',value:visits.data?.today,icon:CalendarDays}].map(item=><div key={item.label} className="flex items-center gap-3"><item.icon size={23} className="text-amber-300 shrink-0" aria-hidden="true"/><div><div className="font-heading text-xl sm:text-2xl font-bold tabular-nums text-amber-300"><Counter value={item.value} visible={visible} reduced={reduced}/></div><p className="text-xs sm:text-sm text-white">{item.label}</p></div></div>)}
   </div>
   <p className="text-center text-xs text-white mt-3">{visits.isError?'Visitor statistics temporarily unavailable.':'Recorded browser visits · Rwanda time'}</p>
  </div>
 </section>;
}

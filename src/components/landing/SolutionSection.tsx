import {useEffect,useRef,useState} from 'react';
import { Search, ClipboardCheck, UserPlus, BookOpen, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

const steps=[
 {icon:Search,title:'Explore your interests',desc:'Explore the ten development programs and consider the activities that match your interests. Compare program objectives and examples of project work before choosing a direction.'},
 {icon:ClipboardCheck,title:'Assess your starting point',desc:'Use the free Talent Index Score to reflect on potential, skill level, consistency and market relevance. The result offers a starting point for personal development, not a formal competency grade.'},
 {icon:UserPlus,title:'Enroll in available training',desc:'For available online training, create an account and request enrollment. BRAF reviews requests before granting access to private lessons. Where a fee applies, payment must be confirmed.'},
 {icon:BookOpen,title:'Learn and practice',desc:'Work through structured topics at your own pace, practice with relevant exercises and submit assignments for review. Use feedback to identify improvements and build confidence through repetition.'},
 {icon:Award,title:'Demonstrate your skills',desc:'Document completed work and demonstrate your ability through practical assignments. Digital Skills learners who meet the module completion requirements can become eligible for a BRAF completion certificate.'}
];
export default function SolutionSection(){
 const journey=useRef<HTMLOListElement>(null);
 const [revealed,setRevealed]=useState(false);
 useEffect(()=>{
  const node=journey.current;
  if(!node||typeof IntersectionObserver==='undefined'||typeof window.matchMedia!=='function'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){setRevealed(true);observer.disconnect();}
  },{threshold:0.12});
  observer.observe(node);
  return()=>observer.disconnect();
 },[]);
 return <section id="solution" className="py-6 sm:py-8 bg-card border-y border-border scroll-mt-16">
  <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
   <header><h2 className="font-heading text-xl sm:text-2xl font-bold">How BRAF works</h2><p className="text-sm text-black dark:text-foreground mt-1 public-prose">Talent development is a gradual process. BRAF helps visitors explore their interests, understand their starting point and identify practical steps toward learning and applying their abilities. The following stages explain how the platform supports that journey.</p></header>
   <style>{`
    @keyframes braf-journey-arrive{from{opacity:.55;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
    @keyframes braf-journey-icon{from{transform:scale(.86);background:#fef3c7}to{transform:scale(1);background:transparent}}
    @keyframes braf-journey-connect{from{transform:scaleX(0)}to{transform:scaleX(1)}}
    @media(prefers-reduced-motion:no-preference){
     .braf-journey-enter .braf-journey-card{animation:braf-journey-arrive 460ms cubic-bezier(.2,.7,.2,1) both}
     .braf-journey-enter .braf-journey-icon{animation:braf-journey-icon 620ms ease-out both;animation-delay:inherit}
     .braf-journey-enter .braf-journey-connector{animation:braf-journey-connect 300ms ease-out both;animation-delay:inherit}
    }
    @media(hover:hover) and (prefers-reduced-motion:no-preference){
     .braf-journey-card{transition:translate 180ms ease,box-shadow 180ms ease,border-color 180ms ease}
     .braf-journey-card:hover{translate:0 -3px;box-shadow:0 7px 18px rgba(16,36,64,.09)}
     .braf-journey-card .braf-journey-icon{transition:scale 180ms ease}
     .braf-journey-card:hover .braf-journey-icon{scale:1.12}
    }
   `}</style>
   <ol ref={journey} aria-label="Five stages of the BRAF learning journey" className={'grid sm:grid-cols-2 md:grid-cols-6 xl:grid-cols-5 gap-3 items-stretch '+(revealed?'braf-journey-enter':'')}>
    {steps.map((step,i)=><li key={step.title} style={{animationDelay:Math.min(i*110,440)+"ms"}} className="braf-journey-card relative rounded-lg border border-border hover:border-primary/30 bg-background p-4 flex flex-col gap-2 min-w-0 md:col-span-2 md:last:col-span-3 md:[&:nth-last-child(2)]:col-span-3 xl:col-span-1 xl:last:col-span-1 xl:[&:nth-last-child(2)]:col-span-1">{i<steps.length-1&&<span aria-hidden="true" className="braf-journey-connector hidden xl:block absolute w-3 h-px bg-amber-600/70 origin-left -right-[13px] top-7"/>}<div className="flex items-center justify-between"><span className="braf-journey-icon inline-flex items-center justify-center rounded-md text-primary" style={{animationDelay:Math.min(i*110,440)+"ms"}}><step.icon size={21} aria-hidden="true"/></span><span className="text-xs tabular-nums font-semibold text-muted-foreground">0{i+1}</span></div><h3 className="font-heading font-semibold text-sm xl:min-h-[2.5em]">{step.title}</h3><p className="text-sm leading-relaxed text-black dark:text-foreground public-prose">{step.desc}</p></li>)}
   </ol>
   <p className="text-xs leading-relaxed text-muted-foreground public-prose">Digital Skills currently offers online enrollment and structured learning. Other program pages describe their areas of development; ask BRAF about training availability. The self-assessment is not a verified qualification, and training does not guarantee employment.</p>
   <Link to="/programs?category=Digital+Skills" className="inline-flex text-sm text-primary font-semibold hover:underline">Explore available Digital Skills training</Link>
  </div>
 </section>;
}

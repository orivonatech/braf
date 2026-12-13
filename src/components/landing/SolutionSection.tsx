import {Search,ClipboardCheck,UserPlus,BookOpen,Award} from 'lucide-react';
import {Link} from 'react-router-dom';
const steps=[
 {icon:Search,title:'Explore your interests',desc:'Discover academic programs and talents. Compare your interests, learning goals and practical projects.'},
 {icon:ClipboardCheck,title:'Assess your starting point',desc:'Use the free Talent Index Score to reflect on your abilities and identify areas for development.'},
 {icon:UserPlus,title:'Enroll in available training',desc:'Register and request enrollment for available courses. Access follows approval and payment confirmation, where applicable.'},
 {icon:BookOpen,title:'Learn and practice',desc:'Study at your own pace, explore demonstrations, complete exercises and submit practical assignments for review.'},
 {icon:Award,title:'Demonstrate your skills',desc:'Build evidence of your abilities. Eligible Digital Skills learners can earn a BRAF completion certificate.'}
];
export default function SolutionSection(){
 return <section id="solution" className="py-6 sm:py-8 bg-card scroll-mt-16">
  <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 space-y-5">
   <header className="space-y-1"><h2 className="font-heading text-xl sm:text-2xl font-bold">How BRAF works</h2><p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">From discovering your interests to applying practical skills, BRAF supports your development through five stages.</p></header>
   <ol data-testid="learning-journey" aria-label="Five stages of the BRAF learning journey" className="braf-process grid grid-cols-1 lg:grid-cols-5 gap-0 lg:gap-5">
    {steps.map((step,i)=><li key={step.title} className="relative min-w-0 grid grid-cols-[44px_minmax(0,1fr)] gap-x-3 pb-5 last:pb-0 lg:flex lg:flex-col lg:items-center lg:text-center lg:gap-2 lg:pb-0">
     {i<steps.length-1&&<span aria-hidden="true" className="absolute left-[21px] top-11 bottom-0 w-px bg-amber-500/70 lg:left-[calc(50%+22px)] lg:top-[21px] lg:bottom-auto lg:w-[calc(100%+20px-44px)] lg:h-px"/>}
     <span className="relative z-10 w-11 h-11 rounded-full bg-[#102440] text-amber-300 flex items-center justify-center shrink-0"><step.icon size={21} strokeWidth={1.8} aria-hidden="true"/></span>
     <div className="min-w-0 space-y-1"><span className="block text-xs font-semibold text-amber-700 dark:text-amber-300 tabular-nums">STEP 0{i+1}</span><h3 className="font-heading font-semibold text-sm leading-snug">{step.title}</h3><p className="text-sm text-muted-foreground leading-relaxed text-left lg:text-center hyphens-none break-words">{step.desc}</p></div>
    </li>)}
   </ol>
   <div className="border-t border-border pt-3 flex flex-wrap items-center justify-between gap-3"><p className="text-xs leading-relaxed text-muted-foreground flex-1 min-w-[min(100%,260px)]">Online enrollment is currently available for Digital Skills. Talents require no enrollment. The self-assessment is not a verified qualification, and training does not guarantee employment.</p><Link to="/programs/digital-skills" className="inline-flex min-h-11 items-center text-sm text-primary font-semibold hover:underline">Explore available Digital Skills training</Link></div>
  </div>
 </section>;
}

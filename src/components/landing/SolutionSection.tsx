import { Search, ClipboardCheck, UserPlus, BookOpen, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

const steps=[
 {icon:Search,title:'Explore your interests',desc:'Browse the programs, compare learning goals and choose an area to develop.'},
 {icon:ClipboardCheck,title:'Assess your starting point',desc:'Use the free Talent Index Score self-assessment to reflect on your strengths and development needs.'},
 {icon:UserPlus,title:'Enroll in available training',desc:'Register, request enrollment and receive administrator approval. Paid programs require payment confirmation.'},
 {icon:BookOpen,title:'Learn and practice',desc:'Study individual topics, complete practice exercises and submit practical assignments for review.'},
 {icon:Award,title:'Demonstrate your skills',desc:'Build evidence of your work. In Digital Skills, passing all module assignments makes you eligible for a BRAF completion certificate.'}
];
export default function SolutionSection(){
 return <section id="solution" className="py-6 sm:py-8 bg-card border-y border-border scroll-mt-16">
  <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
   <header><h2 className="font-heading text-xl sm:text-2xl font-bold">How BRAF works</h2><p className="text-sm text-muted-foreground mt-1">From discovering potential to developing practical skills for future opportunities.</p></header>
   <ol className="grid sm:grid-cols-2 md:grid-cols-6 xl:grid-cols-5 gap-3 items-stretch">
    {steps.map((step,i)=><li key={step.title} className="rounded-lg border border-border bg-background p-4 flex flex-col gap-2 min-w-0 md:col-span-2 md:last:col-span-3 md:[&:nth-last-child(2)]:col-span-3 xl:col-span-1 xl:last:col-span-1 xl:[&:nth-last-child(2)]:col-span-1"><div className="flex items-center justify-between"><step.icon size={21} className="text-primary" aria-hidden="true"/><span className="text-xs tabular-nums font-semibold text-muted-foreground">0{i+1}</span></div><h3 className="font-heading font-semibold text-sm xl:min-h-[2.5em]">{step.title}</h3><p className="text-sm leading-relaxed text-muted-foreground">{step.desc}</p></li>)}
   </ol>
   <p className="text-xs leading-relaxed text-muted-foreground">Digital Skills currently offers online enrollment and structured learning. Other program pages describe their areas of development; ask BRAF about training availability. The self-assessment is not a verified qualification, and training does not guarantee employment.</p>
   <Link to="/programs?category=Digital+Skills" className="inline-flex text-sm text-primary font-semibold hover:underline">Explore available Digital Skills training</Link>
  </div>
 </section>;
}

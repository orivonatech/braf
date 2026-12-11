import { Search, ClipboardCheck, UserPlus, BookOpen, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

const steps=[
 {icon:Search,title:'Explore your interests',desc:'Explore the eleven development areas and consider the activities that match your interests. Compare program objectives and examples of project work before choosing a direction.'},
 {icon:ClipboardCheck,title:'Assess your starting point',desc:'Use the free Talent Index Score to reflect on potential, skill level, consistency and market relevance. The result offers a starting point for personal development, not a formal competency grade.'},
 {icon:UserPlus,title:'Enroll in available training',desc:'For available online training, create an account and request enrollment. BRAF reviews requests before granting access to private lessons. Where a fee applies, payment must be confirmed.'},
 {icon:BookOpen,title:'Learn and practice',desc:'Work through structured topics at your own pace, practice with relevant exercises and submit assignments for review. Use feedback to identify improvements and build confidence through repetition.'},
 {icon:Award,title:'Demonstrate your skills',desc:'Document completed work and demonstrate your ability through practical assignments. Digital Skills learners who meet the module completion requirements can become eligible for a BRAF completion certificate.'}
];
export default function SolutionSection(){
 return <section id="solution" className="py-6 sm:py-8 bg-card border-y border-border scroll-mt-16">
  <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
   <header><h2 className="font-heading text-xl sm:text-2xl font-bold">How BRAF works</h2><p className="text-sm text-muted-foreground mt-1 public-prose">Talent development is a gradual process. BRAF helps visitors explore their interests, understand their starting point and identify practical steps toward learning and applying their abilities. The following stages explain how the platform supports that journey.</p></header>
   <ol className="grid sm:grid-cols-2 md:grid-cols-6 xl:grid-cols-5 gap-3 items-stretch">
    {steps.map((step,i)=><li key={step.title} className="rounded-lg border border-border bg-background p-4 flex flex-col gap-2 min-w-0 md:col-span-2 md:last:col-span-3 md:[&:nth-last-child(2)]:col-span-3 xl:col-span-1 xl:last:col-span-1 xl:[&:nth-last-child(2)]:col-span-1"><div className="flex items-center justify-between"><step.icon size={21} className="text-primary" aria-hidden="true"/><span className="text-xs tabular-nums font-semibold text-muted-foreground">0{i+1}</span></div><h3 className="font-heading font-semibold text-sm xl:min-h-[2.5em]">{step.title}</h3><p className="text-sm leading-relaxed text-muted-foreground public-prose">{step.desc}</p></li>)}
   </ol>
   <p className="text-xs leading-relaxed text-muted-foreground public-prose">Digital Skills currently offers online enrollment and structured learning. Other program pages describe their areas of development; ask BRAF about training availability. The self-assessment is not a verified qualification, and training does not guarantee employment.</p>
   <Link to="/programs?category=Digital+Skills" className="inline-flex text-sm text-primary font-semibold hover:underline">Explore available Digital Skills training</Link>
  </div>
 </section>;
}

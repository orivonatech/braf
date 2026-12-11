import { Target, Eye, Lightbulb, ShieldCheck, Award, Users } from 'lucide-react';

const values=[
 {icon:Lightbulb,title:'Innovation'},
 {icon:ShieldCheck,title:'Integrity'},
 {icon:Award,title:'Excellence'},
 {icon:Users,title:'Inclusion'}
];

export default function FeaturesSection(){
 return <section id="features" aria-labelledby="about-braf-heading" className="py-6 sm:py-8 bg-card border-y border-border scroll-mt-16">
  <div className="mx-auto w-full max-w-[1048px] px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-7">
   <header className="max-w-3xl mx-auto text-center space-y-2">
    <p className="text-xs uppercase tracking-widest font-semibold text-amber-700">Who we are</p>
    <h2 id="about-braf-heading" className="font-heading font-bold text-xl sm:text-2xl leading-tight text-foreground">About BRAF Ltd</h2>
    <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">Discovering potential. Developing skills. Creating opportunities.</p>
   </header>
   <div className="w-full space-y-4 text-[15px] sm:text-[16px] leading-[1.75] text-black dark:text-foreground public-prose [hyphens:none] [overflow-wrap:break-word]">
    <p>BRAF Ltd is a youth-focused talent development initiative in Rwanda. Our purpose is to help young people recognize their abilities, develop practical knowledge and connect their interests with meaningful directions in education, work, entrepreneurship and community life. We believe that talent can be strengthened through consistent practice, constructive feedback and opportunities to apply what has been learned.</p>
    <p>Our approach brings together talent exploration, self-assessment and practical skills development across digital technology, science, creative arts, communication, business and sports. Through available training and published project work, we encourage young people to build confidence, demonstrate their abilities and take responsibility for their personal development. We also welcome collaboration with educators, employers and community organizations that share these objectives.</p>
   </div>
   <div className="grid md:grid-cols-2 gap-4 items-stretch">
    <section aria-labelledby="mission-heading" className="rounded-[10px] bg-[#111827] text-white p-5 sm:p-6 flex flex-col items-start gap-3 min-w-0">
     <div className="flex items-center gap-3"><div className="w-10 h-10 shrink-0 rounded-lg bg-[#F59E0B] text-[#111827] grid place-items-center"><Target size={22} aria-hidden="true"/></div>
     <h3 id="mission-heading" className="font-heading font-bold text-lg text-white">Our Mission</h3></div>
     <span aria-hidden="true" className="h-0.5 w-10 rounded-full bg-[#F59E0B]"/>
     <p className="text-[15px] sm:text-[16px] leading-[1.7] text-white public-prose [hyphens:none] [overflow-wrap:break-word] w-full">To empower young people to discover, develop and apply their talents through quality learning, practical experience and meaningful opportunities.</p>
     <p className="text-[15px] sm:text-[16px] leading-[1.7] text-white public-prose [hyphens:none] [overflow-wrap:break-word] w-full">We aim to make learning relevant to everyday challenges, encourage responsible innovation and help young people build the confidence to pursue their chosen paths.</p>
    </section>
    <section aria-labelledby="vision-heading" className="rounded-[10px] border border-amber-200 bg-[#FFF7E6] text-[#111827] p-5 sm:p-6 flex flex-col items-start gap-3 min-w-0">
     <div className="flex items-center gap-3"><div className="w-10 h-10 shrink-0 rounded-lg bg-[#111827] text-[#FBBF24] grid place-items-center"><Eye size={22} aria-hidden="true"/></div>
     <h3 id="vision-heading" className="font-heading font-bold text-lg text-[#111827]">Our Vision</h3></div>
     <span aria-hidden="true" className="h-0.5 w-10 rounded-full bg-[#F59E0B]"/>
     <p className="text-[15px] sm:text-[16px] leading-[1.7] text-black public-prose [hyphens:none] [overflow-wrap:break-word] w-full">A future where every young person can unlock their potential, become innovative and contribute meaningfully to Rwanda's social and economic development.</p>
     <p className="text-[15px] sm:text-[16px] leading-[1.7] text-black public-prose [hyphens:none] [overflow-wrap:break-word] w-full">We envision a generation that values lifelong learning, creativity, collaboration and the responsible use of knowledge to improve its communities.</p>
    </section>
   </div>
   <div className="border-t border-border pt-5">
    <h3 className="font-heading font-semibold text-base text-center text-foreground mb-4">Our Core Values</h3>
    <ul className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-3 max-w-3xl mx-auto">
     {values.map(item=><li key={item.title} className="flex flex-col items-center text-center gap-1.5 min-w-0"><item.icon size={22} className="text-amber-700" aria-hidden="true"/><span className="text-sm font-semibold text-foreground">{item.title}</span></li>)}
    </ul>
   </div>
  </div>
 </section>;
}

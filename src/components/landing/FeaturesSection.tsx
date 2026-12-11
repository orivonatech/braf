import { Target, Eye, Lightbulb, ShieldCheck, Award, Users } from 'lucide-react';

const values=[
 {icon:Lightbulb,title:'Innovation'},
 {icon:ShieldCheck,title:'Integrity'},
 {icon:Award,title:'Excellence'},
 {icon:Users,title:'Inclusion'}
];

export default function FeaturesSection(){
 return <section id="features" aria-labelledby="about-braf-heading" className="py-6 sm:py-8 lg:py-10 bg-card border-y border-border scroll-mt-16">
  <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-6">
   <header className="max-w-3xl mx-auto text-center space-y-2">
    <p className="text-xs uppercase tracking-widest font-semibold text-amber-700">Who we are</p>
    <h2 id="about-braf-heading" className="font-heading font-bold text-xl sm:text-3xl text-foreground">About BRAF Ltd</h2>
    <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">Discovering potential, developing practical skills and preparing Rwanda's youth for future opportunities.</p>
   </header>
   <div className="grid sm:grid-cols-2 gap-3 sm:gap-4 items-stretch">
    <section aria-labelledby="mission-heading" className="rounded-xl bg-[#111827] text-white p-4 sm:p-6 flex flex-col items-start gap-3 min-w-0">
     <div className="w-11 h-11 rounded-lg bg-[#F59E0B] text-[#111827] grid place-items-center"><Target size={25} aria-hidden="true"/></div>
     <h3 id="mission-heading" className="font-heading font-bold text-lg sm:text-xl text-white">Our Mission</h3>
     <span aria-hidden="true" className="h-0.5 w-10 rounded-full bg-[#F59E0B]"/>
     <p className="text-sm sm:text-base leading-relaxed text-white">To empower young people to discover, develop and apply their talents through quality learning, practical experience and meaningful opportunities.</p>
    </section>
    <section aria-labelledby="vision-heading" className="rounded-xl border border-amber-200 bg-[#FFF7E6] text-[#111827] p-4 sm:p-6 flex flex-col items-start gap-3 min-w-0">
     <div className="w-11 h-11 rounded-lg bg-[#111827] text-[#FBBF24] grid place-items-center"><Eye size={25} aria-hidden="true"/></div>
     <h3 id="vision-heading" className="font-heading font-bold text-lg sm:text-xl text-[#111827]">Our Vision</h3>
     <span aria-hidden="true" className="h-0.5 w-10 rounded-full bg-[#F59E0B]"/>
     <p className="text-sm sm:text-base leading-relaxed text-[#1F2937]">A future where every young person can unlock their potential, become innovative and contribute meaningfully to Rwanda's social and economic development.</p>
    </section>
   </div>
   <div className="border-t border-border pt-4">
    <h3 className="font-heading font-semibold text-base text-center text-foreground mb-4">Our Core Values</h3>
    <ul className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-4 max-w-3xl mx-auto">
     {values.map(item=><li key={item.title} className="flex flex-col items-center text-center gap-2 min-w-0"><item.icon size={26} className="text-amber-700" aria-hidden="true"/><span className="text-sm font-semibold text-foreground">{item.title}</span></li>)}
    </ul>
   </div>
  </div>
 </section>;
}

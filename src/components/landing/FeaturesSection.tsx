import { Target, Lightbulb, HandHeart, BookOpen } from 'lucide-react';
const objectives=[
 {icon:Target,title:'Talent identification',desc:'Help young people identify interests, strengths and areas for improvement.'},
 {icon:BookOpen,title:'Practical development',desc:'Encourage structured learning, hands-on practice and responsible use of technology.'},
 {icon:Lightbulb,title:'Innovation and opportunity',desc:'Promote problem-solving, creativity, entrepreneurship and preparation for future work.'},
 {icon:HandHeart,title:'Responsible growth',desc:'Support inclusive learning, continuous improvement and honest evidence of achievement.'}
];
export default function FeaturesSection(){
 return <section id="features" className="py-6 sm:py-8 bg-card border-y border-border scroll-mt-16">
  <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
   <header className="max-w-3xl space-y-2"><h2 className="font-heading font-bold text-xl sm:text-2xl">About BRAF Ltd</h2><p className="text-sm leading-relaxed text-muted-foreground">BRAF Ltd is a youth talent development initiative in Rwanda focused on identifying potential, developing practical skills and preparing young people for opportunities in work, business and creative fields.</p></header>
   <div className="grid sm:grid-cols-2 gap-3">
    <section className="rounded-lg border border-border bg-background p-4"><h3 className="font-heading font-semibold mb-2">Our mission</h3><p className="text-sm leading-relaxed text-muted-foreground">To help young people discover their abilities and develop useful skills through assessment, learning and practical experience.</p></section>
    <section className="rounded-lg border border-border bg-background p-4"><h3 className="font-heading font-semibold mb-2">Our vision</h3><p className="text-sm leading-relaxed text-muted-foreground">A Rwanda where young people can recognize their potential, grow their capabilities and contribute meaningfully to their communities and the economy.</p></section>
   </div>
   <h3 className="font-heading font-semibold text-base">Our focus areas</h3>
   <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">{objectives.map(o=><section key={o.title} className="space-y-1.5 p-3 border rounded-lg bg-background"><o.icon size={20} className="text-primary" aria-hidden="true"/><h4 className="text-sm font-semibold">{o.title}</h4><p className="text-sm leading-relaxed text-muted-foreground">{o.desc}</p></section>)}</div>
  </div>
 </section>;
}

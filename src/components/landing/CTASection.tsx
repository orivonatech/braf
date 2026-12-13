import { Handshake, Briefcase, GraduationCap, Users, Mail } from 'lucide-react';
import { useSiteSettings, defaultSiteSettings } from '@/hooks/useSiteSettings';
const opportunities=[
 {icon:GraduationCap,title:'Educators and trainers',desc:'Explore collaboration on relevant learning materials, practical assignments, training methods and mentorship. Together, we can identify ways to make learning more accessible, purposeful and connected to everyday needs.'},
 {icon:Briefcase,title:'Employers and businesses',desc:'Share insights into workplace expectations, business challenges and emerging skills needs. Discuss possible project briefs, career guidance and work experience arrangements, subject to mutual agreement.'},
 {icon:Users,title:'Community and development partners',desc:'Discuss community-based learning initiatives, access to development resources and support for young innovators. We welcome proposals that promote inclusion, responsible growth and sustainable opportunities for youth.'}
];
export default function CTASection(){
 const {data=defaultSiteSettings}=useSiteSettings();
 return <section id="partnerships" className="py-6 sm:py-8 bg-background scroll-mt-16">
  <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
   <header className="flex items-start gap-2"><Handshake size={22} className="shrink-0 text-primary mt-1" aria-hidden="true"/><div><h2 className="font-heading font-bold text-xl sm:text-2xl">Partner with BRAF</h2><p className="text-sm text-muted-foreground mt-1 public-prose">Meaningful talent development benefits from cooperation between learners, educators, businesses and communities. BRAF welcomes discussions with organizations and individuals who want to help young people strengthen practical skills, explore innovation and prepare for future opportunities.</p></div></header>
   <div className="grid md:grid-cols-3 gap-4 md:gap-6">{opportunities.map(o=><article key={o.title} className="border-l-2 border-amber-500 pl-3 space-y-2 min-w-0"><div className="flex items-center gap-2"><o.icon size={20} className="text-primary shrink-0" aria-hidden="true"/><h3 className="font-heading font-semibold text-sm">{o.title}</h3></div><p className="text-sm leading-relaxed text-muted-foreground text-left hyphens-none">{o.desc}</p></article>)}</div>
   <p className="text-sm leading-relaxed text-muted-foreground public-prose">To begin a conversation, tell us about your organization, the area of development you are interested in and the kind of collaboration you would like to explore. Specific activities, responsibilities and timelines can be discussed together.</p>
   <a href={'mailto:'+data.contact_email+'?subject='+encodeURIComponent('BRAF partnership inquiry')} className="inline-flex items-center gap-2 rounded-md bg-accent text-accent-foreground px-4 min-h-11 font-semibold text-sm hover:opacity-90"><Mail size={16}/>Discuss a partnership</a>
  </div>
 </section>;
}

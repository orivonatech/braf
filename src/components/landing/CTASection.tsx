import { Handshake, Briefcase, GraduationCap, Users, Mail } from 'lucide-react';
import { useSiteSettings, defaultSiteSettings } from '@/hooks/useSiteSettings';
const opportunities=[
 {icon:GraduationCap,title:'Educators and trainers',desc:'Discuss curriculum development, mentorship and practical learning activities.'},
 {icon:Briefcase,title:'Employers and businesses',desc:'Explore collaboration on workplace skills, project briefs and potential work experience.'},
 {icon:Users,title:'Community and development partners',desc:'Discuss initiatives that expand access to learning and youth development.'}
];
export default function CTASection(){
 const {data=defaultSiteSettings}=useSiteSettings();
 return <section id="partnerships" className="py-6 sm:py-8 bg-background scroll-mt-16">
  <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
   <header className="flex items-start gap-2"><Handshake size={22} className="shrink-0 text-primary mt-1" aria-hidden="true"/><div><h2 className="font-heading font-bold text-xl sm:text-2xl">Partner with BRAF</h2><p className="text-sm text-muted-foreground mt-1">We welcome conversations with organizations and individuals interested in supporting youth talent development.</p></div></header>
   <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{opportunities.map(o=><article key={o.title} className="rounded-lg border border-border bg-card p-4 space-y-2 min-w-0"><o.icon size={20} className="text-primary" aria-hidden="true"/><h3 className="font-heading font-semibold text-sm">{o.title}</h3><p className="text-sm leading-relaxed text-muted-foreground">{o.desc}</p></article>)}</div>
   <a href={'mailto:'+data.contact_email+'?subject='+encodeURIComponent('BRAF partnership inquiry')} className="inline-flex items-center gap-2 rounded-md bg-accent text-accent-foreground px-4 min-h-11 font-semibold text-sm hover:opacity-90"><Mail size={16}/>Discuss a partnership</a>
  </div>
 </section>;
}

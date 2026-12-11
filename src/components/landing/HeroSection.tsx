import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardCheck } from 'lucide-react';
import heroBg from '@/assets/hero-bg.jpg';
import { useSiteSettings, defaultSiteSettings } from '@/hooks/useSiteSettings';

export default function HeroSection() {
 const {data=defaultSiteSettings}=useSiteSettings();
 return <section id="home" className="relative overflow-hidden bg-slate-900 text-white scroll-mt-16">
   <div className="absolute inset-0" aria-hidden="true">
     <img src={heroBg} alt="" fetchPriority="high" className="w-full h-full object-cover"/>
     <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/90 to-slate-900/65"/>
   </div>
   <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 sm:pt-32 sm:pb-16 lg:pt-36 lg:pb-20 relative">
     <div className="max-w-3xl space-y-4">
       <p className="text-sm font-semibold text-amber-300">Youth talent development · Rwanda</p>
       <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight break-words">{data.hero_title}</h1>
       <p className="text-base sm:text-lg leading-relaxed text-slate-100 max-w-2xl break-words">{data.hero_description}</p>
       <p className="text-sm leading-relaxed text-slate-200 max-w-2xl">Explore our programs, discover your strengths through a free self-assessment, and enroll in available training to build practical skills.</p>
       <div className="flex flex-wrap gap-3 pt-2">
         <Link to="/programs" className="inline-flex items-center gap-2 bg-accent text-accent-foreground font-semibold rounded-md px-4 min-h-11 hover:opacity-90">Explore programs<ArrowRight size={17}/></Link>
         <a href="#assessment" className="inline-flex items-center gap-2 rounded-md border border-white/50 px-4 min-h-11 font-semibold hover:bg-white/10"><ClipboardCheck size={17}/>Try free assessment</a>
       </div>
     </div>
   </div>
 </section>;
}

import { useState } from 'react';
import TalentDirectory from '@/components/landing/TalentDirectory';
import ProgramNavigation from '@/components/landing/ProgramNavigation';
import ProgramOverview from '@/components/landing/ProgramOverview';
import {useArticleCatalog} from '@/hooks/useArticleCatalog';
import TrainingCurriculum from '@/components/landing/TrainingCurriculum';
import ProgramContentCard from '@/components/landing/ProgramContentCard';
import { useProgramSettings } from '@/hooks/useProgramSettings';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import { ACADEMIC_CATEGORIES as CATEGORIES, programLink, type ProgramCategory } from '@/lib/programLinks';

export default function ProgramsSection() {
 const settings=useProgramSettings();
 const [activeCategory,setActiveCategory]=useState<ProgramCategory>(CATEGORIES[0]);
 const query=useArticleCatalog(activeCategory,'','newest',1);
 const articles=query.data?.items??[];
 return <section id="programs" className="py-6 sm:py-8 bg-background program-catalog">
  <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6">
   <div className="flex flex-wrap justify-between items-center gap-3 mb-3"><div><h2 className="font-heading font-bold text-xl sm:text-2xl text-foreground">Academic programs</h2><p className="mt-1 text-sm text-muted-foreground">Explore {CATEGORIES.length} academic and skills development areas.</p></div><Link to="/programs" className="text-sm font-semibold text-primary hover:underline inline-flex gap-1 items-center">View all programs<ArrowRight size={15}/></Link></div>
   <div className="grid lg:grid-cols-[220px_minmax(0,1fr)] gap-3 items-start">
    <ProgramNavigation active={activeCategory} onSelect={category=>{if(category!=='all')setActiveCategory(category);}} name={settings.name} includeAll={false}/>
    <div className="min-w-0 space-y-3">
     <ProgramOverview category={activeCategory} settings={settings}/>
     {activeCategory==='Digital Skills'&&<TrainingCurriculum compact/>}
     {query.isError?<p role="alert" className="text-sm text-muted-foreground">Unable to load articles. <button onClick={()=>query.refetch()} className="underline font-medium">Retry</button></p>:articles.length>0&&<section aria-label={settings.name(activeCategory)+' articles'} className="space-y-2"><h3 className="font-heading text-lg font-semibold">{settings.name(activeCategory)} Articles</h3><div className="grid grid-cols-1 xl:grid-cols-2 gap-3 auto-rows-fr">{articles.slice(0,6).map(item=><ProgramContentCard key={item.id} item={item} categoryName={settings.name(activeCategory)}/>)}</div></section>}
     <Link to={programLink(activeCategory)} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Explore {settings.name(activeCategory)}<ArrowRight size={15}/></Link>
    </div>
   </div>
   <section id="talents" className="mt-6 space-y-3 scroll-mt-20"><div className="flex flex-wrap justify-between items-center gap-2"><div><h2 className="font-heading font-bold text-xl sm:text-2xl">Talents</h2><p className="text-sm text-muted-foreground">Discover practical talent development. No enrollment required.</p></div><Link to="/talents" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">View all talents <ArrowRight size={15} aria-hidden="true"/></Link></div><TalentDirectory/></section>
  </div>
 </section>;
}

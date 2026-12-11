import { useState } from 'react';
import ProgramNavigation from '@/components/landing/ProgramNavigation';
import ProgramOverview from '@/components/landing/ProgramOverview';
import {useArticleCatalog} from '@/hooks/useArticleCatalog';
import TrainingCurriculum from '@/components/landing/TrainingCurriculum';
import ProgramContentCard from '@/components/landing/ProgramContentCard';
import { ProgramProjects } from '@/components/landing/ProjectsSection';
import { useProgramSettings } from '@/hooks/useProgramSettings';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import { PROGRAM_CATEGORIES as CATEGORIES, programLink, type ProgramCategory } from '@/lib/programLinks';

export default function ProgramsSection() {
 const settings=useProgramSettings();
 const [activeCategory,setActiveCategory]=useState<ProgramCategory>(CATEGORIES[0]);
 const query=useArticleCatalog(activeCategory,'','newest',1);
 const articles=query.data?.items??[];
 return <section id="programs" className="public-section bg-background program-catalog">
  <div className="container mx-auto px-4 sm:px-6 lg:px-8">
   <div className="flex flex-wrap justify-between items-center gap-3 mb-4"><div><h2 className="font-heading font-bold text-2xl sm:text-3xl text-foreground">Our programs</h2><p className="mt-1 text-sm text-muted-foreground">Explore {CATEGORIES.length} talent development programs.</p></div><Link to="/programs" className="text-sm font-semibold text-primary hover:underline inline-flex gap-1 items-center">View all programs<ArrowRight size={15}/></Link></div>
   <div className="grid lg:grid-cols-[248px_minmax(0,1fr)] xl:grid-cols-[264px_minmax(0,1fr)] gap-4 lg:gap-5 items-start">
    <ProgramNavigation active={activeCategory} onSelect={category=>{if(category!=='all')setActiveCategory(category);}} name={settings.name} includeAll={false}/>
    <div className="min-w-0 space-y-4">
     <ProgramOverview category={activeCategory} settings={settings}/>
     {activeCategory==='Digital Skills'&&<TrainingCurriculum compact/>}
     <ProgramProjects category={activeCategory} name={settings.name(activeCategory)}/>
     {query.isError?<p role="alert" className="text-sm text-muted-foreground">Unable to load articles. <button onClick={()=>query.refetch()} className="underline font-medium">Retry</button></p>:articles.length>0&&<section aria-label={settings.name(activeCategory)+' articles'} className="space-y-2"><h3 className="font-heading text-lg font-semibold">{settings.name(activeCategory)} Articles</h3><div className="grid grid-cols-1 xl:grid-cols-2 gap-3 auto-rows-fr">{articles.slice(0,6).map(item=><ProgramContentCard key={item.id} item={item} categoryName={settings.name(activeCategory)}/>)}</div></section>}
     <Link to={programLink(activeCategory)} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Explore {settings.name(activeCategory)}<ArrowRight size={15}/></Link>
    </div>
   </div>
  </div>
 </section>;
}

import TalentDirectory from '@/components/landing/TalentDirectory';
import AcademicDirectory from '@/components/landing/AcademicDirectory';
import {useProgramSettings} from '@/hooks/useProgramSettings';
export default function ProgramsSection(){
 const settings=useProgramSettings();
 return <section id="programs" className="py-6 sm:py-8 bg-card program-catalog scroll-mt-16">
  <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
   <header><h2 className="font-heading font-bold text-xl sm:text-2xl">Academic programs</h2><p className="mt-1 text-sm text-muted-foreground italic">Practical learning for personal and professional development.</p></header>
   <AcademicDirectory settings={settings}/>
   <section id="talents" className="border-t border-border pt-5 mt-5 space-y-3 scroll-mt-20"><header><h2 className="font-heading font-bold text-xl sm:text-2xl">Talents</h2><p className="text-sm text-muted-foreground italic">Discover practical talent development. No enrollment required.</p></header><TalentDirectory/></section>
  </div>
 </section>;
}

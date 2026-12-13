import ProgramIcon from '@/components/landing/ProgramIcon';
import {Link} from 'react-router-dom';
import {ACADEMIC_CATEGORIES,programLink} from '@/lib/programLinks';
import {useProgramSettings} from '@/hooks/useProgramSettings';

const academicPresentation={
 'Digital Skills':{summary:'Computer literacy, office applications, internet skills and digital productivity.'},
 'Website Development':{summary:'Web design, programming, responsive layouts and practical website projects.'},
 'Languages':{summary:'Communication, language proficiency and confident public speaking.'},
 'Photography':{summary:'Camera techniques, composition, lighting and visual storytelling.'},
 'Videography':{summary:'Video production, editing, audio and creative content development.'},
 'Business / Financial Literacy':{summary:'Entrepreneurship, budgeting, business planning and financial management.'},
 'Coaching & Refereeing':{summary:'Leadership, coaching, sports officiating and fair competition.'},
};
export default function AcademicDirectory({settings}:{settings:ReturnType<typeof useProgramSettings>}){
 return <section aria-labelledby="academic-directory-heading" className="space-y-3">
  <h2 id="academic-directory-heading" className="sr-only">All academic programs</h2>
  <div data-testid="academic-program-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
   {ACADEMIC_CATEGORIES.map(category=>{
    const {summary}=academicPresentation[category];
    return <Link key={category} to={programLink(category)} className="group flex flex-col min-w-0 h-full gap-2.5 rounded-[8px] border border-border bg-card p-4 motion-safe:transition-[border-color,box-shadow] hover:border-primary/50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
     <div data-testid="academic-card-heading" className="flex items-center gap-3 min-w-0"><ProgramIcon category={category} size="section"/><h3 className="min-w-0 font-heading font-semibold text-base leading-snug break-words text-foreground group-hover:text-primary">{settings.name(category)}</h3></div>
     <p className="text-sm leading-relaxed text-muted-foreground break-words">{summary}</p>
    </Link>;
   })}
  </div>
  <Link to="/resources" className="group flex items-center gap-3 min-w-0 rounded-[8px] border border-amber-200 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/30 p-4 hover:border-amber-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
   <ProgramIcon category="resources" size="section"/>
   <span className="min-w-0 flex-1"><span className="block font-heading font-semibold text-base text-foreground group-hover:text-primary">Free learning resources</span><span className="block text-sm text-muted-foreground mt-0.5">Explore practical guides and educational materials.</span></span>
  </Link>
 </section>;
}

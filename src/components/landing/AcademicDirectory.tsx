import ProgramIcon from '@/components/landing/ProgramIcon';
import {Link} from 'react-router-dom';
import EnrollNow from '@/components/landing/EnrollNow';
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
 return <section aria-label="All academic programs" className="space-y-4">
  <div data-testid="academic-program-grid" className="braf-open-directory grid sm:grid-cols-2 gap-x-8 gap-y-4 border-t border-border pt-4">
   {ACADEMIC_CATEGORIES.map(category=>{
    const {summary}=academicPresentation[category];
    return <article key={category} data-testid="academic-program-entry" className="flex items-start gap-3 min-w-0">
     <ProgramIcon category={category} size="section"/>
     <div className="min-w-0 space-y-1"><h3 className="font-heading font-semibold text-base leading-snug"><Link to={programLink(category)} className="inline-flex items-center min-h-9 text-foreground hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">{settings.name(category)}</Link></h3><p className="text-sm leading-relaxed text-muted-foreground break-words">{summary}</p></div>
    </article>;
   })}
   <article className="flex items-start gap-3 min-w-0"><ProgramIcon category="resources" size="section"/><div className="min-w-0 space-y-1"><h3 className="font-heading font-semibold text-base"><Link to="/resources" className="inline-flex items-center min-h-9 hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary rounded-sm">Free learning resources</Link></h3><p className="text-sm text-muted-foreground leading-relaxed">Explore practical guides and educational materials.</p></div></article>
  </div>
  <div className="braf-enrollment-band border-t border-border pt-4 flex flex-wrap items-center justify-between gap-3"><div className="min-w-0 flex-1"><h3 className="font-heading font-semibold text-lg">Begin your learning journey</h3><p className="text-sm text-muted-foreground">Online enrollment is currently available for Digital Skills.</p></div><EnrollNow/></div>
 </section>;
}

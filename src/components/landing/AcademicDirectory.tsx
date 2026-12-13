import {ArrowRight,Monitor,Code2,Languages,Camera,Video,Briefcase,Users,BookOpen} from 'lucide-react';
import {Link} from 'react-router-dom';
import {ACADEMIC_CATEGORIES,programLink} from '@/lib/programLinks';
import {useProgramSettings} from '@/hooks/useProgramSettings';

const academicPresentation={
 'Digital Skills':{icon:Monitor,summary:'Computer literacy, office applications, internet skills and digital productivity.'},
 'Website Development':{icon:Code2,summary:'Web design, programming, responsive layouts and practical website projects.'},
 'Languages':{icon:Languages,summary:'Communication, language proficiency and confident public speaking.'},
 'Photography':{icon:Camera,summary:'Camera techniques, composition, lighting and visual storytelling.'},
 'Videography':{icon:Video,summary:'Video production, editing, audio and creative content development.'},
 'Business / Financial Literacy':{icon:Briefcase,summary:'Entrepreneurship, budgeting, business planning and financial management.'},
 'Coaching & Refereeing':{icon:Users,summary:'Leadership, coaching, sports officiating and fair competition.'},
};
export default function AcademicDirectory({settings}:{settings:ReturnType<typeof useProgramSettings>}){
 return <section aria-labelledby="academic-directory-heading" className="space-y-4">
  <h2 id="academic-directory-heading" className="sr-only">All academic programs</h2>
  <div data-testid="academic-program-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
   {ACADEMIC_CATEGORIES.map(category=>{
    const {icon:Icon,summary}=academicPresentation[category];
    return <Link key={category} to={programLink(category)} className="group flex flex-col min-w-0 h-full gap-3 rounded-lg border border-border bg-card p-4 sm:p-5 motion-safe:transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
     <span className="inline-flex w-11 h-11 items-center justify-center rounded-md bg-accent/15 text-foreground"><Icon size={23} strokeWidth={1.7} aria-hidden="true"/></span>
     <h3 className="font-heading font-semibold text-base leading-snug break-words text-foreground">{settings.name(category)}</h3>
     <p className="text-sm leading-relaxed text-muted-foreground break-words">{summary}</p>
     <span className="mt-auto pt-1 flex items-center justify-between gap-2 text-sm font-semibold text-primary">Explore program<ArrowRight size={17} className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden="true"/></span>
    </Link>;
   })}
  </div>
  <Link to="/resources" className="group flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-4 sm:p-5 hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
   <span className="inline-flex w-11 h-11 shrink-0 items-center justify-center rounded-md bg-accent/15 text-foreground"><BookOpen size={23} strokeWidth={1.7} aria-hidden="true"/></span>
   <span className="min-w-0 flex-1"><span className="block font-heading font-semibold text-base text-foreground">Free learning resources</span><span className="block text-sm text-muted-foreground mt-1">Explore practical guides and educational materials.</span></span>
   <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">Explore free learning resources<ArrowRight size={17} aria-hidden="true"/></span>
  </Link>
 </section>;
}

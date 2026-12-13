import ProgramIcon from '@/components/landing/ProgramIcon';
import {Link} from 'react-router-dom';
import {useCourseAvailability} from '@/hooks/useCourseAvailability';
import EnrollNow from '@/components/landing/EnrollNow';
import {ACADEMIC_CATEGORIES,programLink} from '@/lib/programLinks';
import {useProgramSettings} from '@/hooks/useProgramSettings';

const academicPresentation={
 'Digital Skills':{summary:'Develop essential computer skills, including Microsoft Office, internet research, artificial intelligence and digital communication. Gain practical knowledge to improve productivity, support your education and prepare for employment or entrepreneurship.'},
 'Website Development':{summary:'Explore website design, programming and responsive development. Learn how modern websites are structured, developed and maintained while building practical skills for creating professional digital solutions.'},
 'Languages':{summary:'Strengthen your language proficiency, communication and public speaking abilities. Develop confidence in expressing ideas clearly across educational, professional and social environments.'},
 'Photography':{summary:'Explore camera operation, lighting, composition and image editing. Develop creative and technical abilities to capture meaningful photographs and communicate stories through professional visual content.'},
 'Videography':{summary:'Discover video production, filming techniques, audio recording and editing. Develop storytelling abilities for creating engaging educational, promotional and professional multimedia content.'},
 'Business / Financial Literacy':{summary:'Develop an understanding of entrepreneurship, budgeting, financial planning and business management. Build the knowledge needed to make responsible financial decisions and explore sustainable business opportunities.'},
 'Coaching & Refereeing':{summary:'Explore sports leadership, coaching methods, competition rules and professional officiating. Develop communication, discipline and decision-making skills that promote fair competition and effective athlete development.'},
};
export default function AcademicDirectory({settings}:{settings:ReturnType<typeof useProgramSettings>}){
 const web=useCourseAvailability("Website Development");
 return <section aria-label="All academic programs" className="space-y-4">
  <div data-testid="academic-program-grid" className="braf-open-directory grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-7 sm:gap-y-8 border-t border-border pt-4">
   {ACADEMIC_CATEGORIES.map(category=>{
    const {summary}=academicPresentation[category];
    return <article key={category} data-testid="academic-program-entry" className="flex flex-col items-center text-center gap-3 min-w-0">
     <ProgramIcon category={category} size="academic"/>
     <div className="min-w-0 w-full space-y-1"><h3 className="font-heading font-semibold text-base leading-snug"><Link to={programLink(category)} className="inline-flex items-center justify-center min-h-7 text-foreground hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">{settings.name(category)}</Link></h3><p data-testid="academic-summary" className="text-sm leading-relaxed text-muted-foreground hyphens-none break-words text-center">{summary}</p></div>
    </article>;
   })}
   <article className="flex flex-col items-center text-center gap-3 min-w-0"><ProgramIcon category="resources" size="academic"/><div className="min-w-0 w-full space-y-1"><h3 className="font-heading font-semibold text-base"><Link to="/resources" className="inline-flex items-center justify-center min-h-7 hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary rounded-sm">Free learning resources</Link></h3><p data-testid="academic-summary" className="text-sm text-muted-foreground leading-relaxed hyphens-none break-words text-center">Access educational materials, practical guides and interactive learning exercises designed to support independent study, strengthen understanding and develop useful everyday skills.</p></div></article>
  </div>
  <div className="braf-enrollment-band border-t border-border pt-4 flex flex-wrap items-center justify-between gap-3"><div className="min-w-0 flex-1"><h3 className="font-heading font-semibold text-lg">Begin your learning journey</h3><p className="text-sm text-muted-foreground">{web.available?'Online enrollment is available for Digital Skills and Website Development.':'Online enrollment is currently available for Digital Skills.'}</p></div>{web.available?<Link className="btn-accent inline-flex" to="/enroll">Enroll now</Link>:<EnrollNow/>}</div>
 </section>;
}

import {ArrowRight} from 'lucide-react';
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
 const items=[...ACADEMIC_CATEGORIES.map(category=>({category,title:settings.name(category),to:programLink(category),summary:academicPresentation[category].summary})),{category:'resources' as const,title:'Free learning resources',to:'/resources',summary:'Access educational materials, practical guides and interactive learning exercises designed to support independent study, strengthen understanding and develop useful everyday skills.'}];
 return <section aria-label="All academic programs" className="space-y-5">
  <div data-testid="academic-program-grid" className="braf-open-directory academic-editorial-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6 border-t border-border pt-5">
   {items.map(item=><article key={item.category} data-testid={item.category==='resources'?undefined:'academic-program-entry'} className="min-w-0">
    <Link to={item.to} aria-label={item.title} className="academic-program-link group flex h-full min-w-0 flex-col items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
     <ProgramIcon category={item.category} size="academic"/>
     <h3 className="flex w-full items-center justify-center text-center font-heading font-semibold text-base leading-snug sm:min-h-[44px] text-foreground group-hover:text-amber-700 dark:group-hover:text-amber-300">{item.title}</h3>
     <p data-testid="academic-summary" className="w-full flex-1 text-sm leading-relaxed text-muted-foreground public-prose">{item.summary}</p>
     <span aria-hidden="true" className="inline-flex items-center gap-1 text-sm font-semibold text-amber-800 dark:text-amber-300 mt-1 group-hover:underline">{item.category==='resources'?'Explore resources':'Explore program'}<ArrowRight size={15}/></span>
    </Link>
   </article>)}
  </div>
  <div className="braf-enrollment-band academic-enrollment-band border border-border flex flex-wrap items-center justify-between gap-3"><div className="min-w-0 flex-1"><h3 className="font-heading font-semibold text-lg">Begin your learning journey</h3><p className="text-sm text-muted-foreground">{web.available?'Online enrollment is available for Digital Skills and Website Development.':'Online enrollment is currently available for Digital Skills.'}</p></div>{web.available?<Link className="btn-accent inline-flex" to="/enroll">Enroll now</Link>:<EnrollNow/>}</div>
 </section>;
}

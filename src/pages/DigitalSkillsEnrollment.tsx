import {Link,useParams} from 'react-router-dom';
import {Helmet} from 'react-helmet-async';
import {ArrowLeft} from 'lucide-react';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import EnrollmentPanel from '@/components/learning/EnrollmentPanel';
import {useLearningAccess} from '@/hooks/useLearningAccess';
import {useCourseAvailability} from '@/hooks/useCourseAvailability';
import {enrollmentCourse,enrollmentPath} from '@/lib/enrollmentPricing';
import {programLink} from '@/lib/programLinks';
import {useProgramSettings} from '@/hooks/useProgramSettings';
export default function DigitalSkillsEnrollment(){
 const {course}=useParams();
 if(!course)return <ChooseCourse/>;
 const category=enrollmentCourse(course);
 return category?<CourseEnrollment category={category}/>:<main className="p-5"><h1>Course unavailable</h1><Link to="/programs" className="underline">Explore academic programs</Link></main>;
}
function CourseEnrollment({category}:{category:NonNullable<ReturnType<typeof enrollmentCourse>>}){
 const access=useLearningAccess(category),settings=useProgramSettings(),program=settings.find(category);
 return <div className="min-h-screen flex flex-col bg-background"><Helmet><title>{category+' enrollment | BRAF Ltd'}</title><meta name="robots" content="noindex"/></Helmet><Navbar/><main id="main-content" tabIndex={-1} className="public-motion public-page-entry flex-1 w-full max-w-xl mx-auto px-4 sm:px-6 public-inner-page pb-6 sm:pb-8 space-y-3"><Link to={programLink(category)} className="inline-flex gap-2 items-center text-sm text-primary"><ArrowLeft size={16}/>Back to program</Link><header className="space-y-1.5"><h1 className="font-heading text-2xl font-bold break-words">{program?.name??category}</h1><p className="text-sm text-muted-foreground leading-relaxed public-prose">{program?.description??'Develop practical skills through structured learning.'}</p></header><EnrollmentPanel category={category} access={access}/></main><Footer/></div>;
}

function ChooseCourse(){
 const web=useCourseAvailability('Website Development'),settings=useProgramSettings();
 return <div className="min-h-screen flex flex-col bg-background"><Helmet><title>Choose your course | BRAF Ltd</title><meta name="robots" content="noindex"/></Helmet><Navbar/><main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-xl mx-auto px-4 public-inner-page pb-8 space-y-4"><Link to="/programs" className="inline-flex gap-2 items-center text-sm text-primary"><ArrowLeft size={16}/>Back to academic programs</Link><h1 className="font-heading text-2xl font-bold">Choose your course</h1><p className="text-sm text-muted-foreground italic">Select a program to view enrollment requirements and start learning.</p><div className="divide-y border-y">{(['Digital Skills',...(web.available?['Website Development']:[])] as const).map(c=>{const category=c as 'Digital Skills'|'Website Development';return <article key={category} className="py-4 space-y-1"><h2 className="font-heading font-semibold"><Link className="text-primary hover:underline" to={enrollmentPath(category)}>{settings.name(category)}</Link></h2><p className="text-sm text-muted-foreground">{settings.find(category)?.description??'Explore the course and its enrollment requirements.'}</p></article>;})}</div>{web.loading&&<p role="status" className="text-sm">Checking additional course availability…</p>}{web.error&&<p role="alert" className="text-sm">Unable to check additional courses. <button onClick={()=>web.refetch()} className="underline">Retry</button></p>}</main><Footer/></div>;
}

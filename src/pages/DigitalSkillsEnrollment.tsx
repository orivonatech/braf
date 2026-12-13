import {Link} from 'react-router-dom';
import {Helmet} from 'react-helmet-async';
import {ArrowLeft} from 'lucide-react';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import EnrollmentPanel from '@/components/learning/EnrollmentPanel';
import {useLearningAccess} from '@/hooks/useLearningAccess';
import {useProgramSettings} from '@/hooks/useProgramSettings';
export default function DigitalSkillsEnrollment(){
 const access=useLearningAccess('Digital Skills'),settings=useProgramSettings(),program=settings.find('Digital Skills');
 return <div className="min-h-screen flex flex-col bg-background"><Helmet><title>Digital Skills enrollment | BRAF Ltd</title><meta name="robots" content="noindex"/></Helmet><Navbar/><main id="main-content" tabIndex={-1} className="public-motion public-page-entry flex-1 w-full max-w-xl mx-auto px-4 sm:px-6 public-inner-page pb-6 sm:pb-8 space-y-3"><Link to="/programs?category=Digital+Skills" className="inline-flex gap-2 items-center text-sm text-primary"><ArrowLeft size={16}/>Back to program</Link><header className="space-y-1.5"><h1 className="font-heading text-2xl font-bold break-words">{program?.name??'Digital Skills'}</h1><p className="text-sm text-muted-foreground leading-relaxed public-prose">{program?.description??'Learn practical digital skills for work and business.'}</p></header><EnrollmentPanel category="Digital Skills" access={access}/></main><Footer/></div>;
}

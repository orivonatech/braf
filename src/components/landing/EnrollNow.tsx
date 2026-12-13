import {Link} from 'react-router-dom';
import {GraduationCap} from 'lucide-react';
import {useProgramSettings} from '@/hooks/useProgramSettings';
import {enrollmentPath,enrollmentFeeLabel,type LearningCourse} from '@/lib/enrollmentPricing';
export default function EnrollNow({category='Digital Skills'}:{category?:LearningCourse}){
 const settings=useProgramSettings();
 const program=settings.find(category);
 return <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
  <div className="font-heading font-bold text-base text-foreground">{settings.isLoading?'Loading fee…':enrollmentFeeLabel(program?.fee_rwf)}</div>
  <Link to={enrollmentPath(category)} className="inline-flex items-center gap-2 bg-accent text-accent-foreground font-semibold text-sm rounded-md px-3 min-h-10 hover:opacity-90"><GraduationCap size={18} aria-hidden="true"/>Enroll Now</Link>
 </div>;
}

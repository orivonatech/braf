import {Link} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
import {useAuth} from '@/hooks/useAuth';
import {useProgramSettings} from '@/hooks/useProgramSettings';
import {digitalEnrollmentPath,enrollmentFeeLabel} from '@/lib/enrollmentPricing';
export default function EnrollNow(){
 const settings=useProgramSettings(),{user}=useAuth();
 const program=settings.find('Digital Skills');
 return <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
  <div className="font-heading font-bold text-lg text-foreground">{settings.isLoading?'Loading fee…':enrollmentFeeLabel(program?.fee_rwf)}</div>
  <Link to={digitalEnrollmentPath} className="btn-accent inline-flex items-center gap-2">Enroll now<ArrowRight size={16}/></Link>
  {user&&<Link className="text-sm font-medium text-primary hover:underline" to="/dashboard?tab=learning">My learning</Link>}
 </div>;
}

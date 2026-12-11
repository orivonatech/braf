import {Link} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
import {useAuth} from '@/hooks/useAuth';
import {useAdmin} from '@/hooks/useAdmin';
import {useProgramSettings} from '@/hooks/useProgramSettings';
import {digitalEnrollmentPath,enrollmentFeeLabel} from '@/lib/enrollmentPricing';
export default function EnrollNow(){
 const settings=useProgramSettings(),{user,loading}=useAuth();
 const role=useAdmin();
 const program=settings.find('Digital Skills');
 return <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
  <div className="font-heading font-bold text-base text-foreground">{settings.isLoading?'Loading fee…':enrollmentFeeLabel(program?.fee_rwf)}</div>
  <Link to={digitalEnrollmentPath} className="inline-flex items-center gap-2 bg-accent text-accent-foreground font-semibold text-sm rounded-md px-3 min-h-10 hover:opacity-90">Enroll now<ArrowRight size={16}/></Link>
  {user&&!loading&&!role.loading&&!role.isAdmin&&<Link className="text-sm font-medium text-primary hover:underline" to="/dashboard?tab=learning">My learning</Link>}
 </div>;
}

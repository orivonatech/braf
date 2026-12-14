import {Link} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {Award} from 'lucide-react';
import {useAuth} from '@/hooks/useAuth';
import {supabase} from '@/integrations/supabase/client';
export default function MyCertificates(){
 const {user}=useAuth();
 const q=useQuery({queryKey:['my-certificates',user?.id],enabled:!!user?.id,queryFn:async()=>{const {data,error}=await supabase.from('training_certificates').select('id,program_name,recipient_name,issued_at,revoked_at').eq('user_id',user!.id).order('issued_at',{ascending:false});if(error)throw error;return data??[];},staleTime:0,retry:false});
 return <main className="max-w-3xl mx-auto p-4 space-y-4"><Link to="/dashboard" className="text-sm underline">Dashboard</Link><h1 className="text-2xl font-bold">My Certificates</h1>{q.isLoading?<p>Loading certificates…</p>:q.isError?<p>Unable to load certificates. <button className="underline" onClick={()=>q.refetch()}>Retry</button></p>:!q.data?.length?<p>No certificates earned yet. Complete your course assessments to earn a certificate.</p>:q.data.map(c=><article key={c.id} className="rounded-lg border p-3 flex items-center flex-wrap gap-3"><Award className="text-amber-600"/><div className="flex-1 min-w-0"><h2 className="font-semibold">{c.program_name}</h2><p className="text-sm">{c.recipient_name}</p><p className="text-xs text-muted-foreground">{c.revoked_at?'Revoked':'Issued '+new Date(c.issued_at).toLocaleDateString('en-GB')}</p></div>{!c.revoked_at&&<Link className="btn-accent" to={'/learning/certificates/'+c.id}>View certificate</Link>}</article>)}</main>;
}

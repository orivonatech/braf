import {Link,useParams} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {Helmet} from 'react-helmet-async';
import {useAuth} from '@/hooks/useAuth';
import {supabase} from '@/integrations/supabase/client';
import {learningPath} from '@/lib/enrollmentPricing';
import {isProgramArticleId} from '@/lib/programLinks';
import {Award,Printer,ArrowLeft} from 'lucide-react';
export default function TrainingCertificate(){
 const {id}=useParams(),{user,loading}=useAuth(),valid=isProgramArticleId(id);
 const q=useQuery({queryKey:['braf-certificate',user?.id,id],enabled:!!user?.id&&valid,queryFn:async()=>{const {data,error}=await supabase.from('training_certificates').select('*').eq('id',id!).maybeSingle();if(error)throw error;return data;},staleTime:0,gcTime:0,retry:false});
 const certificate=q.data;
 return <main className="min-h-screen bg-background px-4 py-6 print:p-0 print:bg-white"><Helmet><title>BRAF completion certificate</title><meta name="robots" content="noindex,nofollow"/></Helmet>
 <div className="max-w-4xl mx-auto"><div className="flex justify-between gap-2 items-center mb-4 print:hidden"><Link to={certificate?learningPath(certificate.category):"/dashboard"} className="inline-flex items-center gap-2 text-sm font-semibold"><ArrowLeft size={16}/>Dashboard</Link>{certificate&&!certificate.revoked_at&&<button type="button" onClick={()=>window.print()} className="btn-accent inline-flex items-center gap-2"><Printer size={16}/>Print / Save PDF</button>}</div>
 {loading?<p>Checking access…</p>:!user?<p>Please <Link className="underline" to="/login">sign in</Link> to view your certificate.</p>:!valid?<p>Certificate unavailable.</p>:q.isLoading?<p role="status">Loading certificate…</p>:q.isError?<p role="alert">Unable to load certificate. <button className="underline" onClick={()=>q.refetch()}>Retry</button></p>:!certificate?<p>Certificate unavailable or access denied.</p>:certificate.revoked_at?<p role="alert">This certificate has been revoked.</p>:<article className="bg-white text-slate-900 border-4 border-double border-slate-800 p-6 sm:p-12 text-center space-y-6 print:border-4 print:break-inside-avoid">
 <div className="flex flex-col items-center gap-2"><Award size={50} className="text-amber-700"/><p className="font-bold tracking-widest text-xl">BRAF LTD</p></div><h1 className="font-heading text-3xl sm:text-4xl font-bold">Certificate of Completion</h1><p className="text-sm text-slate-800">This certifies that</p><h2 className="font-heading text-2xl sm:text-3xl font-bold break-words">{certificate.recipient_name}</h2><p>has successfully completed the approved practical requirements of</p><h3 className="text-xl font-bold">{certificate.program_name}</h3><p className="text-sm">{certificate.module_count} modules · Average practical grade {Number(certificate.average_score).toFixed(2)}%</p><p className="text-sm">Issued {new Date(certificate.issued_at).toLocaleDateString('en-GB',{timeZone:'Africa/Kigali',day:'numeric',month:'long',year:'numeric'})}</p><div className="border-t pt-4 text-xs text-slate-800 break-all">Certificate reference: {certificate.id}<p className="mt-2">Issued by BRAF Ltd for its internal training program. Not a claim of external accreditation.</p></div>
 </article>}</div></main>;
}

import {Link,useParams} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {Helmet} from 'react-helmet-async';
import {useAuth} from '@/hooks/useAuth';
import {supabase} from '@/integrations/supabase/client';
import {learningPath} from '@/lib/enrollmentPricing';
import {isProgramArticleId} from '@/lib/programLinks';
import logo from '@/assets/braf-logo.png';
import './certificate.css';
import {Award,Printer,ArrowLeft} from 'lucide-react';
export default function TrainingCertificate(){
 const {id}=useParams(),{user,loading}=useAuth(),valid=isProgramArticleId(id);
 const q=useQuery({queryKey:['braf-certificate',user?.id,id],enabled:!!user?.id&&valid,queryFn:async()=>{const {data,error}=await supabase.from('training_certificates').select('*').eq('id',id!).maybeSingle();if(error)throw error;return data;},staleTime:0,gcTime:0,retry:false});
 const certificate=q.data;
 return <main className="min-h-screen bg-background px-4 py-6 print:p-0 print:bg-white"><Helmet><title>BRAF completion certificate</title><meta name="robots" content="noindex,nofollow"/></Helmet>
 <div className="max-w-4xl mx-auto"><div className="flex justify-between gap-2 items-center mb-4 print:hidden"><Link to={certificate?learningPath(certificate.category):"/dashboard"} className="inline-flex items-center gap-2 text-sm font-semibold"><ArrowLeft size={16}/>Dashboard</Link>{certificate&&!certificate.revoked_at&&<button type="button" onClick={()=>window.print()} className="btn-accent inline-flex items-center gap-2"><Printer size={16}/>Print / Save PDF</button>}</div>
 {loading?<p>Checking access…</p>:!user?<p>Please <Link className="underline" to="/login">sign in</Link> to view your certificate.</p>:!valid?<p>Certificate unavailable.</p>:q.isLoading?<p role="status">Loading certificate…</p>:q.isError?<p role="alert">Unable to load certificate. <button className="underline" onClick={()=>q.refetch()}>Retry</button></p>:!certificate?<p>Certificate unavailable or access denied.</p>:certificate.revoked_at?<p role="alert">This certificate has been revoked.</p>:<article className="certificate-paper">
 <div className="certificate-inner">
 <div className="certificate-brand"><img src={logo} alt="BRAF Ltd"/><p>BRAF LTD</p><span>Talent Development &amp; Practical Learning</span></div>
 <div className="certificate-rule"/>
 <h1>Certificate of Completion</h1>
 <p className="certificate-intro">This certifies that</p>
 <h2>{certificate.recipient_name}</h2>
 <p>has successfully completed the approved practical requirements of</p>
 <h3>{certificate.program_name}</h3>
 <p className="certificate-results">{certificate.module_count} modules · Average practical grade {Number(certificate.average_score).toFixed(2)}%</p>
 <div className="certificate-bottom"><div><p>Issued by</p><strong>BRAF Ltd</strong></div><div className="certificate-seal"><Award size={38}/><span>COMPLETION</span></div><div><p>Issued</p><strong>{new Date(certificate.issued_at).toLocaleDateString('en-GB',{timeZone:'Africa/Kigali',day:'numeric',month:'long',year:'numeric'})}</strong></div></div>
 <div className="certificate-reference">Certificate reference: {certificate.id}<p><Link to={"/verify-certificate?ref="+certificate.id} className="underline">Verify at braf.vercel.app/verify-certificate</Link></p><p>Issued for BRAF Ltd's internal training program. Not a claim of external accreditation.</p></div>
 </div></article>}</div></main>;
}

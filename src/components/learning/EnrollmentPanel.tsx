import {useState,useRef} from 'react';
import {Link} from 'react-router-dom';
import {useQueryClient} from '@tanstack/react-query';
import {Clock,BookOpen} from 'lucide-react';
import {supabase} from '@/integrations/supabase/client';
import {useLearningAccess,enrollmentKey} from '@/hooks/useLearningAccess';
import {useProgramSettings} from '@/hooks/useProgramSettings';
import {enrollmentParam,enrollmentFeeLabel,isLearningCourse,learningPath} from '@/lib/enrollmentPricing';
import {useCourseAvailability} from '@/hooks/useCourseAvailability';
import {toast} from 'sonner';
export default function EnrollmentPanel({category,access}:{category:string;access:ReturnType<typeof useLearningAccess>}){
 const settings=useProgramSettings(),availability=useCourseAvailability(category);
 const program=settings.find(category),terms=access.terms;
 const fee=terms?.fee_rwf??program?.fee_rwf;
 const instructions=terms?terms.payment_instructions:program?.payment_instructions;
 const eligible=access.profile==='approved'||(access.profile==='pending'&&fee===0);
 const [saving,setSaving]=useState(false),lock=useRef(false),client=useQueryClient();
 async function request(){
  if(lock.current||!eligible||access.enrollment||!availability.available||!isLearningCourse(category)||fee===undefined)return;
  lock.current=true;setSaving(true);
  try{
   const {error}=await supabase.from('training_enrollments').insert({category});
   if(error&&error.code!=='23505')throw error;
   await client.invalidateQueries({queryKey:[...enrollmentKey,access.user?.id,category]});
   toast.success(fee===0?'Free enrollment activated.':'Enrollment request received.');
  }catch{toast.error('Unable to request enrollment. Please try again.');}finally{lock.current=false;setSaving(false);}
 }
 if(!isLearningCourse(category))return <p className="text-sm italic">Online enrollment is not available for this program.</p>;
 if(availability.loading)return <p role="status" className="text-sm">Checking course availability…</p>;
 if(availability.error)return <p role="alert" className="text-sm">Unable to check course availability. <button className="underline" onClick={()=>availability.refetch()}>Retry</button></p>;
 if(!availability.available)return <p className="text-sm italic">This course is being prepared. Online enrollment is not open yet.</p>;
 if(access.loading)return <p role="status" className="text-sm text-muted-foreground py-4">Checking enrollment…</p>;
 if(access.error)return <div role="alert" className="rounded-lg border p-4 text-sm">Unable to verify enrollment. <button type="button" className="underline" onClick={()=>access.refetch()}>Retry</button></div>;
 if(access.allowed)return <section className="rounded-lg border bg-card p-4 space-y-3"><p className="font-semibold">{access.isAdmin?'Administrator access':terms?.fee_rwf===0?'Free enrollment active':'Enrollment approved'}</p><Link className="btn-accent inline-flex" to={access.isAdmin?'/dashboard?tab=platform&section=modules':learningPath(category)}>{access.isAdmin?'Manage training':'Continue learning'}</Link></section>;
 return <section className="rounded-lg border border-border bg-card p-4 sm:p-5 space-y-3">
  <div className="flex gap-3 items-center"><span className="shrink-0 rounded-lg border bg-card p-2">{access.enrollment==='pending'?<Clock size={22}/>:<BookOpen size={22}/>}</span><div className="flex-1"><h2 className="font-heading font-bold text-lg">{access.enrollment==='pending'?'Enrollment pending':'Enroll now'}</h2><p className="text-sm text-muted-foreground">{category}</p></div><strong className="text-lg">{enrollmentFeeLabel(fee)}</strong></div>
  {!access.user?<><p className="text-sm">Register or sign in to enroll in this program.</p><div className="flex flex-wrap gap-2"><Link className="btn-accent" to={'/register?'+enrollmentParam(category)}>Register</Link><Link className="rounded-lg border px-3 py-2 text-sm font-semibold" to={'/login?'+enrollmentParam(category)}>Sign in</Link></div></>:!eligible?<><p className="text-sm">Your account must be approved for paid enrollment, or is not eligible for free enrollment.</p><Link to="/dashboard" className="text-sm font-semibold text-primary">Check account status</Link></>:access.enrollment==='pending'?<div className="space-y-2"><p role="status" className="text-sm">{fee&&fee>0?'Payment verification and enrollment approval are required.':'Your enrollment request is awaiting administrator approval.'}</p>{typeof fee==='number'&&fee>0&&instructions&&<div className="border rounded-md p-3 text-sm whitespace-pre-wrap break-words"><strong className="block mb-1">Payment instructions</strong>{instructions}<p className="mt-2 text-muted-foreground">Use only official payment details and keep your transaction reference. Your enrollment is not active until BRAF verifies the payment.</p></div>}</div>:access.enrollment==='rejected'||access.enrollment==='revoked'?<p className="text-sm">Your enrollment is not active. Contact BRAF for a review.</p>:<><p className="text-sm">{fee===undefined?'Enrollment fee is temporarily unavailable.':fee>0?'Request enrollment. Your confirmed fee and payment instructions will appear after your request. Check them before making payment.':'Enroll for free and start learning immediately. No administrator approval is required.'}</p><button type="button" disabled={saving||!availability.available||!isLearningCourse(category)||fee===undefined} onClick={request} className="btn-accent inline-flex gap-2 items-center disabled:opacity-50"><BookOpen size={16}/>{saving?'Enrolling…':fee===0?'Start learning':'Enroll now'}</button></>}
  {access.user&&eligible&&access.enrollment&&<button type="button" className="text-sm font-medium underline" onClick={()=>access.refetch()}>Check enrollment status</button>}
 </section>;
}

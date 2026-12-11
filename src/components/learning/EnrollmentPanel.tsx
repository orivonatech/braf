import {useState,useRef} from 'react';
import {Link} from 'react-router-dom';
import {useQueryClient} from '@tanstack/react-query';
import {LockKeyhole,Clock,BookOpen} from 'lucide-react';
import {supabase} from '@/integrations/supabase/client';
import {useLearningAccess,enrollmentKey} from '@/hooks/useLearningAccess';
import {toast} from 'sonner';
export default function EnrollmentPanel({category,access}:{category:string;access:ReturnType<typeof useLearningAccess>}){
 const [saving,setSaving]=useState(false),lock=useRef(false),client=useQueryClient();
 async function request(){
  if(lock.current||access.profile!=='approved'||access.enrollment||category!=='Digital Skills')return;
  lock.current=true;setSaving(true);
  try{
   const {error}=await supabase.from('training_enrollments').insert({category});
   if(error&&error.code!=='23505')throw error;
   await client.invalidateQueries({queryKey:[...enrollmentKey,access.user?.id,category]});
   toast.success('Enrollment request received.');
  }catch{toast.error('Unable to request enrollment. Please try again.');}finally{lock.current=false;setSaving(false);}
 }
 if(access.loading)return <p role="status" className="text-sm text-muted-foreground py-4">Checking learning access…</p>;
 if(access.error)return <div role="alert" className="rounded-lg border p-4 text-sm">Unable to verify your learning access. <button type="button" className="underline" onClick={()=>access.refetch()}>Retry</button></div>;
 return <section className="rounded-lg border border-border bg-card p-4 sm:p-5 space-y-3">
  <div className="flex gap-3 items-start"><span className="shrink-0 rounded-lg border bg-muted p-2">{access.enrollment==='pending'?<Clock size={22}/>:<LockKeyhole size={22}/>}</span><div><h2 className="font-heading font-bold text-lg">Enroll to start learning</h2><p className="text-sm text-muted-foreground mt-1">Lessons, practice quizzes, worksheets and assignments are available to enrolled learners.</p></div></div>
  {!access.user?<><p className="text-sm">Create an account, receive account approval and request enrollment in {category}.</p><div className="flex flex-wrap gap-2"><Link className="btn-accent" to="/register">Register</Link><Link className="rounded-lg border px-3 py-2 text-sm font-semibold" to="/login">Sign in</Link></div></>:access.profile!=='approved'?<><p className="text-sm">Your account must be approved before you can enroll.</p><Link to="/dashboard" className="text-sm font-semibold text-primary">Check account status</Link></>:access.enrollment==='pending'?<p role="status" className="text-sm">Enrollment requested. A BRAF administrator must approve it before you can begin.</p>:access.enrollment==='rejected'||access.enrollment==='revoked'?<p className="text-sm">Your enrollment is not active. Contact BRAF to request a review.</p>:<><p className="text-sm">Request enrollment in {category}. Training access begins after administrator approval.</p><button type="button" disabled={saving||category!=='Digital Skills'} onClick={request} className="btn-accent inline-flex gap-2 items-center disabled:opacity-50"><BookOpen size={16}/>{saving?'Requesting…':'Request enrollment'}</button></>}
  {access.user&&access.profile==='approved'&&access.enrollment&&<button type="button" className="text-sm font-medium underline" onClick={()=>access.refetch()}>Check enrollment status</button>}
 </section>;
}

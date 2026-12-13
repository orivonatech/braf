import {useState,useRef} from 'react';
import {enrollmentFeeLabel} from '@/lib/enrollmentPricing';
import {useAuth} from '@/hooks/useAuth';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import {enrollmentKey} from '@/hooks/useLearningAccess';
import {DIGITAL_SKILLS} from '@/hooks/useTrainingModules';
import {toast} from 'sonner';
import type {Tables} from '@/integrations/supabase/types';
type Enrollment=Tables<'training_enrollments'>;
const PAGE=20;
export default function EnrollmentManager(){
 const {user}=useAuth(),client=useQueryClient();
 const [filter,setFilter]=useState<'all'|Enrollment['status']>('pending'),[page,setPage]=useState(0),[busy,setBusy]=useState<string|null>(null);
 const [category,setCategory]=useState<string>(DIGITAL_SKILLS);
 const lock=useRef(false);
 const key=['braf-admin-enrollments',user?.id,category,filter,page];
 const query=useQuery({queryKey:key,enabled:!!user?.id,queryFn:async()=>{
  let request=supabase.from('training_enrollments').select('*',{count:'exact'}).eq('category',category);
  if(filter!=='all')request=request.eq('status',filter);
  const {data,error,count}=await request.order('requested_at',{ascending:false}).order('user_id').range(page*PAGE,page*PAGE+PAGE-1);if(error)throw error;
  const rows=data??[];
  if(!rows.length)return {rows,count:count??0,names:new Map<string,{full_name:string;status:string}>()};
  const {data:profiles,error:profileError}=await supabase.from('profiles').select('user_id,full_name,status').in('user_id',rows.map(r=>r.user_id));
  if(profileError)throw profileError;
  return {rows,count:count??0,names:new Map((profiles??[]).map(p=>[p.user_id,p]))};
 },staleTime:0,retry:false});
 async function decide(row:Enrollment,status:'approved'|'rejected'|'revoked'){
  if(lock.current)return;
  let payment_reference:string|undefined;
  if(status==='approved'&&row.fee_rwf>0&&!row.payment_verified_at){
   const reference=window.prompt('Confirm you have independently verified receipt of '+enrollmentFeeLabel(row.fee_rwf)+'. Enter the actual payment transaction reference.');
   if(reference===null||!reference.trim()||reference.trim().length>150)return;
   payment_reference=reference.trim();
  }
  if(!window.confirm((status==='approved'?'Approve':status==='rejected'?'Reject':'Revoke')+' this '+row.category+' enrollment?'))return;
  lock.current=true;setBusy(row.user_id);
  try{
   const {data,error}=await supabase.from('training_enrollments').update({status,...(payment_reference?{payment_reference}:{})}).eq('user_id',row.user_id).eq('category',row.category).eq('status',row.status).select('user_id').single();
   if(error||!data)throw error??new Error('Enrollment changed');
   toast.success('Enrollment '+status+'.');await client.invalidateQueries({queryKey:['braf-admin-enrollments',user?.id]});void client.invalidateQueries({queryKey:enrollmentKey});
  }catch{toast.error('Unable to change enrollment. Check account approval and whether the payment reference has already been used.');}finally{lock.current=false;setBusy(null);}
 }
 const total=query.data?.count??0;
 return <section className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-heading font-semibold text-lg">{category} enrollments</h3><p className="text-sm text-muted-foreground">Free enrollments activate automatically. Review paid enrollment and manage access.</p></div><label className="text-sm">Course <select aria-label="Enrollment course" className="rounded-md border p-2 bg-background" value={category} disabled={busy!==null} onChange={e=>{setCategory(e.target.value);setPage(0);}}><option>Digital Skills</option><option>Website Development</option></select></label><label className="text-sm">Status <select value={filter} onChange={e=>{setFilter(e.target.value as typeof filter);setPage(0);}} className="rounded-md border p-2 bg-background"><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="revoked">Revoked</option><option value="all">All</option></select></label></div>
 {query.isLoading?<p role="status">Loading enrollments…</p>:query.isError?<p role="alert">Unable to load enrollments. <button onClick={()=>query.refetch()} className="underline">Retry</button></p>:<>
 <p className="text-sm text-muted-foreground">{total} enrollment requests</p><div className="rounded-lg border divide-y bg-card">{query.data?.rows.map(row=>{const p=query.data.names.get(row.user_id);return <div key={row.user_id} className="flex flex-wrap items-center gap-3 p-3"><div className="flex-1 min-w-[140px]"><p className="font-semibold text-sm">{p?.full_name??'Member'}</p><p className="text-xs text-muted-foreground">{row.status} · {new Date(row.requested_at).toLocaleDateString('en-GB',{timeZone:'Africa/Kigali'})}</p><p className="text-xs text-muted-foreground">{enrollmentFeeLabel(row.fee_rwf)}{row.fee_rwf>0&&(row.payment_verified_at?' · Payment verified':' · Payment not verified')}</p>{row.payment_reference&&<p className="text-xs break-all text-muted-foreground">Reference: {row.payment_reference}</p>}{p?.status!=='approved'&&<p className="text-xs text-muted-foreground">Account not approved</p>}</div>{row.status!=='approved'&&<button disabled={busy!==null||!(p?.status==='approved'||(p?.status==='pending'&&row.fee_rwf===0))} onClick={()=>decide(row,'approved')} className="border rounded-md px-3 py-2 text-sm font-semibold disabled:opacity-40" >{row.fee_rwf>0&&!row.payment_verified_at?'Verify payment & approve':'Approve'}</button>}{row.status==='pending'&&<button disabled={busy!==null} onClick={()=>decide(row,'rejected')} className="border rounded-md px-3 py-2 text-sm disabled:opacity-40">Reject</button>}{row.status==='approved'&&<button disabled={busy!==null} onClick={()=>decide(row,'revoked')} className="border rounded-md px-3 py-2 text-sm disabled:opacity-40">Revoke access</button>}</div>;})}{!query.data?.rows.length&&<p className="p-4 text-sm">No matching enrollment requests.</p>}</div>
 <div className="flex items-center justify-between text-sm"><button disabled={page===0} onClick={()=>setPage(p=>p-1)} className="border rounded-md px-3 py-2 disabled:opacity-40">Previous</button><span>Page {page+1} of {Math.max(1,Math.ceil(total/PAGE))}</span><button disabled={(page+1)*PAGE>=total} onClick={()=>setPage(p=>p+1)} className="border rounded-md px-3 py-2 disabled:opacity-40">Next</button></div>
 </>}</section>;
}

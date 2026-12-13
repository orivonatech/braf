import {useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {useAuth} from '@/hooks/useAuth';
import {supabase} from '@/integrations/supabase/client';
import CertificateActions from '@/components/admin/CertificateActions';
const limit=20;
export default function CertificateRegister(){
 const {user}=useAuth(),[page,setPage]=useState(0),[mode,setMode]=useState<'issued'|'eligible'>('issued');
 const q=useQuery({queryKey:['braf-certificate-register',user?.id,mode,page],enabled:!!user?.id,queryFn:async()=>{
  if(mode==='issued'){
   const {data,error,count}=await supabase.from('training_certificates').select('*',{count:'exact'}).order('issued_at',{ascending:false}).order('id').range(page*limit,page*limit+limit-1);if(error)throw error;
   return {rows:(data??[]).map(c=>({member:c.user_id,category:c.category,name:c.recipient_name,detail:(c.revoked_at?'Revoked':'Issued')+' · '+c.module_count+' modules · '+c.average_score+'%',approved:false})),count:count??0};
  }
  const {data,error,count}=await supabase.from('training_enrollments').select('user_id,category,fee_rwf',{count:'exact'}).eq('status','approved').order('requested_at',{ascending:false}).order('user_id').order('category').range(page*limit,page*limit+limit-1);
  if(error)throw error;const rows=data??[];
  const profiles=rows.length?await supabase.from('profiles').select('user_id,full_name,status').in('user_id',[...new Set(rows.map(r=>r.user_id))]):null;
  if(profiles?.error)throw profiles.error;
  return {rows:rows.map(r=>{const p=profiles?.data?.find(x=>x.user_id===r.user_id);return {member:r.user_id,category:r.category,name:p?.full_name??'Member',detail:'Approved enrollment · eligibility checked when issued',approved:p?.status==='approved'||(p?.status==='pending'&&r.fee_rwf===0)};}),count:count??0};
 },retry:false,staleTime:0,gcTime:0});
 const total=q.data?.count??0;
 return <section className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold text-lg">Certificate register</h2><p className="text-sm text-muted-foreground">Manage issued certificates and check learner eligibility.</p></div><select aria-label="Certificate register view" value={mode} onChange={e=>{setMode(e.target.value as typeof mode);setPage(0);}} className="border rounded-md bg-card p-2 text-sm"><option value="issued">Issued certificates</option><option value="eligible">Approved enrollments</option></select></div>
 {q.isLoading?<p role="status">Loading certificates…</p>:q.isError?<p role="alert">Unable to load certificates. <button onClick={()=>q.refetch()} className="underline">Retry</button></p>:<><div className="rounded-lg border bg-card divide-y">{q.data?.rows.map(r=><div key={r.member+':'+r.category} className="flex flex-wrap gap-3 p-3 items-center"><div className="flex-1 min-w-[160px]"><p className="font-semibold text-sm">{r.name}</p><p className="text-xs text-muted-foreground">{r.category} · {r.detail}</p></div><CertificateActions member={r.member} category={r.category} approved={r.approved}/></div>)}{!q.data?.rows.length&&<p className="p-4 text-sm text-muted-foreground">No matching records.</p>}</div><div className="flex items-center justify-between gap-2 text-sm"><button disabled={page===0} onClick={()=>setPage(p=>p-1)} className="border rounded px-3 py-2 disabled:opacity-40">Previous</button><span>{total} records · Page {page+1} of {Math.max(1,Math.ceil(total/limit))}</span><button disabled={(page+1)*limit>=total} onClick={()=>setPage(p=>p+1)} className="border rounded px-3 py-2 disabled:opacity-40">Next</button></div></>}
 <p className="text-xs text-muted-foreground">The database requires passing grades in every published module before certificate issuance. Approved enrollment alone is not sufficient.</p></section>;
}

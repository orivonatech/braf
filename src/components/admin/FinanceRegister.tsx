import {useState} from 'react';
import {Link} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {useAuth} from '@/hooks/useAuth';
import {supabase} from '@/integrations/supabase/client';
import {enrollmentFeeLabel} from '@/lib/enrollmentPricing';
import {adminPath} from '@/lib/workspaceRoutes';
const pageSize=25;
export default function FinanceRegister(){
 const {user}=useAuth(),[filter,setFilter]=useState('all'),[page,setPage]=useState(0);
 const q=useQuery({queryKey:['braf-finance',user?.id,filter,page],enabled:!!user?.id,queryFn:async()=>{
  let request=supabase.from('training_enrollments').select('user_id,category,status,fee_rwf,payment_reference,payment_verified_at,requested_at',{count:'exact'}).gt('fee_rwf',0);
  if(filter==='verified')request=request.not('payment_verified_at','is',null);
  if(filter==='unverified')request=request.is('payment_verified_at',null);
  const {data,error,count}=await request.order('requested_at',{ascending:false}).order('user_id').order('category').range(page*pageSize,page*pageSize+pageSize-1);
  if(error)throw error;const rows=data??[];
  const profiles=rows.length?await supabase.from('profiles').select('user_id,full_name').in('user_id',[...new Set(rows.map(r=>r.user_id))]):null;
  if(profiles?.error)throw profiles.error;
  return {rows,count:count??0,names:new Map((profiles?.data??[]).map(p=>[p.user_id,p.full_name]))};
 },retry:false,staleTime:0,gcTime:0});
 const total=q.data?.count??0;
 return <section className="space-y-3"><div className="flex flex-wrap justify-between gap-3 items-center"><div><h2 className="font-semibold text-lg">Payment register</h2><p className="text-sm text-muted-foreground">Paid enrollment requests and manually confirmed payment references.</p></div><Link to={adminPath('enrollments')} className="btn-accent text-sm">Manage enrollments</Link></div>
 <div className="flex flex-wrap items-center gap-3"><label className="text-sm">Payment status <select value={filter} onChange={e=>{setFilter(e.target.value);setPage(0);}} className="border rounded-md bg-card p-2"><option value="all">All paid requests</option><option value="verified">Verified</option><option value="unverified">Not verified</option></select></label><button onClick={()=>q.refetch()} className="text-sm underline">Refresh</button></div>
 {q.isLoading?<p role="status">Loading payments…</p>:q.isError?<p role="alert">Unable to load payments. <button onClick={()=>q.refetch()} className="underline">Retry</button></p>:<><div className="rounded-lg border bg-card overflow-x-auto"><table className="w-full text-sm text-left"><thead className="bg-muted/40"><tr>{['Member','Program','Fee','Payment','Reference','Verified date','Enrollment'].map(h=><th key={h} scope="col" className="p-3 whitespace-nowrap">{h}</th>)}</tr></thead><tbody className="divide-y">{q.data?.rows.map(r=><tr key={r.user_id+':'+r.category}><td className="p-3">{q.data.names.get(r.user_id)??'Member'}</td><td className="p-3">{r.category}</td><td className="p-3 whitespace-nowrap">{enrollmentFeeLabel(r.fee_rwf)}</td><td className="p-3">{r.payment_verified_at?'Verified':'Not verified'}</td><td className="p-3 break-all">{r.payment_reference??'—'}</td><td className="p-3 whitespace-nowrap">{r.payment_verified_at?new Date(r.payment_verified_at).toLocaleDateString('en-GB',{timeZone:'Africa/Kigali'}):'—'}</td><td className="p-3">{r.status}</td></tr>)}{!q.data?.rows.length&&<tr><td className="p-4 text-muted-foreground" colSpan={7}>No paid enrollment records.</td></tr>}</tbody></table></div><div className="flex items-center justify-between text-sm gap-2"><button disabled={!page} onClick={()=>setPage(p=>p-1)} className="border rounded px-3 py-2 disabled:opacity-40">Previous</button><span>{total} records · Page {page+1} of {Math.max(1,Math.ceil(total/pageSize))}</span><button disabled={(page+1)*pageSize>=total} onClick={()=>setPage(p=>p+1)} className="border rounded px-3 py-2 disabled:opacity-40">Next</button></div></>}
 <p className="text-xs text-muted-foreground">This register records enrollment fees and verified references, not bank balances or a full accounting ledger. No payment gateway is connected.</p></section>;
}

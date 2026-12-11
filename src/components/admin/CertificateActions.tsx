import {useState,useRef} from 'react';
import {Link} from 'react-router-dom';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useAuth} from '@/hooks/useAuth';
import {supabase} from '@/integrations/supabase/client';
import {toast} from 'sonner';
export default function CertificateActions({member,category,approved}:{member:string;category:string;approved:boolean}){
 const {user}=useAuth(),client=useQueryClient();
 const key=['braf-admin-certificate',user?.id,member,category];
 const q=useQuery({queryKey:key,enabled:!!user?.id,queryFn:async()=>{const {data,error}=await supabase.from('training_certificates').select('*').eq('user_id',member).eq('category',category).maybeSingle();if(error)throw error;return data;},retry:false,staleTime:0});
 const [busy,setBusy]=useState(false),lock=useRef(false);
 async function issue(){
  if(lock.current||!approved||q.data||!window.confirm('Issue a BRAF completion certificate? All current module assignments must have passing grades.'))return;
  lock.current=true;setBusy(true);
  try{const {data,error}=await supabase.from('training_certificates').insert({user_id:member,category}).select('*').single();if(error||!data)throw error??new Error('Issue failed');client.setQueryData(key,data);toast.success('Certificate issued.');}catch{toast.error('Unable to issue. Verify that the member has passed every published module and has active enrollment.');}finally{lock.current=false;setBusy(false);}
 }
 async function revoke(){
  if(lock.current||!q.data||q.data.revoked_at||!window.confirm('Revoke this completion certificate permanently?'))return;
  lock.current=true;setBusy(true);
  try{const {data,error}=await supabase.from('training_certificates').update({revoked_at:new Date().toISOString()}).eq('id',q.data.id).is('revoked_at',null).select('*').single();if(error||!data)throw error??new Error('Revocation failed');client.setQueryData(key,data);toast.success('Certificate revoked.');}catch{toast.error('Unable to revoke certificate.');}finally{lock.current=false;setBusy(false);}
 }
 if(q.isLoading)return <span className="text-xs text-muted-foreground">Checking certificate…</span>;
 if(q.isError)return <button className="text-xs underline" onClick={()=>q.refetch()}>Retry certificate check</button>;
 if(q.data)return <div className="flex flex-wrap gap-2 items-center">{q.data.revoked_at?<span className="text-xs text-muted-foreground">Certificate revoked</span>:<><Link to={'/learning/certificates/'+q.data.id} className="text-xs font-semibold underline text-primary">View certificate</Link><button type="button" disabled={busy} onClick={revoke} className="border rounded-md px-2 py-1 text-xs">Revoke certificate</button></>}</div>;
 return approved?<button type="button" disabled={busy} onClick={issue} className="border rounded-md px-3 py-2 text-sm font-semibold disabled:opacity-40">{busy?'Issuing…':'Issue certificate'}</button>:null;
}

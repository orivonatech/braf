import {useState,useRef} from 'react';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import {useAuth} from '@/hooks/useAuth';
import {safeProjectUrl} from '@/lib/projectPortfolio';
import {statusLabel} from '@/lib/trainingProgress';
import type {Tables} from '@/integrations/supabase/types';
import {toast} from 'sonner';
type Submission=Tables<'training_submissions'>;
const pageSize=20;
function Review({row,onSaved}:{row:Submission;onSaved:()=>void}){
 const [feedback,setFeedback]=useState(''),[score,setScore]=useState(''),[saving,setSaving]=useState(false);
 const grade=Number(score),validGrade=score.trim()!==''&&Number.isInteger(grade)&&grade>=0&&grade<=100;
 const lock=useRef(false);
 async function save(status:'approved'|'revision_requested'){
  if(lock.current||!validGrade||status==='approved'&&grade<70||status==='revision_requested'&&!feedback.trim())return;
  lock.current=true;setSaving(true);
  try{
   const {error,data}=await supabase.from('training_submissions').update({status,score:grade,feedback:feedback.trim()||null}).eq('id',row.id).eq('status','submitted').select('id').single();
   if(error||!data){toast.error('Unable to review. This submission may already have been reviewed.');return;}
   toast.success(status==='approved'?'Assignment approved.':'Revision requested.');onSaved();
  }catch{toast.error('Unable to save review.');}finally{lock.current=false;setSaving(false);}
 }
 return <div className="space-y-2"><label className="block text-sm font-medium">Practical grade (out of 100)<input type="number" min={0} max={100} step={1} value={score} disabled={saving} onChange={e=>setScore(e.target.value)} className="block mt-1 w-32 rounded border bg-background px-3 py-2"/></label><p className="text-xs text-muted-foreground">Passing grade: 70/100. Review the actual practical work before approving.</p><label className="block text-sm font-medium">Feedback<textarea rows={3} maxLength={5000} disabled={saving} value={feedback} onChange={e=>setFeedback(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-background p-3 text-sm" placeholder="Explain what was done well or what must be improved…"/></label><div className="flex gap-2 flex-wrap"><button type="button" disabled={saving||!validGrade||grade<70} onClick={()=>save('approved')} className="btn-accent disabled:opacity-50">Approve assignment</button><button type="button" disabled={saving||!validGrade||!feedback.trim()} onClick={()=>save('revision_requested')} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold disabled:opacity-50">Request revision</button></div></div>;
}
export default function TrainingSubmissionManager(){
 const {user}=useAuth(),client=useQueryClient();
 const [course,setCourse]=useState<'all'|'Digital Skills'|'Website Development'>('all');
 const [filter,setFilter]=useState<'submitted'|'approved'|'revision_requested'|'all'>('submitted'),[page,setPage]=useState(0),[open,setOpen]=useState<string|null>(null);
 const key=['braf-admin-training-submissions',user?.id,course,filter,page];
 const query=useQuery({queryKey:key,enabled:!!user?.id,queryFn:async()=>{
  let request=supabase.from('training_submissions').select('*',{count:'exact'});
  if(filter!=='all')request=request.eq('status',filter);
  if(course!=='all'){
   const {data:courseModules,error:courseError}=await supabase.from('training_modules').select('id').eq('category',course);
   if(courseError)throw courseError;
   if(!courseModules?.length)return {rows:[],count:0,names:new Map<string,string>(),modules:new Map<string,string>()};
   request=request.in('module_id',courseModules.map(m=>m.id));
  }
  const {data,error,count}=await request.order('submitted_at',{ascending:false}).order('id',{ascending:false}).range(page*pageSize,page*pageSize+pageSize-1);
  if(error)throw error;
  const rows=data??[];
  if(!rows.length)return {rows,count:count??0,names:new Map<string,string>(),modules:new Map<string,string>()};
  const [profiles,modules]=await Promise.all([supabase.from('profiles').select('user_id,full_name').in('user_id',[...new Set(rows.map(r=>r.user_id))]),supabase.from('training_modules').select('id,title,category').in('id',[...new Set(rows.map(r=>r.module_id))])]);
  if(profiles.error||modules.error)throw profiles.error??modules.error;
  return {rows,count:count??0,names:new Map((profiles.data??[]).map(p=>[p.user_id,p.full_name])),modules:new Map((modules.data??[]).map(m=>[m.id,m.category+' · '+m.title]))};
 },retry:false,staleTime:0});
 const total=query.data?.count??0;
 const saved=()=>{setOpen(null);void client.invalidateQueries({queryKey:['braf-admin-training-submissions',user?.id]});};
 return <section className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="text-lg font-heading font-semibold">Training submissions</h3><p className="text-sm text-muted-foreground">Review practical work and provide participant feedback.</p></div><div className="flex flex-wrap items-center gap-2"><label className="text-sm">Course <select aria-label="Submission course" value={course} onChange={e=>{setCourse(e.target.value as typeof course);setPage(0);setOpen(null);}} className="rounded-lg border border-border bg-background p-2"><option value="all">All courses</option><option>Digital Skills</option><option>Website Development</option></select></label><label className="text-sm">Status <select value={filter} onChange={e=>{setFilter(e.target.value as typeof filter);setPage(0);setOpen(null);}} className="rounded-lg border border-border bg-background p-2"><option value="submitted">Awaiting review</option><option value="approved">Approved</option><option value="revision_requested">Revision requested</option><option value="all">All submissions</option></select></label></div></div>
 {query.isLoading?<p role="status">Loading submissions…</p>:query.isError?<p role="alert">Unable to load submissions. <button type="button" className="underline" onClick={()=>query.refetch()}>Retry</button></p>:<>
 <p className="text-xs text-muted-foreground">{total} matching submissions</p>
 {!query.data?.rows.length&&<p className="rounded-lg border border-border p-4 text-sm">No submissions found.</p>}
 {query.data?.rows.map(row=>{const work=safeProjectUrl(row.work_url);return <article key={row.id} className="rounded-lg border border-border bg-card"><button type="button" onClick={()=>setOpen(open===row.id?null:row.id)} aria-expanded={open===row.id} className="flex w-full flex-wrap items-center justify-between gap-2 p-3 text-left"><span><span className="block text-sm font-semibold">{query.data.names.get(row.user_id)??'Member'} · {query.data.modules.get(row.module_id)??'Training module'}</span><span className="block text-xs text-muted-foreground">{new Date(row.submitted_at).toLocaleString('en-GB',{timeZone:'Africa/Kigali'})}</span></span><span className="text-xs font-semibold">{statusLabel(row.status)}{row.score!==null&&" · "+row.score+"/100"} · {open===row.id?'Close':'View'}</span></button>
 {open===row.id&&<div className="border-t border-border p-3 space-y-3"><p className="text-sm whitespace-pre-wrap break-words">{row.response}</p>{work&&<a href={work} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-primary underline break-all">Open submitted work</a>}{row.status==='submitted'?<Review row={row} onSaved={saved}/>:<div><p className="font-semibold text-sm">Feedback</p><p className="text-sm whitespace-pre-wrap break-words">{row.feedback||'No written feedback.'}</p></div>}</div>}</article>;})}
 <div className="flex items-center justify-between gap-2 text-sm"><button type="button" disabled={page===0} onClick={()=>{setPage(p=>p-1);setOpen(null);}} className="border rounded px-3 py-2 disabled:opacity-40">Previous</button><span>Page {page+1} of {Math.max(1,Math.ceil(total/pageSize))}</span><button type="button" disabled={(page+1)*pageSize>=total} onClick={()=>{setPage(p=>p+1);setOpen(null);}} className="border rounded px-3 py-2 disabled:opacity-40">Next</button></div>
 </>}</section>;
}

import {draftKey,useLearningDraft,boundedText} from '@/hooks/useLearningDraft';
import {useState,useRef,useEffect} from 'react';
import {useLatestStudyModule} from '@/hooks/useStudyRecord';
import {lastModule} from '@/lib/studyPages';
import EnrollmentPanel from '@/components/learning/EnrollmentPanel';
import {useLearningAccess} from '@/hooks/useLearningAccess';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {Link} from 'react-router-dom';
import {BookOpen,Send,CheckCircle2,Clock,ChevronDown} from 'lucide-react';
import {supabase} from '@/integrations/supabase/client';
import {useAuth} from '@/hooks/useAuth';
import {useTrainingModules,DIGITAL_SKILLS,studyPath,type TrainingModule} from '@/hooks/useTrainingModules';
import {programLink} from '@/lib/programLinks';
import {useCourseAvailability} from '@/hooks/useCourseAvailability';
import {learningPath,type LearningCourse} from '@/lib/enrollmentPricing';
import {safeProjectUrl} from '@/lib/projectPortfolio';
import {trainingProgress,latestSubmissions,statusLabel} from '@/lib/trainingProgress';
import type {Tables} from '@/integrations/supabase/types';
import {toast} from 'sonner';
type Submission=Tables<'training_submissions'>;
const field='w-full rounded-lg border border-border bg-background px-3 py-2 text-base';
function AssignmentForm({module,account,previous,onSaved}:{module:TrainingModule;account:string;previous?:Submission;onSaved:(row:Submission)=>void}){
 const storageKey=draftKey(account,module.id,'assignment',[module.updated_at,previous?.id??null]);
 const [response,setResponse,responseSaved,clearResponse]=useLearningDraft(storageKey?storageKey+':response':null,'',boundedText(20000));
 const [url,setUrl,urlSaved,clearUrl]=useLearningDraft(storageKey?storageKey+':url':null,'',boundedText(2048));
 const [saving,setSaving]=useState(false);
 const storageFailed=responseSaved===false||urlSaved===false;
 const lock=useRef(false);
 async function submit(e:React.FormEvent){
  e.preventDefault();if(lock.current||!response.trim())return;
  const work_url=safeProjectUrl(url);
  if(url.trim()&&!work_url){toast.error('Enter a valid HTTPS link.');return;}
  lock.current=true;setSaving(true);
  try{
   const {data,error}=await supabase.from('training_submissions').insert({module_id:module.id,response:response.trim(),work_url}).select('*').single();
   if(error||!data){toast.error(error?.code==='23505'?'An assignment is already awaiting review or completed.':'Unable to submit. Your work has been kept.');return;}
   clearResponse();clearUrl();onSaved(data);toast.success('Assignment submitted for review.');
  }catch{toast.error('Unable to submit. Your work has been kept.');}finally{lock.current=false;setSaving(false);}
 }
 return <form onSubmit={submit} className="space-y-3"><fieldset disabled={saving} className="space-y-3">
  {previous?.status==='revision_requested'&&<p className="text-sm font-medium">Submit revised work using the feedback above.</p>}
  <label className="block text-sm font-medium">Assignment response<textarea required maxLength={20000} value={response} onChange={e=>setResponse(e.target.value)} rows={5} className={field+' mt-1'} placeholder="Describe your work and what you learned…"/></label>
  <label className="block text-sm font-medium">Work or portfolio link (optional)<input type="url" maxLength={2048} className={field+' mt-1'} value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://…"/></label>
  <p role="status" className="text-xs text-muted-foreground">{storageFailed?'Unable to keep this draft on your device. Keep this page open.':'Drafts are kept in this browser tab until submission or the tab is closed.'}</p>
  {(response||url)&&<button type="button" className="text-xs underline" onClick={()=>{if(window.confirm('Discard this unsent draft?')){clearResponse();clearUrl();}}}>Discard draft</button>}
  <p className="text-xs text-muted-foreground">Use a link your reviewer can access. Do not include passwords, private personal data or confidential documents.</p>
  <button type="submit" disabled={!response.trim()||saving} className="btn-accent inline-flex items-center gap-2 disabled:opacity-50"><Send size={16}/>{saving?'Submitting…':'Submit assignment'}</button>
 </fieldset></form>;
}
export function ModuleAssessment({module,account}:{module:TrainingModule;account:string}){
 const client=useQueryClient();
 const key=['braf-module-assessment',account,module.id];
 const query=useQuery({queryKey:key,queryFn:async()=>{
  const all:Submission[]=[];
  for(let from=0;;from+=500){
   const {data,error}=await supabase.from('training_submissions').select('*').eq('user_id',account).eq('module_id',module.id).order('submitted_at',{ascending:false}).order('id',{ascending:false}).range(from,from+499);
   if(error)throw error;all.push(...(data??[]));if(!data||data.length<500)break;
  }
  return all;
 },retry:false,staleTime:0,gcTime:0});
 const history=query.data??[],current=latestSubmissions(history).get(module.id),work=safeProjectUrl(current?.work_url);
 const onSaved=(row:Submission)=>{client.setQueryData<Submission[]>(key,old=>[row,...(old??[]).filter(s=>s.id!==row.id)]);void client.invalidateQueries({queryKey:key});void client.invalidateQueries({queryKey:['braf-my-training-submissions',account]});};
 if(query.isLoading)return <p role="status" className="text-sm">Loading assessment status…</p>;
 if(query.isError)return <p role="alert" className="text-sm">Unable to load assessment. <button type="button" className="underline" onClick={()=>query.refetch()}>Retry</button></p>;
 return <section aria-label="Practical assessment submission" className="rounded-lg border bg-card p-3 space-y-3 min-w-0"><h2 className="learning-bar"><Send size={17} aria-hidden="true"/>Your submission</h2>
    {current&&<div className="rounded-md border border-border p-3 space-y-2"><p className="text-sm font-semibold">Latest submission · {statusLabel(current.status)}{current.score!==null&&" · "+current.score+"/100"}</p><p className="text-sm whitespace-pre-wrap break-words">{current.response}</p>{work&&<a href={work} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">Open submitted work</a>}{current.feedback&&<div className="border-t pt-2"><p className="text-sm font-semibold">Reviewer feedback</p><p className="text-sm whitespace-pre-wrap break-words">{current.feedback}</p></div>}</div>}
    {(!current||current.status==='revision_requested')&&<AssignmentForm key={current?.id??module.id} module={module} account={account} previous={current} onSaved={onSaved}/>}
    {history.length>1&&<details><summary className="text-sm font-semibold cursor-pointer">Previous attempts ({history.length-1})</summary><div className="space-y-2 mt-2">{history.filter(s=>s.id!==current?.id).map(s=><div key={s.id} className="rounded border border-border p-2 text-sm"><p className="font-medium">{statusLabel(s.status)}{s.score!==null&&" · "+s.score+"/100"} · {new Date(s.submitted_at).toLocaleDateString()}</p><p className="whitespace-pre-wrap break-words">{s.response}</p>{s.feedback&&<p className="whitespace-pre-wrap break-words text-muted-foreground">Feedback: {s.feedback}</p>}</div>)}</div></details>}
 </section>;
}

export default function DigitalSkillsWorkspace({category=DIGITAL_SKILLS}:{category?:LearningCourse}){
 const access=useLearningAccess(category),web=useCourseAvailability('Website Development'),available=category===DIGITAL_SKILLS||web.available;
 return <section className="space-y-3">{access.user&&!access.isAdmin&&<Link to="/learning/certificates" className="inline-flex min-h-10 items-center rounded-md border px-3 text-sm font-semibold">My Certificates</Link>}{web.available&&<nav aria-label="Learning courses" className="flex flex-wrap gap-2 border-b pb-2">{(['Digital Skills','Website Development'] as const).map(c=><Link key={c} to={learningPath(c)} aria-current={c===category?'page':undefined} className={'min-h-10 inline-flex items-center rounded-md px-3 text-sm font-semibold '+(c===category?'bg-accent text-accent-foreground':'hover:bg-muted')}>{c}</Link>)}</nav>}{access.allowed&&available&&!access.isAdmin&&access.user?<EnrolledWorkspace key={access.user.id+':'+category} category={category}/>:<EnrollmentPanel category={category} access={access}/>}</section>;
}
function EnrolledWorkspace({category}:{category:LearningCourse}){
 const {user}=useAuth();
 const modules=useTrainingModules(category);
 const key=['braf-my-training-submissions',user?.id];
 const query=useQuery({queryKey:key,enabled:!!user?.id,queryFn:async()=>{
  const all:Submission[]=[];
  for(let from=0;;from+=500){
   const {data,error}=await supabase.from('training_submissions').select('*').eq('user_id',user!.id).order('submitted_at',{ascending:false}).order('id',{ascending:false}).range(from,from+499);
   if(error)throw error;all.push(...(data??[]));if(!data||data.length<500)break;
  }
  return all;
 },retry:false,staleTime:0,gcTime:0});
 const recent=useLatestStudyModule(user?.id??'');
 const certificate=useQuery({queryKey:['braf-my-certificate',user?.id,category],enabled:!!user?.id,queryFn:async()=>{const {data,error}=await supabase.from('training_certificates').select('*').eq('user_id',user!.id).eq('category',category).maybeSingle();if(error)throw error;return data;},staleTime:0,retry:false,gcTime:0});
 const [open,setOpen]=useState<string|null>(null);
 const [issueError,setIssueError]=useState(false);
 const [retryIssue,setRetryIssue]=useState(0);
 const eligible=modules.isSuccess&&query.isSuccess&&(()=>{const p=trainingProgress(modules.data??[],query.data??[]);return p.total>0&&p.completed===p.total;})();
 const refetchCertificate=certificate.refetch;
 useEffect(()=>{
  if(!eligible||!user?.id||!certificate.isSuccess||certificate.data)return;
  let active=true;
  void (async()=>{try{const {error}=await supabase.from('training_certificates').insert({user_id:user.id,category});if(error&&error.code!=='23505')throw error;await refetchCertificate();}catch{if(active)setIssueError(true);}})();
  return()=>{active=false;};
 },[eligible,user?.id,category,certificate.isSuccess,certificate.data,refetchCertificate,retryIssue]);
 if(modules.isLoading||query.isLoading)return <p role="status" className="py-4 text-sm">Loading your learning workspace…</p>;
 if(modules.isError||query.isError)return <p role="alert" className="py-4 text-sm">Unable to load learning workspace. <button type="button" className="underline" onClick={()=>{modules.refetch();query.refetch();}}>Retry</button></p>;
 const list=modules.data??[],rows=query.data??[],latest=latestSubmissions(rows),progress=trainingProgress(list,rows);
 const last=list.find(m=>m.id===(recent.data??lastModule(user!.id)));
 const resume=last??list.find(m=>latest.get(m.id)?.status!=='approved')??list[0];

 return <section className="space-y-3">
  <div className="flex flex-wrap items-center justify-between gap-2"><div><h1 className="font-heading font-bold text-xl">My learning · {category}</h1><p className="text-sm text-muted-foreground">Complete practical assignments and receive feedback from BRAF.</p></div><Link to={programLink(category)} className="text-sm font-semibold text-primary">View curriculum</Link></div>
  <div className="rounded-lg border border-border bg-card p-4 space-y-2"><div className="flex justify-between gap-2"><span className="font-semibold">Course progress</span><strong className="tabular-nums">{progress.percent}%</strong></div><progress aria-label={category+" progress"} max={100} value={progress.percent} className="w-full h-2 accent-primary"/><p className="text-sm text-muted-foreground">{progress.completed} of {progress.total} published modules approved. Progress is based on reviewed assignments, not time spent.</p><button className="text-xs underline" type="button" onClick={()=>{modules.refetch();query.refetch();}}>Refresh progress</button></div>
  {certificate.data&&!certificate.data.revoked_at?<div className="border rounded-lg p-4 flex flex-wrap justify-between items-center gap-2"><div><p className="font-semibold">Your BRAF completion certificate</p><p className="text-sm text-muted-foreground">Average practical grade: {certificate.data.average_score}%</p></div><Link to={"/learning/certificates/"+certificate.data.id} className="btn-accent">View certificate</Link></div>:progress.total>0&&progress.completed===progress.total?<p className="rounded-lg border p-4 text-sm">All module assignments have been approved. {certificate.data?.revoked_at?'Your certificate has been revoked.':issueError?'Unable to issue certificate.':'Preparing your course certificate.'} {issueError&&!certificate.data?.revoked_at&&<button type="button" className="underline" onClick={()=>{setIssueError(false);setRetryIssue(n=>n+1);}}>Retry</button>}</p>:null}
  {certificate.isError&&<p className="text-sm text-muted-foreground">Unable to check certificate status. <button className="underline" onClick={()=>certificate.refetch()}>Retry</button></p>}
  {resume&&<div className="flex flex-wrap items-center justify-between gap-3 border rounded-lg bg-card p-4"><div><p className="text-xs text-muted-foreground">{last?'Last studied module':'Start learning'}</p><p className="font-semibold">{resume.title}</p></div><Link to={studyPath(resume.id)} className="btn-accent inline-flex items-center gap-2"><BookOpen size={16}/>{last?'Continue learning':'Start learning'}</Link></div>}
  {!list.length&&<p className="text-sm">No training modules are currently published.</p>}
  {list.map(m=>{
   const current=latest.get(m.id),expanded=open===m.id;
   return <article key={m.id} className="rounded-lg border border-border bg-card overflow-hidden"><button type="button" aria-expanded={expanded} onClick={()=>setOpen(expanded?null:m.id)} className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/20"><span className="w-8 h-8 rounded bg-muted grid place-items-center text-sm font-bold">{m.position}</span><span className="flex-1 min-w-0"><span className="block font-semibold text-sm">{m.title}</span><span className="block text-xs text-muted-foreground">{m.sessions} sessions</span></span><span className="text-xs font-medium flex items-center gap-1">{current?.status==='approved'?<CheckCircle2 size={14} className="text-green-700"/>:current?.status==='submitted'?<Clock size={14}/>:null}{statusLabel(current?.status)}</span><ChevronDown size={16} className={expanded?'rotate-180':''}/></button>
   {expanded&&<div className="border-t border-border p-3 sm:p-4 space-y-4">
    <Link to={studyPath(m.id)} className="inline-flex gap-2 text-sm text-primary font-semibold"><BookOpen size={16}/>Study lessons</Link>
    <div className="flex flex-wrap gap-2"><Link to={studyPath(m.id)+'?activity=assignment'} className="btn-accent inline-flex items-center gap-2"><Send size={16}/>Open practical assessment</Link><span className="text-xs self-center text-muted-foreground">{statusLabel(current?.status)}</span></div>
   </div>}</article>;
  })}
 </section>;
}

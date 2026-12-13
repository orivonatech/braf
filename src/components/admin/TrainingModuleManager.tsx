import {useState,useRef} from 'react';
import PracticeQuestionManager from '@/components/admin/PracticeQuestionManager';
import TrainingLessonManager from '@/components/admin/TrainingLessonManager';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import {useAuth} from '@/hooks/useAuth';
import {modulesKey,DIGITAL_SKILLS,modulePath,type TrainingModule} from '@/hooks/useTrainingModules';
import {safeProjectUrl} from '@/lib/projectPortfolio';
import {toast} from 'sonner';
import {Plus,Pencil,Save,X} from 'lucide-react';
import {Link} from 'react-router-dom';
const field='w-full min-w-0 mt-1 rounded-lg border border-border bg-background px-3 py-2 text-sm';
const empty={position:1,title:'',sessions:1,topics:'',outcomes:'',practical_task:'',resource_url:'',status:'draft' as TrainingModule['status']};
export default function TrainingModuleManager(){
 const {user}=useAuth(),client=useQueryClient();
 const [category,setCategory]=useState<string>(DIGITAL_SKILLS);
 const key=['braf-admin-training-modules',user?.id,category];
 const query=useQuery({queryKey:key,enabled:!!user?.id,queryFn:async()=>{const {data,error}=await supabase.from('training_modules').select('*').eq('category',category).order('position').order('id');if(error)throw error;return data??[];},retry:false});
 const [form,setForm]=useState<typeof empty|null>(null),[id,setId]=useState<string|null>(null),[saving,setSaving]=useState(false);
 const [quizModule,setQuizModule]=useState<TrainingModule|null>(null);
 const [lessonModule,setLessonModule]=useState<TrainingModule|null>(null);
 const lock=useRef(false);
 const change=(v:Partial<typeof empty>)=>setForm(old=>old?{...old,...v}:old);
 const open=(m?:TrainingModule)=>{setId(m?.id??null);setForm(m?{position:m.position,title:m.title,sessions:m.sessions,topics:m.topics,outcomes:m.outcomes,practical_task:m.practical_task,resource_url:m.resource_url??'',status:m.status}:{...empty,position:Math.max(0,...(query.data??[]).map(m=>m.position))+1});};
 async function save(e:React.FormEvent){
  e.preventDefault();if(!form||lock.current)return;
  const {position,sessions,status}=form;
  const title=form.title.trim(),topics=form.topics.trim(),outcomes=form.outcomes.trim(),practical_task=form.practical_task.trim();
  const resource_url=safeProjectUrl(form.resource_url);
  if(!title||!topics||!outcomes||!practical_task||!Number.isInteger(position)||position<1||position>1000||!Number.isInteger(sessions)||sessions<1||sessions>200){toast.error('Complete all fields with valid session and order numbers.');return;}
  if(form.resource_url.trim()&&!resource_url){toast.error('Enter a valid HTTPS resource URL.');return;}
  lock.current=true;setSaving(true);
  try{
   const values={position,sessions,title,topics,outcomes,practical_task,resource_url,status};
   const {data,error}=id?await supabase.from('training_modules').update(values).eq('id',id).eq('category',category).select('*').single():await supabase.from('training_modules').insert({...values,category}).select('*').single();
   if(error||!data)throw error??new Error('Module not saved');
   client.setQueryData<TrainingModule[]>(key,old=>[...(old??[]).filter(m=>m.id!==data.id),data].sort((a,b)=>a.position-b.position||a.id.localeCompare(b.id)));
   void client.invalidateQueries({queryKey:modulesKey});setForm(null);setId(null);toast.success('Training module saved.');
  }catch{toast.error('Unable to save module. Your edits have been kept.');}finally{lock.current=false;setSaving(false);}
 }
 const published=(query.data??[]).filter(m=>m.status==='published');
 return <section className="space-y-3 min-w-0"><div className="flex items-center justify-between flex-wrap gap-2"><div><h3 className="font-heading text-lg font-semibold">{category} training modules</h3><p className="text-sm text-muted-foreground">{published.length} published · {(query.data??[]).filter(m=>m.status==='draft').length} draft · {(query.data??[]).reduce((n,m)=>n+m.sessions,0)} planned sessions</p></div><label className="text-sm font-medium">Course <select aria-label="Training course" disabled={!!form||!!lessonModule||!!quizModule||saving} value={category} onChange={e=>setCategory(e.target.value)} className="border rounded-md bg-background px-3 py-2 ml-2"><option value={DIGITAL_SKILLS}>Digital Skills</option><option value="Website Development">Website Development</option></select></label><button type="button" disabled={!!form||!!lessonModule||!!quizModule||query.isLoading||query.isError} onClick={()=>open()} className="btn-accent flex items-center gap-2"><Plus size={16}/>Add module</button></div>
 {category==='Website Development'&&<p className="text-sm text-muted-foreground">{published.length>=5?'Course enrollment is available. Manage published modules carefully to preserve learner access and certificate eligibility.':'Course preparation: enrollment remains closed until all five initial modules are published.'}</p>}
 {quizModule&&<PracticeQuestionManager key={quizModule.id} module={quizModule} onClose={()=>setQuizModule(null)}/>}
 {lessonModule&&<TrainingLessonManager key={lessonModule.id} module={lessonModule} onClose={()=>setLessonModule(null)}/>}
 {form&&<form onSubmit={save} className="rounded-lg border border-border bg-card p-3 sm:p-4 space-y-3"><fieldset disabled={saving} className="space-y-3"><h4 className="font-semibold">{id?'Edit module':'New module'}</h4>
 <label className="block text-sm font-medium">Module title<input required maxLength={160} value={form.title} onChange={e=>change({title:e.target.value})} className={field}/></label>
 <div className="grid sm:grid-cols-3 gap-3"><label className="block text-sm font-medium">Display order<input type="number" required min={1} max={1000} value={form.position} onChange={e=>change({position:Number(e.target.value)})} className={field}/></label><label className="block text-sm font-medium">Sessions<input type="number" required min={1} max={200} value={form.sessions} onChange={e=>change({sessions:Number(e.target.value)})} className={field}/></label><label className="block text-sm font-medium">Status<select value={form.status} onChange={e=>change({status:e.target.value as TrainingModule['status']})} className={field}><option value="draft">Draft</option><option value="published" disabled={category==='Website Development'&&published.length<5}>Published</option><option value="archived">Archived</option></select></label></div>
 {([{key:'topics',label:'Learning topics'},{key:'outcomes',label:'Learning outcomes'},{key:'practical_task',label:'Practical assignment'}] as const).map(x=><label key={x.key} className="block text-sm font-medium">{x.label}<textarea required maxLength={10000} rows={3} value={form[x.key]} onChange={e=>change({[x.key]:e.target.value})} className={field}/></label>)}
 <label className="block text-sm font-medium">Learning resource URL (optional)<input type="url" maxLength={2048} value={form.resource_url} onChange={e=>change({resource_url:e.target.value})} className={field}/></label>
 <div className="flex gap-2 flex-wrap"><button type="submit" className="btn-accent flex items-center gap-2"><Save size={16}/>{saving?'Saving…':'Save module'}</button><button type="button" onClick={()=>{setForm(null);setId(null);}} className="rounded-lg border border-border px-3 py-2 text-sm flex items-center gap-1"><X size={14}/>Cancel</button></div></fieldset></form>}
 {query.isLoading?<p role="status">Loading modules…</p>:query.isError?<p role="alert">Unable to load modules. <button type="button" className="underline" onClick={()=>query.refetch()}>Retry</button></p>:<div className="rounded-lg border border-border divide-y divide-border bg-card">{(query.data??[]).map(m=><div key={m.id} className="flex flex-wrap items-center gap-3 p-3"><span className="text-sm tabular-nums text-muted-foreground w-7">{m.position}</span><div className="flex-1 min-w-[140px]"><p className="font-semibold text-sm break-words">{m.title}</p><p className="text-xs text-muted-foreground">{m.sessions} sessions · {m.status}</p></div><button type="button" disabled={!!form||!!lessonModule||!!quizModule} className="text-xs font-semibold text-primary disabled:opacity-40" onClick={()=>setLessonModule(m)}>Manage lessons</button><button type="button" disabled={!!form||!!lessonModule||!!quizModule} className="text-xs font-semibold text-primary disabled:opacity-40" onClick={()=>setQuizModule(m)}>Manage quiz</button>{m.status==='draft'&&m.category==='Website Development'&&<Link className="text-xs font-semibold text-primary" to={'/learn/'+m.id+'?preview=draft'}>Preview draft</Link>}{m.status==='published'&&<Link className="text-xs font-semibold text-primary" to={modulePath(m.id)}>View</Link>}<button type="button" disabled={!!form||!!lessonModule||!!quizModule} onClick={()=>open(m)} aria-label={'Edit '+m.title} className="p-2 rounded hover:bg-muted disabled:opacity-40"><Pencil size={16}/></button></div>)}</div>}
 <p className="text-xs text-muted-foreground">Archive modules to remove them from the public curriculum without deleting their records. Training schedules in Program details should match the published session total.</p></section>;
}

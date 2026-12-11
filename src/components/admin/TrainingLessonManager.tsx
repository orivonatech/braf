import {useRef,useState} from 'react';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import {useAuth} from '@/hooks/useAuth';
import {lessonsKey,type TrainingLesson} from '@/hooks/useTrainingLessons';
import type {TrainingModule} from '@/hooks/useTrainingModules';
import {toast} from 'sonner';
import {Plus,Pencil,Save,X} from 'lucide-react';
const empty={position:1,title:'',objective:'',lesson_body:'',practice:'',check_question:'',check_answer:'',status:'draft' as TrainingLesson['status']};
const fields=[{key:'objective',label:'Learning objective',rows:2,max:2000},{key:'lesson_body',label:'Study notes',rows:10,max:30000},{key:'practice',label:'Practice exercise',rows:4,max:10000},{key:'check_question',label:'Self-check question',rows:2,max:3000},{key:'check_answer',label:'Self-check answer',rows:3,max:5000}] as const;
const field='w-full min-w-0 rounded-lg border border-border bg-background px-3 py-2 mt-1 text-sm';
export default function TrainingLessonManager({module,onClose}:{module:TrainingModule;onClose:()=>void}){
 const {user}=useAuth(),client=useQueryClient();
 const key=['braf-admin-training-lessons',user?.id,module.id];
 const query=useQuery({queryKey:key,enabled:!!user?.id,queryFn:async()=>{const {data,error}=await supabase.from('training_lessons').select('*').eq('module_id',module.id).order('position');if(error)throw error;return data??[];},retry:false});
 const [form,setForm]=useState<typeof empty|null>(null),[id,setId]=useState<string|null>(null),[saving,setSaving]=useState(false);
 const lock=useRef(false);
 const rows=query.data??[];
 function open(row?:TrainingLesson){setId(row?.id??null);setForm(row?{position:row.position,title:row.title,objective:row.objective,lesson_body:row.lesson_body,practice:row.practice,check_question:row.check_question,check_answer:row.check_answer,status:row.status}:{...empty,position:Math.max(0,...rows.map(l=>l.position))+1});}
 const change=(values:Partial<typeof empty>)=>setForm(old=>old?{...old,...values}:old);
 async function save(e:React.FormEvent){
  e.preventDefault();if(!form||lock.current)return;
  const position=form.position;
  if(!Number.isInteger(position)||position<1||position>200||rows.some(l=>l.id!==id&&l.position===position)||!form.title.trim()||fields.some(f=>!form[f.key].trim())){toast.error('Complete every field and choose a unique lesson number.');return;}
  lock.current=true;setSaving(true);
  try{
   const values={...form,title:form.title.trim(),objective:form.objective.trim(),lesson_body:form.lesson_body.trim(),practice:form.practice.trim(),check_question:form.check_question.trim(),check_answer:form.check_answer.trim()};
   const {data,error}=id?await supabase.from('training_lessons').update(values).eq('id',id).eq('module_id',module.id).select('*').single():await supabase.from('training_lessons').insert({...values,module_id:module.id}).select('*').single();
   if(error||!data){toast.error(error?.code==='23505'?'Lesson number is already used.':'Unable to save lesson. Your changes have been kept.');return;}
   client.setQueryData<TrainingLesson[]>(key,old=>[...(old??[]).filter(l=>l.id!==data.id),data].sort((a,b)=>a.position-b.position));void client.invalidateQueries({queryKey:lessonsKey});setForm(null);setId(null);toast.success('Lesson saved.');
  }catch{toast.error('Unable to save lesson. Your changes have been kept.');}finally{lock.current=false;setSaving(false);}
 }
 const published=rows.filter(l=>l.status==='published').length;
 return <section className="space-y-3 border rounded-lg border-border p-3 sm:p-4">
  <div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-heading font-semibold text-lg">{module.title} · Lessons</h3><p className="text-sm text-muted-foreground">{published} published / {module.sessions} planned sessions</p></div><div className="flex gap-2"><button type="button" disabled={!!form||query.isLoading||query.isError} onClick={()=>open()} className="btn-accent inline-flex items-center gap-1"><Plus size={16}/>Add lesson</button><button type="button" disabled={saving} onClick={()=>{if(!form||window.confirm('Discard unsaved lesson changes?'))onClose();}} className="border rounded-md px-3 py-2 text-sm">Close</button></div></div>
  {!query.isLoading&&!query.isError&&published!==module.sessions&&<p className="text-sm text-muted-foreground">Published lesson count differs from planned sessions. Review the module schedule.</p>}
  {form&&<form onSubmit={save} className="rounded-lg bg-card border border-border p-3 space-y-3"><fieldset disabled={saving} className="space-y-3"><h4 className="font-semibold">{id?'Edit lesson':'New lesson'}</h4><label className="block text-sm font-medium">Title<input required maxLength={160} value={form.title} onChange={e=>change({title:e.target.value})} className={field}/></label><div className="grid sm:grid-cols-2 gap-3"><label className="block text-sm font-medium">Lesson number<input type="number" required min={1} max={200} value={form.position} onChange={e=>change({position:Number(e.target.value)})} className={field}/></label><label className="block text-sm font-medium">Status<select value={form.status} onChange={e=>change({status:e.target.value as TrainingLesson['status']})} className={field}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label></div>
  {fields.map(f=><label className="block text-sm font-medium" key={f.key}>{f.label}<textarea required rows={f.rows} maxLength={f.max} value={form[f.key]} onChange={e=>change({[f.key]:e.target.value})} className={field}/></label>)}
  <div className="flex gap-2"><button type="submit" className="btn-accent inline-flex gap-2 items-center"><Save size={16}/>{saving?'Saving…':'Save lesson'}</button><button type="button" onClick={()=>{if(window.confirm('Discard unsaved lesson changes?')){setForm(null);setId(null);}}} className="border rounded px-3 text-sm inline-flex items-center gap-1"><X size={14}/>Cancel</button></div></fieldset></form>}
  {query.isLoading?<p role="status">Loading lessons…</p>:query.isError?<p role="alert">Unable to load lessons. <button type="button" className="underline" onClick={()=>query.refetch()}>Retry</button></p>:<div className="divide-y divide-border border border-border rounded-lg bg-card">{rows.map(l=><div key={l.id} className="flex items-center gap-3 p-3"><span className="text-xs text-muted-foreground w-7 shrink-0">{l.position}</span><div className="min-w-0 flex-1"><p className="font-semibold text-sm break-words">{l.title}</p><p className="text-xs text-muted-foreground">{l.status}</p></div><button type="button" disabled={!!form} onClick={()=>open(l)} aria-label={'Edit '+l.title} className="p-2 hover:bg-muted rounded disabled:opacity-40"><Pencil size={16}/></button></div>)}{!rows.length&&<p className="p-3 text-sm text-muted-foreground">No lessons yet.</p>}</div>}
 </section>;
}

import { useState, useEffect, useRef } from 'react';
import EnrollmentManager from '@/components/admin/EnrollmentManager';
import TrainingSubmissionManager from '@/components/admin/TrainingSubmissionManager';
import TrainingModuleManager from '@/components/admin/TrainingModuleManager';
import ProgramManager from '@/components/admin/ProgramManager';
import { PROGRAM_CATEGORIES } from '@/lib/programLinks';
import { useProgramSettings } from '@/hooks/useProgramSettings';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { toast } from 'sonner';
import { Save, Plus, Pencil, Globe, FolderKanban, ClipboardCheck } from 'lucide-react';
import { useSiteSettings, siteQueryKey, SITE_FIELDS, type SiteFields } from '@/hooks/useSiteSettings';
import { projectQueryKey } from '@/components/landing/ProjectsSection';
import { safeProjectUrl, WEBSITE_DEVELOPMENT } from '@/lib/projectPortfolio';
import { useAuth } from '@/hooks/useAuth';
import { calculateTIS, getTier } from '@/lib/tis';

const fieldClass = 'w-full min-w-0 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
const panelClass = 'braf-card p-3 sm:p-4 space-y-3';
const secondaryButton = 'rounded-lg border border-border px-3 py-2 min-h-10 sm:min-h-9 text-sm font-semibold hover:bg-muted/10 disabled:opacity-50';
type Project = Pick<Tables<'projects'>,'id'|'title'|'description'|'category'|'website_url'|'status'|'created_at'|'updated_at'>;
const projectFields = 'id,title,description,category,website_url,status,created_at,updated_at' as const;
const emptyProject = { title: '', description: '', category: '', website_url: '', status: 'draft' as Project['status'] };
const scoreLabels = ['Potential','Skill level','Consistency','Market value'] as const;

export function WebsiteEditor() {
  const query = useSiteSettings();
  const client = useQueryClient();
  const [form,setForm] = useState<SiteFields|null>(null);
  const [saving,setSaving] = useState(false);
  const current = form ?? query.data;
  const update = (k:keyof SiteFields,v:string) => current && setForm({...current,[k]:v});
  async function save(e:React.FormEvent) {
    e.preventDefault();
    if (!current || saving) return;
    setSaving(true);
    try {
      const values = Object.fromEntries(Object.entries(current).map(([k,v])=>[k,v.trim()])) as SiteFields;
      const { data,error } = await supabase.from('site_settings').update(values).eq('id',1).select(SITE_FIELDS).single();
      if (error || !data) throw error ?? new Error('No settings updated');
      client.setQueryData(siteQueryKey,data);
      setForm(null);
      toast.success('Website updated');
    } catch { toast.error('Unable to update website. Please try again.'); }
    finally { setSaving(false); }
  }
  if (query.isLoading) return <p role="status">Loading website settings…</p>;
  if (!current) return <div role="alert">Unable to load website settings. <button className={secondaryButton} onClick={()=>query.refetch()}>Retry</button></div>;
  return <form onSubmit={save} className={panelClass}>
    <h3 className="font-heading font-semibold text-lg">Website settings</h3>
    <p className="text-sm text-muted-foreground">Saved changes appear on the public homepage and contact footer.</p>
    <label className="block text-sm font-medium">Homepage headline<input className={fieldClass} value={current.hero_title} onChange={e=>update('hero_title',e.target.value)} required maxLength={160}/></label>
    <label className="block text-sm font-medium">Homepage description<textarea className={fieldClass} rows={3} value={current.hero_description} onChange={e=>update('hero_description',e.target.value)} required maxLength={600}/></label>
    <div className="grid sm:grid-cols-2 gap-2 sm:gap-3">
      <label className="block text-sm font-medium">Contact location<input className={fieldClass} value={current.contact_location} onChange={e=>update('contact_location',e.target.value)} required maxLength={160}/></label>
      <label className="block text-sm font-medium">Email<input type="email" className={fieldClass} value={current.contact_email} onChange={e=>update('contact_email',e.target.value)} required maxLength={254}/></label>
      <label className="block text-sm font-medium">Phone<input className={fieldClass} value={current.contact_phone} onChange={e=>update('contact_phone',e.target.value)} required maxLength={40}/></label>
    </div>
    <button type="submit" className="btn-accent inline-flex items-center gap-2 disabled:opacity-50" disabled={saving || !form}><Save size={16}/>{saving?'Saving…':'Save changes'}</button>
  </form>;
}
export function ProjectManager() {
  const programSettings=useProgramSettings();
  const {user}=useAuth();
  const client = useQueryClient();
  const key = ['braf-admin-projects',user?.id];
  const projects = useQuery({queryKey:key,queryFn:async()=>{
    const {data,error}=await supabase.from('projects').select(projectFields).order('created_at',{ascending:false}).limit(200);
    if(error) throw error;
    return data as Project[];
  },retry:false});
  const [form,setForm] = useState(emptyProject);
  const [editing,setEditing] = useState<string|null>(null);
  const [saving,setSaving] = useState(false);
  const lock = useRef(false);
  function reset(){setEditing(null);setForm(emptyProject);}
  async function save(e:React.FormEvent) {
    e.preventDefault();
    if(lock.current) return;
    const website_url=safeProjectUrl(form.website_url);
    if(form.website_url.trim() && !website_url){toast.error('Enter a valid HTTPS website URL without credentials.');return;}
    lock.current=true;setSaving(true);
    const values={title:form.title.trim(),description:form.description.trim(),category:form.category.trim(),website_url,status:form.status};
    try {
      const {data,error}=editing
        ? await supabase.from('projects').update(values).eq('id',editing).select('id').single()
        : await supabase.from('projects').insert(values).select('id').single();
      if(error || !data) throw error ?? new Error('No project saved');
      toast.success(editing?'Project updated':'Project created');
      reset();
      await Promise.all([client.invalidateQueries({queryKey:key}),client.invalidateQueries({queryKey:projectQueryKey})]);
    } catch {toast.error('Unable to save project. Please try again.');}
    finally{lock.current=false;setSaving(false);}
  }
  return <div className="space-y-3">
    <form className={panelClass} onSubmit={save}>
      <h3 className="font-heading font-semibold text-lg">{editing?'Edit project':'Create project'}</h3>
      <div className="grid sm:grid-cols-2 gap-2 sm:gap-3">
        <label className="block text-sm font-medium">Project name<input required maxLength={160} className={fieldClass} value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
        <label className="block text-sm font-medium">Category<input required list="project-categories" maxLength={100} className={fieldClass} value={form.category} onChange={e=>setForm({...form,category:e.target.value})}/><datalist id="project-categories">{PROGRAM_CATEGORIES.map(c=><option key={c} value={c}>{programSettings.name(c)}</option>)}</datalist></label>
      </div>
      <button type="button" className={secondaryButton} onClick={()=>setForm({...form,category:WEBSITE_DEVELOPMENT})}>Website Development project</button>
      <label className="block text-sm font-medium">Website URL (optional)<input type="url" placeholder="https://example.com" maxLength={2048} className={fieldClass} value={form.website_url} onChange={e=>setForm({...form,website_url:e.target.value})}/></label>
      <label className="block text-sm font-medium">Description<textarea required maxLength={2000} rows={3} className={fieldClass} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
      <label className="block text-sm font-medium">Status<select className={fieldClass} value={form.status} onChange={e=>setForm({...form,status:e.target.value as Project['status']})}><option value="draft">Draft — private</option><option value="published">Published — public</option><option value="archived">Archived — private</option></select></label>
      <div className="flex flex-wrap gap-2"><button type="submit" className="btn-accent inline-flex gap-2 items-center disabled:opacity-50" disabled={saving}><Plus size={16}/>{saving?'Saving…':editing?'Save project':'Create project'}</button>{editing && <button type="button" className={secondaryButton} onClick={reset} disabled={saving}>Cancel</button>}</div>
    </form>
    <section className={panelClass}><h3 className="font-heading font-semibold">Projects</h3>
      {projects.isLoading?<p role="status">Loading projects…</p>:projects.isError?<p role="alert">Unable to load projects. <button onClick={()=>projects.refetch()} className={secondaryButton}>Retry</button></p>:!projects.data?.length?<p className="text-sm text-muted-foreground">No projects yet.</p>:projects.data.map(p=><div key={p.id} className="flex items-start gap-3 justify-between border-b border-border pb-3 last:border-0">
        <div className="min-w-0"><p className="font-medium break-words">{p.title}</p><p className="text-sm text-muted-foreground break-words">{p.category} · {p.status}</p></div>
        <button type="button" className={secondaryButton+' inline-flex gap-1 items-center shrink-0'} disabled={saving} onClick={()=>{setEditing(p.id);setForm({title:p.title,description:p.description,category:p.category,website_url:p.website_url??'',status:p.status});}}><Pencil size={14}/>Edit</button>
      </div>)}
    </section>
  </div>;
}
export function AssessmentManager() {
  const {user}=useAuth();
  const [member,setMember] = useState('');
  const [scores,setScores] = useState([50,50,50,50]);
  const [saving,setSaving] = useState(false);
  const lock=useRef(false);
  const draftId=useRef<string|null>(null);
  const members=useQuery({queryKey:['braf-assessment-members',user?.id],queryFn:async()=>{
    const {data,error}=await supabase.from('profiles').select('user_id,full_name,location').eq('status','approved').order('full_name').limit(1000);
    if(error)throw error;return data;
  },retry:false});
  const history=useQuery({queryKey:['braf-assessment-history',user?.id,member],enabled:!!member,queryFn:async()=>{
    const {data,error}=await supabase.from('assessments').select('id,tis_score,talent_tier,source,created_at').eq('user_id',member).order('created_at',{ascending:false}).limit(50);
    if(error)throw error;return data;
  },retry:false});
  const score=calculateTIS(scores[0],scores[1],scores[2],scores[3]);
  const changeMember=(value:string)=>{setMember(value);draftId.current=null;};
  const changeScore=(index:number,value:number)=>{setScores(prev=>prev.map((s,i)=>i===index?value:s));draftId.current=null;};
  async function save(e:React.FormEvent){
    e.preventDefault();
    if(!member || lock.current || scores.some(v=>!Number.isInteger(v)||v<0||v>100)) return;
    lock.current=true;setSaving(true);
    try {
      draftId.current ??= crypto.randomUUID();
      const id=draftId.current;
      const {data,error}=await supabase.from('assessments').insert({id,user_id:member,potential_score:scores[0],skill_score:scores[1],consistency_score:scores[2],market_value_score:scores[3]}).select('id').single();
      const existing=error?.code==='23505'?await supabase.from('assessments').select('id').eq('id',id).eq('user_id',member).maybeSingle():null;
      if ((!data || error) && !existing?.data) throw error ?? new Error('No assessment saved');
      toast.success('Assessment recorded');draftId.current=null;await history.refetch();
    }catch{toast.error('Unable to record assessment. Please try again.');}
    finally{lock.current=false;setSaving(false);}
  }
  return <div className="space-y-3"><form className={panelClass} onSubmit={save}>
    <h3 className="font-heading font-semibold text-lg">Record member assessment</h3>
    <p className="text-sm text-muted-foreground">Select an approved member and enter the four assessed scores. The final score and tier are calculated by the database.</p>
    {members.isError?<p role="alert">Unable to load members. <button type="button" className={secondaryButton} onClick={()=>members.refetch()}>Retry</button></p>:null}
    <label className="block text-sm font-medium">Approved member<select required disabled={saving||members.isLoading} className={fieldClass} value={member} onChange={e=>changeMember(e.target.value)}><option value="">{members.isLoading?'Loading members…':'Select member'}</option>{members.data?.map(m=><option key={m.user_id} value={m.user_id}>{m.full_name || 'Unnamed member'}{m.location?' — '+m.location:''} ({m.user_id.slice(0,8)})</option>)}</select></label>
    {!members.isLoading&&!members.isError&&!members.data?.length&&<p className="text-sm text-muted-foreground">Approve a member before recording an assessment.</p>}
    <div className="grid sm:grid-cols-2 gap-2 sm:gap-3">{scoreLabels.map((label,i)=><label key={label} className="block text-sm font-medium">{label} (0–100)<input className={fieldClass} type="number" min={0} max={100} step={1} required disabled={saving} value={Number.isFinite(scores[i])?scores[i]:''} onChange={e=>changeScore(i,e.target.valueAsNumber)}/></label>)}</div>
    <p className="text-sm font-medium">Calculated score: {Number.isFinite(score)?score.toFixed(2):'—'} · {Number.isFinite(score)?getTier(score).label:'—'}</p>
    <button className="btn-accent inline-flex items-center gap-2 disabled:opacity-50" disabled={saving||!member||scores.some(v=>!Number.isInteger(v)||v<0||v>100)}><ClipboardCheck size={16}/>{saving?'Recording…':'Record assessment'}</button>
  </form>{member&&<section className={panelClass}><h3 className="font-heading font-semibold">Assessment history</h3>
    {history.isLoading?<p role="status">Loading assessments…</p>:history.isError?<p role="alert">Unable to load history.</p>:!history.data?.length?<p className="text-sm text-muted-foreground">No assessments recorded.</p>:history.data.map(a=><div key={a.id} className="flex flex-wrap justify-between gap-2 border-b border-border pb-2 text-sm"><span>{new Date(a.created_at).toLocaleDateString()} · {a.source==='admin'?'Admin recorded':'Self assessment'}</span><strong>{a.tis_score} · {a.talent_tier}</strong></div>)}
  </section>}</div>;
}
export default function PlatformManager() {
  const [params,setParams]=useSearchParams();
  const section=params.get('section')==='enrollments'?'enrollments':params.get('section')==='submissions'?'submissions':params.get('section')==='modules'?'modules':params.get('section')==='programs'?'programs':params.get('section')==='projects'?'projects':params.get('section')==='assessments'?'assessments':'website';
  const setSection=(value:string)=>setParams(previous=>{const next=new URLSearchParams(previous);next.set('section',value);return next;});
  const tabs=[{id:'website',label:'Website',icon:Globe},{id:'programs',label:'Programs',icon:Globe},{id:'modules',label:'Training modules',icon:ClipboardCheck},{id:'enrollments',label:'Enrollments',icon:ClipboardCheck},{id:'submissions',label:'Training submissions',icon:ClipboardCheck},{id:'projects',label:'Projects',icon:FolderKanban},{id:'assessments',label:'Assessments',icon:ClipboardCheck}] as const;
  return <section className="space-y-3 min-w-0">
    <div><h2 className="font-heading font-bold text-lg">Platform management</h2><p className="text-sm text-muted-foreground">Manage public content, projects and member assessments.</p></div>
    <nav className="flex flex-wrap gap-1.5" aria-label="Platform management">{tabs.map(t=><button key={t.id} type="button" aria-pressed={section===t.id} onClick={()=>setSection(t.id)} className={secondaryButton+' inline-flex gap-2 items-center '+(section===t.id?'bg-accent text-accent-foreground':'')}><t.icon size={16}/>{t.label}</button>)}</nav>
    {section==='website'?<WebsiteEditor/>:section==='programs'?<ProgramManager/>:section==='modules'?<TrainingModuleManager/>:section==='enrollments'?<EnrollmentManager/>:section==='submissions'?<TrainingSubmissionManager/>:section==='projects'?<ProjectManager/>:<AssessmentManager/>}
  </section>;
}

import { useState,useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useProgramSettings,programSettingsKey,type ProgramSettings } from '@/hooks/useProgramSettings';
import { PROGRAM_CATEGORIES } from '@/lib/programLinks';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Save } from 'lucide-react';
const field='block w-full min-w-0 mt-1 rounded-lg border border-border bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-accent';
export default function ProgramManager(){
  const query=useProgramSettings(), client=useQueryClient();
  const [category,setCategory]=useState<string>('STEM');
  const [draft,setDraft]=useState<ProgramSettings|null>(null);
  const [saving,setSaving]=useState(false);
  const lock=useRef(false);
  const value=draft??query.find(category);
  const edit=(key:keyof ProgramSettings,v:string)=>value&&setDraft({...value,[key]:v});
  async function save(e:React.FormEvent){
    e.preventDefault();
    if(!value||lock.current)return;
    const duration=value.duration?.trim()||null,frequency=value.frequency?.trim()||null,total_sessions=value.total_sessions?.trim()||null;
    if([duration,frequency,total_sessions].some(Boolean)&&![duration,frequency,total_sessions].every(Boolean)){toast.error('Complete all schedule fields, or leave all three blank.');return;}
    const fields={name:value.name.trim(),headline:value.headline.trim(),description:value.description.trim(),duration,frequency,total_sessions};
    if(!fields.name||!fields.headline||!fields.description){toast.error('Complete the program name, headline and description.');return;}
    lock.current=true;setSaving(true);
    try{
      const {data,error}=await supabase.from('program_settings').update(fields).eq('category',category).select('*').single();
      if(error||!data)throw error??new Error('No program updated');
      client.setQueryData<ProgramSettings[]>(programSettingsKey,old=>(old??[]).map(p=>p.category===category?data:p));
      setDraft(null);toast.success('Program updated.');
      void client.invalidateQueries({queryKey:programSettingsKey});
    }catch{toast.error('Unable to save program. Your changes have been kept.');}
    finally{lock.current=false;setSaving(false);}
  }
  return <section className="braf-card p-3 sm:p-4 space-y-3">
    <h3 className="font-heading font-semibold text-lg">Program details</h3>
    <p className="text-sm text-muted-foreground">Edit the public program name, overview and schedule. Existing content and projects stay linked to the original category.</p>
    <label className="block text-sm font-medium">Program<select className={field} value={category} disabled={saving} onChange={e=>{if(draft&&!window.confirm('Discard unsaved program changes?'))return;setCategory(e.target.value);setDraft(null);}}>{PROGRAM_CATEGORIES.map(c=><option key={c} value={c}>{query.name(c)}</option>)}</select></label>
    {query.isLoading?<p role="status">Loading program…</p>:!value?<p role="alert">Unable to load program. <button type="button" className="underline" onClick={()=>query.refetch()}>Retry</button></p>:<form onSubmit={save} className="space-y-3">
      <fieldset disabled={saving} className="space-y-3">
        <label className="block text-sm font-medium">Display name<input className={field} required maxLength={100} value={value.name} onChange={e=>edit('name',e.target.value)}/></label>
        <label className="block text-sm font-medium">Headline<input className={field} required maxLength={160} value={value.headline} onChange={e=>edit('headline',e.target.value)}/></label>
        <label className="block text-sm font-medium">Description<textarea className={field} required maxLength={4000} rows={5} value={value.description} onChange={e=>edit('description',e.target.value)}/></label>
        <p className="text-xs text-muted-foreground">Leave all schedule fields empty if training dates are not announced.</p>
        <div className="grid sm:grid-cols-3 gap-3">
          <label className="block text-sm font-medium">Duration<input className={field} maxLength={80} placeholder="12 weeks" value={value.duration??''} onChange={e=>edit('duration',e.target.value)}/></label>
          <label className="block text-sm font-medium">Frequency<input className={field} maxLength={80} placeholder="3 sessions / week" value={value.frequency??''} onChange={e=>edit('frequency',e.target.value)}/></label>
          <label className="block text-sm font-medium">Total sessions<input className={field} maxLength={80} placeholder="36 sessions" value={value.total_sessions??''} onChange={e=>edit('total_sessions',e.target.value)}/></label>
        </div>
      </fieldset>
      <div className="flex flex-wrap gap-2"><button className="btn-accent inline-flex items-center gap-2 disabled:opacity-50" disabled={saving||!draft}><Save size={16}/>{saving?'Saving…':'Save program'}</button>{draft&&<button type="button" disabled={saving} className="rounded-lg border border-border px-3 py-2 text-sm" onClick={()=>setDraft(null)}>Cancel changes</button>}</div>
    </form>}
  </section>;
}

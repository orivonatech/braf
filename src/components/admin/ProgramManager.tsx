import { useState,useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useProgramSettings,programSettingsKey,type ProgramSettings } from '@/hooks/useProgramSettings';
import { ACADEMIC_CATEGORIES,TALENT_CATEGORIES } from '@/lib/programLinks';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {validEnrollmentFee} from '@/lib/enrollmentPricing';
import { Save } from 'lucide-react';
const field='block w-full min-w-0 mt-1 rounded-lg border border-border bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-accent';
export default function ProgramManager({pricingOnly=false}:{pricingOnly?:boolean}){
  const query=useProgramSettings(), client=useQueryClient();
  const [category,setCategory]=useState<string>('Digital Skills');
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
    const fee_rwf=value.fee_rwf,payment_instructions=fee_rwf>0?value.payment_instructions?.trim()||null:null;
    if(pricingOnly&&(!validEnrollmentFee(fee_rwf)||fee_rwf>0&&!payment_instructions)){toast.error('Enter a valid whole-RWF price and payment instructions for paid enrollment.');return;}
    const fields=pricingOnly?{fee_rwf,payment_instructions}:{name:value.name.trim(),headline:value.headline.trim(),description:value.description.trim(),duration,frequency,total_sessions};
    if(!pricingOnly&&(!value.name.trim()||!value.headline.trim()||!value.description.trim())){toast.error('Complete the program name, headline and description.');return;}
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
    <h3 className="font-heading font-semibold text-lg">{pricingOnly?'Enrollment pricing':'Program details'}</h3>
    <p className="text-sm text-muted-foreground">{pricingOnly?'Manage fees and official payment instructions for available training.':'Edit the public program name, overview and schedule. Existing content and projects stay linked to the original category.'}</p>
    {pricingOnly&&<label className="block text-sm font-medium">Course<select aria-label="Pricing course" className={field} value={category} disabled={saving} onChange={e=>{if(draft&&!window.confirm('Discard unsaved program changes?'))return;setCategory(e.target.value);setDraft(null);}}><option>Digital Skills</option><option>Website Development</option></select></label>}
    {!pricingOnly&&<label className="block text-sm font-medium">Program<select className={field} value={category} disabled={saving} onChange={e=>{if(draft&&!window.confirm('Discard unsaved program changes?'))return;setCategory(e.target.value);setDraft(null);}}><optgroup label="Academic programs">{ACADEMIC_CATEGORIES.map(c=><option key={c} value={c}>{query.name(c)}</option>)}</optgroup><optgroup label="Talents">{TALENT_CATEGORIES.map(c=><option key={c} value={c}>{query.name(c)}</option>)}</optgroup></select></label>}
    {query.isLoading?<p role="status">Loading program…</p>:!value?<p role="alert">Unable to load program. <button type="button" className="underline" onClick={()=>query.refetch()}>Retry</button></p>:<form onSubmit={save} className="space-y-3">
      <fieldset disabled={saving} className="space-y-3">
        {!pricingOnly&&<><label className="block text-sm font-medium">Display name<input className={field} required maxLength={100} value={value.name} onChange={e=>edit('name',e.target.value)}/></label>
        <label className="block text-sm font-medium">Headline<input className={field} required maxLength={160} value={value.headline} onChange={e=>edit('headline',e.target.value)}/></label>
        <label className="block text-sm font-medium">Description<textarea className={field} required maxLength={4000} rows={5} value={value.description} onChange={e=>edit('description',e.target.value)}/></label></>}
        {pricingOnly&&<section className="rounded-lg border border-border p-3 space-y-3"><h4 className="font-semibold">Enrollment pricing</h4><label className="block text-sm font-medium">Access type<select className={field} value={value.fee_rwf===0?'free':'paid'} onChange={e=>setDraft({...value,fee_rwf:e.target.value==='free'?0:(value.fee_rwf>0?value.fee_rwf:NaN),payment_instructions:e.target.value==='free'?null:value.payment_instructions})}><option value="free">Free</option><option value="paid">Paid</option></select></label>{value.fee_rwf!==0&&<><label className="block text-sm font-medium">Program fee (RWF)<input type="number" required min={1} max={100000000} step={1} className={field} value={Number.isFinite(value.fee_rwf)?value.fee_rwf:''} onChange={e=>setDraft({...value,fee_rwf:e.target.value===''||Number(e.target.value)<=0?NaN:Number(e.target.value)})}/></label><label className="block text-sm font-medium">Payment instructions<textarea required maxLength={2000} rows={3} className={field} value={value.payment_instructions??''} onChange={e=>edit('payment_instructions',e.target.value)} placeholder="Enter the official payment method and instructions for learners."/></label></>}<p className="text-xs text-muted-foreground">Prices apply to new enrollment requests. Paid learners must have payment verified by an administrator before approval. Existing requests retain their original fee.</p></section>}
        {!pricingOnly&&<><p className="text-xs text-muted-foreground">Leave all schedule fields empty if training dates are not announced.</p>
        <div className="grid sm:grid-cols-3 gap-3">
          <label className="block text-sm font-medium">Duration<input className={field} maxLength={80} placeholder="12 weeks" value={value.duration??''} onChange={e=>edit('duration',e.target.value)}/></label>
          <label className="block text-sm font-medium">Frequency<input className={field} maxLength={80} placeholder="3 sessions / week" value={value.frequency??''} onChange={e=>edit('frequency',e.target.value)}/></label>
          <label className="block text-sm font-medium">Total sessions<input className={field} maxLength={80} placeholder="36 sessions" value={value.total_sessions??''} onChange={e=>edit('total_sessions',e.target.value)}/></label>
        </div></>}
      </fieldset>
      <div className="flex flex-wrap gap-2"><button className="btn-accent inline-flex items-center gap-2 disabled:opacity-50" disabled={saving||!draft}><Save size={16}/>{saving?'Saving…':'Save program'}</button>{draft&&<button type="button" disabled={saving} className="rounded-lg border border-border px-3 py-2 text-sm" onClick={()=>setDraft(null)}>Cancel changes</button>}</div>
    </form>}
  </section>;
}

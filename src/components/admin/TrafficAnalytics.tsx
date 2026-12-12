import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import {useAuth} from '@/hooks/useAuth';
import {kigaliDay} from '@/lib/websiteVisits';
export default function TrafficAnalytics(){
 const {user}=useAuth();
 const q=useQuery({queryKey:['braf-admin-traffic',user?.id],enabled:!!user?.id,queryFn:async()=>{
 const start=kigaliDay(new Date(Date.now()-89*86400000)),rows=[];
 for(let offset=0;;offset+=500){const {data,error}=await supabase.from('website_traffic_daily').select('*').gte('visit_day',start).order('visit_day').order('landing_group').order('source_group').range(offset,offset+499);if(error)throw error;rows.push(...(data??[]));if(!data||data.length<500)break;}
 return rows;},retry:false,staleTime:30000});
 if(q.isLoading)return <p role="status">Loading traffic analytics…</p>;
 if(q.isError)return <p role="alert">Unable to load traffic analytics. <button onClick={()=>q.refetch()} className="underline">Retry</button></p>;
 const rows=q.data??[],today=kigaliDay(),start7=kigaliDay(new Date(Date.now()-6*86400000)),start30=kigaliDay(new Date(Date.now()-29*86400000));
 const sum=(start:string)=>rows.filter(r=>r.visit_day>=start&&r.visit_day<=today).reduce((a,r)=>a+Number(r.visits),0);
 const rank=(key:'landing_group'|'source_group')=>{const totals=new Map<string,number>();for(const r of rows.filter(r=>r.visit_day>=start30)){totals.set(r[key],(totals.get(r[key])??0)+Number(r.visits));}return [...totals].sort((a,b)=>b[1]-a[1]);};
 return <section className="rounded-lg border bg-card p-4 space-y-4"><div><h3 className="font-heading font-semibold">Website traffic analytics</h3><p className="text-xs text-muted-foreground">Approximate daily browser visits, not unique people or total page views. Attribution records only the first measured public page each day.</p></div><div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{[['Today',sum(today)],['Last 7 days',sum(start7)],['Last 30 days',sum(start30)]].map(([label,count])=><div key={label} className="border rounded p-3"><p className="text-xs">{label}</p><p className="text-2xl font-bold tabular-nums">{Number(count).toLocaleString('en-RW')}</p></div>)}</div><div className="grid sm:grid-cols-2 gap-4">{(['landing_group','source_group'] as const).map(key=><div key={key}><h4 className="font-semibold text-sm mb-2">{key==='landing_group'?'Landing pages':'Traffic sources'} · 30 days</h4>{rank(key).map(([label,n])=><div className="flex justify-between gap-2 border-b py-2 text-sm" key={label}><span>{label}</span><strong>{n.toLocaleString('en-RW')}</strong></div>)}{!rank(key).length&&<p className="text-sm">No recorded visits yet.</p>}</div>)}</div><p className="text-xs text-muted-foreground">Earlier visits without attribution are unclassified. No raw referral URLs, account identifiers or location are recorded by this feature.</p></section>;
}

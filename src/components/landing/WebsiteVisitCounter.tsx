import {Users,CalendarDays} from 'lucide-react';
import {useWebsiteVisits} from '@/hooks/useWebsiteVisits';
export default function WebsiteVisitCounter({admin=false,homepage=false}:{admin?:boolean;homepage?:boolean}){
 const query=useWebsiteVisits();
 if(homepage){
  const stats=[{label:'Total website visits',value:query.data?.total,icon:Users},{label:'Visits today',value:query.data?.today,icon:CalendarDays}];
  return <section aria-label="Website visitor statistics" className="bg-card border-b border-border"><div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5"><div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 lg:gap-10"><div className="sm:flex-1"><h2 className="font-heading font-semibold text-base text-foreground">Website visitors</h2><p className="text-xs text-muted-foreground mt-1">Recorded browser visits · Rwanda time</p></div><div className="grid grid-cols-2 gap-4 sm:gap-8 sm:flex-1" aria-live="off">{stats.map(item=><div key={item.label} className="flex items-center gap-2 sm:gap-3 min-w-0"><item.icon className="text-primary shrink-0" size={22} aria-hidden="true"/><div className="min-w-0"><p className="text-2xl sm:text-3xl font-heading font-bold tabular-nums break-words text-foreground">{typeof item.value==='number'?item.value.toLocaleString('en-RW'):'—'}</p><p className="text-xs sm:text-sm text-muted-foreground">{item.label}</p></div></div>)}</div></div>{query.isError&&<p className="text-xs text-muted-foreground mt-2">Visitor statistics temporarily unavailable.</p>}</div></section>;
 }
 if(!query.isSuccess)return admin?<p className="text-sm text-muted-foreground">Website visits {query.isLoading?'loading…':'unavailable'}</p>:null;
 return <div className={admin?'rounded-lg border bg-card p-4 space-y-2':'flex items-center gap-2 text-white text-xs tabular-nums'} title="Approximate recorded browser visits, counted once per day.">
  <div className="flex items-center gap-2"><Users size={admin?20:16} aria-hidden="true"/><span className={admin?'font-semibold text-sm':'font-semibold'}>{admin?'Website traffic':'Website visits'}</span></div>
  {admin?<div className="grid grid-cols-2 gap-4"><div><p className="text-2xl font-bold tabular-nums">{query.data.total.toLocaleString('en-RW')}</p><p className="text-sm text-muted-foreground">Recorded visits</p></div><div><p className="text-2xl font-bold tabular-nums">{query.data.today.toLocaleString('en-RW')}</p><p className="text-sm text-muted-foreground">Today (Rwanda time)</p></div><p className="col-span-2 text-xs text-muted-foreground">Approximate browser visits, once per browser per day. Not verified unique people.</p></div>:<strong>{query.data.total.toLocaleString('en-RW')}</strong>}
 </div>;
}

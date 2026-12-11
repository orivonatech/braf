import {Users} from 'lucide-react';
import {useWebsiteVisits} from '@/hooks/useWebsiteVisits';
export default function WebsiteVisitCounter({admin=false}:{admin?:boolean}){
 const query=useWebsiteVisits();
 if(!query.isSuccess)return admin?<p className="text-sm text-muted-foreground">Website visits {query.isLoading?'loading…':'unavailable'}</p>:null;
 return <div className={admin?'rounded-lg border bg-card p-4 space-y-2':'flex items-center gap-2 text-white text-xs tabular-nums'} title="Approximate recorded browser visits, counted once per day.">
  <div className="flex items-center gap-2"><Users size={admin?20:16} aria-hidden="true"/><span className={admin?'font-semibold text-sm':'font-semibold'}>{admin?'Website traffic':'Website visits'}</span></div>
  {admin?<div className="grid grid-cols-2 gap-4"><div><p className="text-2xl font-bold tabular-nums">{query.data.total.toLocaleString('en-RW')}</p><p className="text-sm text-muted-foreground">Recorded visits</p></div><div><p className="text-2xl font-bold tabular-nums">{query.data.today.toLocaleString('en-RW')}</p><p className="text-sm text-muted-foreground">Today (Rwanda time)</p></div><p className="col-span-2 text-xs text-muted-foreground">Approximate browser visits, once per browser per day. Not verified unique people.</p></div>:<strong>{query.data.total.toLocaleString('en-RW')}</strong>}
 </div>;
}

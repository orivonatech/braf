import {useEffect,useRef} from 'react';
import {useLocation} from 'react-router-dom';
import {useQueryClient} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import {visitQueryKey} from '@/hooks/useWebsiteVisits';
import {dailyToken,isPublicVisit,kigaliDay,trackingAllowed,landingGroup,trafficSource} from '@/lib/websiteVisits';
export default function WebsiteVisitTracker(){
 const {pathname,search}=useLocation(),client=useQueryClient();
 const source=useRef(trafficSource(search,document.referrer));
 const completed=useRef(''),pending=useRef(false);
 useEffect(()=>{
  if(!isPublicVisit(pathname)||document.hidden)return;
  async function record(){
   if(pending.current||document.hidden)return;
   try{
    if(!trackingAllowed(localStorage,navigator as Navigator&{globalPrivacyControl?:boolean}))return;
    const day=kigaliDay();
    if(completed.current===day)return;
    const {token}=dailyToken(localStorage,day,()=>crypto.randomUUID());
    pending.current=true;
    const {error}=await supabase.from('website_visit_events').insert({visit_token:token,landing_group:landingGroup(pathname,search),source_group:source.current});
    if(!error||error.code==='23505'){completed.current=day;void client.invalidateQueries({queryKey:visitQueryKey});}
   }catch{/* Analytics must never interrupt a visitor. */}
   finally{pending.current=false;}
  }
  void record();
  document.addEventListener('visibilitychange',record);
  return()=>document.removeEventListener('visibilitychange',record);
 },[pathname,search,client]);
 return null;
}

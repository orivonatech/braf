import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import {kigaliDay} from '@/lib/websiteVisits';
export const visitQueryKey=['braf-website-visits'] as const;
export function useWebsiteVisits(){
 return useQuery({queryKey:visitQueryKey,queryFn:async()=>{
  const {data,error}=await supabase.from('website_visit_totals').select('total_visits,latest_day,daily_visits').eq('id',1).single();
  if(error)throw error;
  return {total:data.total_visits,today:data.latest_day===kigaliDay()?data.daily_visits:0};
 },staleTime:30000,refetchInterval:60000,retry:false});
}

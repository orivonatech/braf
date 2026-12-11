import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
export type ProgramSettings = Tables<'program_settings'>;
export const programSettingsKey=['braf-program-settings'] as const;
export function useProgramSettings(){
  const query=useQuery({queryKey:programSettingsKey,queryFn:async()=>{
    const {data,error}=await supabase.from('program_settings').select('*');
    if(error)throw error;
    return data;
  },retry:false});
  const find=(category:string)=>query.data?.find(p=>p.category===category);
  const name=(category:string)=>find(category)?.name??category;
  return {...query,find,name};
}

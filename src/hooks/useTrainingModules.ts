import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import type {Tables} from '@/integrations/supabase/types';
export type TrainingModule=Tables<'training_modules'>;
export const DIGITAL_SKILLS='Digital Skills';
export const modulesKey=['braf-training-modules'] as const;
export function useTrainingModules(category:string){
 return useQuery({queryKey:[...modulesKey,category],queryFn:async()=>{
  const {data,error}=await supabase.from('training_modules').select('*').eq('category',category).eq('status','published').order('position').order('id');
  if(error)throw error;
  return data??[];
 },retry:false});
}
export const modulePath=(id:string)=>'/programs/modules/'+encodeURIComponent(id);

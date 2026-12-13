import {learningCache} from '@/lib/learningCache';
import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import {useAuth} from '@/hooks/useAuth';
import type {Tables} from '@/integrations/supabase/types';
export type TrainingModule=Tables<'training_modules'>;
export const DIGITAL_SKILLS='Digital Skills';
export const modulesKey=['braf-training-modules'] as const;
export function usePublicTrainingCatalog(category:string){
 return useQuery({queryKey:[...modulesKey,'catalog',category],queryFn:async()=>{
  const {data,error}=await supabase.from('training_module_catalog').select('*').eq('category',category).order('position').order('id');
  if(error)throw error;return data??[];
 },retry:false});
}
export function useTrainingModules(category:string){
 const {user}=useAuth();
 return useQuery({queryKey:[...modulesKey,'private',user?.id,category],enabled:!!user?.id,queryFn:async()=>{
  const {data,error}=await supabase.from('training_modules').select('*').eq('category',category).eq('status','published').order('position').order('id');
  if(error)throw error;return data??[];
 },...learningCache});
}
export const modulePath=(id:string)=>'/programs/modules/'+encodeURIComponent(id);

export const studyPath=(id:string)=>'/learn/'+encodeURIComponent(id);

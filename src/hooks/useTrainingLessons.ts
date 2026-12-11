import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import type {Tables} from '@/integrations/supabase/types';
export type TrainingLesson=Tables<'training_lessons'>;
export const lessonsKey=['braf-training-lessons'] as const;
export function useTrainingLessons(moduleId:string){
 return useQuery({queryKey:[...lessonsKey,moduleId],enabled:!!moduleId,queryFn:async()=>{
  const {data,error}=await supabase.from('training_lessons').select('*').eq('module_id',moduleId).eq('status','published').order('position');
  if(error)throw error;
  return data??[];
 },staleTime:0,retry:false});
}

import {useAuth} from '@/hooks/useAuth';
import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import type {Tables} from '@/integrations/supabase/types';
export type TrainingLesson=Tables<'training_lessons'>;
export const lessonsKey=['braf-training-lessons'] as const;
export function useTrainingLessons(moduleId:string,draft=false){
 const {user}=useAuth();
 return useQuery({queryKey:[...lessonsKey,user?.id,moduleId,draft],enabled:!!user?.id&&!!moduleId,queryFn:async()=>{
  const {data,error}=await supabase.from('training_lessons').select('*').eq('module_id',moduleId).in('status',draft?['draft','published']:['published']).order('position');
  if(error)throw error;
  return data??[];
 },staleTime:0,gcTime:0,retry:false});
}

import {useAuth} from '@/hooks/useAuth';
import {learningCache} from '@/lib/learningCache';
import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import type {Tables} from '@/integrations/supabase/types';
export type TrainingLesson=Tables<'training_lessons'>;
export const lessonsKey=['braf-training-lessons'] as const;
export function lessonQuery(account:string|undefined,moduleId:string,draft=false){
 return {queryKey:[...lessonsKey,account,moduleId,draft],queryFn:async()=>{
  const {data,error}=await supabase.from('training_lessons').select('*').eq('module_id',moduleId).in('status',draft?['draft','published']:['published']).order('position');
  if(error)throw error;
  return data??[];
 },...learningCache,...(draft?{staleTime:0,gcTime:0}:{})};
}
export function useTrainingLessons(moduleId:string,draft=false){const {user}=useAuth();return useQuery({...lessonQuery(user?.id,moduleId,draft),enabled:!!user?.id&&!!moduleId});}

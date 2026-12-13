import type {QueryClient} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import {learningCache} from '@/lib/learningCache';
import {lessonQuery} from '@/hooks/useTrainingLessons';
import {modulesKey} from '@/hooks/useTrainingModules';
import {positionQuery,progressQuery} from '@/hooks/useStudyRecord';
export function quizCountQuery(account:string,id:string,draft=false){return {queryKey:['braf-player-quiz-count',account,id,draft],queryFn:async()=>{const {count,error}=await supabase.from('training_practice_questions').select('id',{count:'exact',head:true}).eq('module_id',id).in('status',draft?['draft','published']:['published']);if(error)throw error;return count??0;},...learningCache,...(draft?{staleTime:0,gcTime:0}:{})};}
export function playerQuery(account:string,id:string,category:string){return {queryKey:[...modulesKey,'player',account,id],queryFn:async()=>{const {data,error}=await supabase.from('training_modules').select('*').eq('id',id).eq('category',category).eq('status','published').maybeSingle();if(error)throw error;return data;},...learningCache};}
export function warmStudy(client:QueryClient,account:string,id:string,category:string,admin=false){
 if(!account||!id)return;
 void client.prefetchQuery(playerQuery(account,id,category));
 void client.prefetchQuery(lessonQuery(account,id));
 void client.prefetchQuery(quizCountQuery(account,id));
 if(!admin){void client.prefetchQuery(positionQuery(account,id));void client.prefetchQuery(progressQuery(account,id));}
}
export function warmActivity(kind:string){
 switch(kind){
 case 'practice':return import('@/components/learning/GuidedTutorial');
 case 'excel-full':case 'excel-quiz':return import('@/components/learning/ExcelFullCourse');
 case 'powerpoint-full':case 'powerpoint-quiz':return import('@/components/learning/PowerPointCourse');
 case 'internet-skills':case 'internet-quiz':return import('@/components/learning/InternetSkillsCourse');
 case 'workspace-advanced':return import('@/components/learning/WorkspaceAdvancedLab');
 case 'workspace-reference':case 'workspace-quiz':return import('@/components/learning/WorkspaceReferenceLab');
 case 'computer-reference':case 'computer-quiz':return import('@/components/learning/ComputerReferenceLab');
 default:return Promise.resolve();
 }
}

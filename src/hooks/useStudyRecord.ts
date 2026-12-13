import {learningCache} from '@/lib/learningCache';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useRef,useState} from 'react';
import {supabase} from '@/integrations/supabase/client';
import type {Tables} from '@/integrations/supabase/types';
export const positionKey=['braf-study-positions'] as const;
export const progressKey=['braf-topic-progress'] as const;
type Position=Tables<'training_study_positions'>;
type Progress=Tables<'training_topic_progress'>;
export function positionQuery(account:string,moduleId:string){return {queryKey:[...positionKey,account,moduleId],queryFn:async()=>{
 const {data,error}=await supabase.from('training_study_positions').select('*').eq('user_id',account).eq('module_id',moduleId).maybeSingle();
 if(error)throw error;return data;
 },...learningCache};}
export function progressQuery(account:string,moduleId:string){return {queryKey:[...progressKey,account,moduleId],queryFn:async()=>{
 const rows:Progress[]=[];
 for(let from=0;;from+=500){const {data,error}=await supabase.from('training_topic_progress').select('*').eq('user_id',account).eq('module_id',moduleId).order('topic_key').range(from,from+499);if(error)throw error;rows.push(...(data??[]));if(!data||data.length<500)break;}return rows;
 },...learningCache};}
export function useStudyRecord(account:string,moduleId:string,enabled:boolean){
 const client=useQueryClient();
 const pk=[...positionKey,account,moduleId],ck=[...progressKey,account,moduleId];
 const position=useQuery({...positionQuery(account,moduleId),enabled});
 const progress=useQuery({...progressQuery(account,moduleId),enabled});
 const queue=useRef<Promise<unknown>>(Promise.resolve()),[saving,setSaving]=useState(false),[saveError,setSaveError]=useState(false);
 async function writePosition(topic:string,notes?:string){
  if(!enabled)return false;
  setSaving(true);
  const values=notes===undefined?{topic_key:topic}:{topic_key:topic,notes};
  const run=async()=>{
   const patch=async()=>supabase.from('training_study_positions').update(values).eq('user_id',account).eq('module_id',moduleId).select('*').maybeSingle();
   let {data,error}=await patch();if(error)throw error;
   if(!data){const inserted=await supabase.from('training_study_positions').insert({user_id:account,module_id:moduleId,...values}).select('*').single();data=inserted.data;error=inserted.error;if(error?.code==='23505'){const updated=await patch();data=updated.data;error=updated.error;}if(error||!data)throw error??new Error('Position not saved');}
   client.setQueryData<Position|null>(pk,data);void client.invalidateQueries({queryKey:[...positionKey,account,'latest']});return true;
  };
  const task=queue.current.catch(()=>{}).then(run);queue.current=task;
  try{const result=await task;setSaveError(false);return result;}catch{setSaveError(true);return false;}finally{if(queue.current===task)setSaving(false);}
 }
 async function complete(topic:string){
  if(!enabled)return false;
  const {error}=await supabase.from('training_topic_progress').insert({user_id:account,module_id:moduleId,topic_key:topic});
  if(error&&error.code!=='23505')return false;
  client.setQueryData<Progress[]>(ck,old=>old?.some(p=>p.topic_key===topic)?old:[...(old??[]),{user_id:account,module_id:moduleId,topic_key:topic,completed_at:new Date().toISOString()}]);
  return true;
 }
 return {position,progress,writePosition,complete,saving,saveError};
}
export function useLatestStudyModule(account:string){
 return useQuery({queryKey:[...positionKey,account,'latest'],enabled:!!account,queryFn:async()=>{const {data,error}=await supabase.from('training_study_positions').select('module_id').eq('user_id',account).order('updated_at',{ascending:false}).limit(1).maybeSingle();if(error)throw error;return data?.module_id??null;},staleTime:0,gcTime:0,retry:false});
}

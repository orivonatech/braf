import {useRef,useState} from 'react';
import {topicKey} from '@/lib/studyPages';
import {toast} from 'sonner';
export type ReviewStore={completed:ReadonlySet<string>;complete:(key:string)=>Promise<boolean>};
export function workshopReviewKey(namespace:string,index:number,content:unknown){
 return topicKey({id:'workshop-'+namespace+'-'+(index+1),title:'Review',text:JSON.stringify(content)},'v1');
}
// These are voluntary self-study records, never official grades.
export function useWorkshopReview(store:ReviewStore|undefined,namespace:string,items:readonly unknown[]){
 const [local,setLocal]=useState<Record<number,boolean>>({});
 const [saving,setSaving]=useState(false),lock=useRef(false);
 const keys=items.map((item,i)=>workshopReviewKey(namespace,i,item));
 const reviewed=store?Object.fromEntries(keys.flatMap((key,i)=>store.completed.has(key)?[[i,true]]:[])) as Record<number,boolean>:local;
 async function mark(i:number){
  if(!keys[i]||lock.current)return false;
  if(reviewed[i])return true;
  if(!store){setLocal(old=>({...old,[i]:true}));return true;}
  lock.current=true;setSaving(true);
  try{if(await store.complete(keys[i]))return true;toast.error('Unable to save study progress. Please try again.');return false;}
  catch{toast.error('Unable to save study progress. Please try again.');return false;}
  finally{lock.current=false;setSaving(false);}
 }
 return {reviewed,mark,saving,persistent:!!store};
}

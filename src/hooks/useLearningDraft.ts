import {useCallback,useRef,useState} from 'react';
import type {SetStateAction} from 'react';
export function draftKey(account:string|undefined,module:string,activity:string,revision:unknown){
 if(!account||!module)return null;
 let hash=2166136261;for(const c of JSON.stringify(revision)??'')hash=Math.imul(hash^c.charCodeAt(0),16777619);
 return 'braf-learning-draft:v1:'+encodeURIComponent(account)+':'+encodeURIComponent(module)+':'+activity+':'+(hash>>>0).toString(16);
}
export function readDraft<T>(key:string|null,fallback:T,validate:(v:unknown)=>v is T):T{
 if(!key)return fallback;
 try{const raw=sessionStorage.getItem(key);if(raw===null)return fallback;const v:unknown=JSON.parse(raw);return validate(v)?v:fallback;}catch{return fallback;}
}
export function writeDraft<T>(key:string|null,value:T):boolean{
 if(!key)return false;
 try{sessionStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}
}
export function clearDraft(key:string|null){if(key)try{sessionStorage.removeItem(key);}catch{/* optional browser storage */}}
export const bool=(v:unknown):v is boolean=>typeof v==='boolean';
export const boundedInt=(max:number)=>(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<max;
export const boundedText=(max:number)=>(v:unknown):v is string=>typeof v==='string'&&v.length<=max;
export function validAnswers(limits:Record<string,number>){return (v:unknown):v is Record<string,number>=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.entries(v).every(([k,n])=>Object.prototype.hasOwnProperty.call(limits,k)&&boundedInt(limits[k])(n));}
// The caller must remount when its account/module/revision key changes.
export function useLearningDraft<T>(key:string|null,initial:T,validate:(v:unknown)=>v is T){
 const [value,setValue]=useState(()=>readDraft(key,initial,validate));
 const current=useRef(value);
 const [saved,setSaved]=useState<boolean|null>(null);
 const set=useCallback((next:SetStateAction<T>)=>{
  const value=typeof next==='function'?(next as (old:T)=>T)(current.current):next;
  current.current=value;setValue(value);setSaved(writeDraft(key,value));
 },[key]);
 const clear=useCallback(()=>{clearDraft(key);current.current=initial;setValue(initial);setSaved(null);},[key,initial]);
 return [value,set,saved,clear] as const;
}
export function useQuizDraft(key:string|null,limits:Record<string,number>){
 const [index,setIndex,indexSaved]=useLearningDraft(key?key+':index':null,0,boundedInt(Object.keys(limits).length));
 const [answers,setAnswers,answersSaved]=useLearningDraft<Record<string,number>>(key?key+':answers':null,{},validAnswers(limits));
 const [finished,setFinished,finishedSaved]=useLearningDraft(key?key+':finished':null,false,bool);
 const [started,setStarted,startedSaved]=useLearningDraft(key?key+':started':null,false,bool);
 const statuses=[indexSaved,answersSaved,finishedSaved,startedSaved];
 return {index,setIndex,answers,setAnswers,finished,setFinished,started,setStarted,storageFailed:!!key&&statuses.includes(false),canSave:!!key};
}

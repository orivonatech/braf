export type SubmissionStatus='submitted'|'approved'|'revision_requested';
export const statusLabel=(status:SubmissionStatus|undefined)=>status==='approved'?'Completed':status==='submitted'?'Awaiting review':status==='revision_requested'?'Revision requested':'Not started';
export function trainingProgress(modules:{id:string}[],submissions:{module_id:string;status:SubmissionStatus}[]){
 const completed=new Set(submissions.filter(s=>s.status==='approved').map(s=>s.module_id));
 const total=modules.length;
 const count=modules.filter(m=>completed.has(m.id)).length;
 return {total,completed:count,percent:total?Math.round(count/total*100):0};
}
export function latestSubmissions<T extends {module_id:string;status:SubmissionStatus;submitted_at:string;id:string}>(rows:T[]){
 const result=new Map<string,T>();
 for(const row of [...rows].sort((a,b)=>b.submitted_at.localeCompare(a.submitted_at)||b.id.localeCompare(a.id))){
  const existing=result.get(row.module_id);
  if(!existing||((row.status==='approved'||row.status==='submitted')&&existing.status==='revision_requested'))result.set(row.module_id,row);
 }
 return result;
}

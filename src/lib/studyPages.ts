export type StudyPage={key:string;title:string;text:string};
export function studyPages(text:string,fallback:string):StudyPage[]{
 const pages:StudyPage[]=[];
 let title=fallback,lines:string[]=[];
 function flush(){
  const body=lines.join('\n').trim();
  if(!body)return;
  const paragraphs=body.split(/\n\s*\n/);let group:string[]=[],words=0,part=0;
  function emit(){if(group.length){part++;pages.push({key:String(pages.length+1),title:title+(part>1?' (continued)':''),text:group.join('\n\n')});group=[];words=0;}}
  for(const p of paragraphs){const n=p.trim().split(/\s+/).length;if(group.length&&words+n>150)emit();group.push(p);words+=n;}
  emit();lines=[];
 }
 for(const line of text.replace(/\r\n?/g,'\n').split('\n')){
  const heading=/^#{1,3}\s+(.+)$/.exec(line.trim());
  if(heading){flush();title=heading[1];lines=[];}else lines.push(line);
 }
 flush();return pages;
}
export function validStep(value:string|null,count:number){const n=Number(value??'1');return Number.isInteger(n)&&n>0&&n<=count?n-1:0;}
export function readCursor(account:string,module:string):string|null{try{return localStorage.getItem('braf-study:'+account+':'+module);}catch{return null;}}
export function saveCursor(account:string,module:string,step:string){try{localStorage.setItem('braf-study:'+account+':'+module,step);localStorage.setItem('braf-study-last:'+account,module);}catch{/* Browser storage is optional. */}}
export function lastModule(account:string):string|null{try{return localStorage.getItem('braf-study-last:'+account);}catch{return null;}}

export function topicKey(step:{id:string;title:string;text:string},revision=''){
 // Include the text revision so changed topics are not credited automatically.
 let hash=2166136261;
 for(const char of step.title+'\n'+step.text+'\n'+revision){hash=Math.imul(hash^char.charCodeAt(0),16777619);}
 return step.id+'-'+(hash>>>0).toString(16);
}
export function studyCompletion(keys:string[],completed:ReadonlySet<string>){
 const total=keys.length,count=keys.filter(k=>completed.has(k)).length;
 return {total,count,percent:total?Math.round(count/total*100):0};
}

/** Presentation-only labels: never change the persisted topic key or ordering. */
export function studyDisplayTitle(title:string){
 return title.replace(/^Tutor pathway — beginner to intermediate \(v1\)/i,'Learning pathway')
  .replace(/^Beginner — foundations/i,'Core concepts')
  .replace(/^Intermediate — worked example/i,'Worked example')
  .replace(/^Independent practice and verification/i,'Independent practice');
}
export function studyTopicLayout(text:string,hasDemo:boolean,objective:boolean){
 if(!hasDemo)return 'reading';
 if(objective||text.replace(/\[diagram:[^\]]+\]/g,'').trim().split(/\s+/).filter(Boolean).length<85)return 'stacked';
 return 'paired';
}

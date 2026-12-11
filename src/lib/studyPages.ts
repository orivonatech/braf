export type StudyPage={key:string;title:string;text:string};
export function studyPages(text:string,fallback:string):StudyPage[]{
 const pages:StudyPage[]=[];
 let title=fallback,lines:string[]=[];
 function flush(){
  const body=lines.join('\n').trim();
  if(!body)return;
  const paragraphs=body.split(/\n\s*\n/);let group:string[]=[],words=0,part=0;
  function emit(){if(group.length){part++;pages.push({key:String(pages.length+1),title:title+(part>1?' (continued)':''),text:group.join('\n\n')});group=[];words=0;}}
  for(const p of paragraphs){const n=p.trim().split(/\s+/).length;if(group.length&&words+n>220)emit();group.push(p);words+=n;}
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

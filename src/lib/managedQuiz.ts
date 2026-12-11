// Preserve the original supplemental quiz step IDs and their numeric positions.
export function managedQuizActivity(title:string,category:string){
 if(category!=='Digital Skills')return 'quiz';
 if(/\bexcel\b/i.test(title))return 'excel-quiz';
 if(/power\s*point/i.test(title))return 'powerpoint-quiz';
 if(/google workspace|google suite|g suite|google productivity/i.test(title))return 'workspace-quiz';
 if(/internet|web browsing/i.test(title))return 'internet-quiz';
 return 'quiz';
}
export function canonicalQuizActivity(id:string,primary:string){
 return id==='quiz'||id==='computer-quiz'?primary:id;
}

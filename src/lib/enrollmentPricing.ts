export const digitalEnrollmentPath='/enroll/digital-skills';
export const digitalEnrollmentParam='enroll=digital-skills';
export function enrollmentFeeLabel(fee:number|null|undefined){
 return fee===null||fee===undefined?'Fee unavailable':fee===0?'Free':new Intl.NumberFormat('en-RW').format(fee)+' RWF';
}
export function validEnrollmentFee(fee:number){return Number.isInteger(fee)&&fee>=0&&fee<=100000000;}

export const learningCourses=['Digital Skills','Website Development'] as const;
export type LearningCourse=typeof learningCourses[number];
export function isLearningCourse(value:string):value is LearningCourse{return (learningCourses as readonly string[]).includes(value);}
export function enrollmentCourse(slug:string|null):LearningCourse|null{return slug==='digital-skills'?'Digital Skills':slug==='website-development'?'Website Development':null;}
export function enrollmentSlug(category:LearningCourse){return category==='Digital Skills'?'digital-skills':'website-development';}
export function enrollmentPath(category:LearningCourse){return '/enroll/'+enrollmentSlug(category);}
export function enrollmentParam(category:LearningCourse){return 'enroll='+enrollmentSlug(category);}
export function learningPath(category:string){return '/dashboard?tab=learning'+(category==='Website Development'?'&course=website-development':'');}
export function courseAvailable(category:string,rows:readonly {category:string}[]|undefined){return category==='Digital Skills'||category==='Website Development'&&(rows?.filter(row=>row.category===category).length??0)>=5;}

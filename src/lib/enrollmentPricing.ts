export const digitalEnrollmentPath='/enroll/digital-skills';
export const digitalEnrollmentParam='enroll=digital-skills';
export function enrollmentFeeLabel(fee:number|null|undefined){
 return fee===null||fee===undefined?'Fee unavailable':fee===0?'Free':new Intl.NumberFormat('en-RW').format(fee)+' RWF';
}
export function validEnrollmentFee(fee:number){return Number.isInteger(fee)&&fee>=0&&fee<=100000000;}

import { PROGRAM_CATEGORIES, STEM_PROJECT_CATEGORY, ACHIEVEMENTS_CATEGORY, HOLIDAY_CAMP_CATEGORY, resolveProgramCategory, isTalentCategory } from '@/lib/programLinks';
export const ARTICLE_PAGE_SIZE=10;
export function articlePage(value:string|null):number {
  if(!value||!/^\d+$/.test(value))return 1;
  const page=Number(value);
  return Number.isSafeInteger(page)&&page>=1&&page<=100000?page:1;
}
export function articleRange(page:number){const from=(page-1)*ARTICLE_PAGE_SIZE;return [from,from+ARTICLE_PAGE_SIZE-1] as const;}
export function categoryValues(category:string):string[]{
  const values=[...PROGRAM_CATEGORIES,'Arts & Design','Sports & Athletics','Business'];
  if(category===STEM_PROJECT_CATEGORY||category===ACHIEVEMENTS_CATEGORY||category===HOLIDAY_CAMP_CATEGORY)return [category];
  if(category==='all')return values;
  if(category==='academic')return values.filter(value=>!isTalentCategory(resolveProgramCategory(value)));
  return values.filter(value=>resolveProgramCategory(value)===category);
}
export function titleSearchPattern(value:string):string {
  // PostgREST uses * as an alias for %, so remove it rather than allow unintentional wildcard expansion.
  return '%'+value.trim().slice(0,150).replace(/\*/g,'').replace(/[\\%_]/g,'\\$&')+'%';
}
export function formatArticleDate(value:string|null|undefined):string|null{
  if(!value||!Number.isFinite(Date.parse(value)))return null;
  return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Africa/Kigali'}).format(new Date(value));
}

export const PROGRAM_CATEGORIES = [
  'Digital Skills', 'Website Development', 'Arts', 'Languages', 'Photography', 'Videography',
  'Sports (Volleyball & Basketball)', 'Martial Arts (KungFu & Karate)',
  'Business / Financial Literacy', 'Coaching & Refereeing',
] as const;
export type ProgramCategory = typeof PROGRAM_CATEGORIES[number];
export const TALENT_CATEGORIES=['Arts','Sports (Volleyball & Basketball)','Martial Arts (KungFu & Karate)'] as const;
export type TalentCategory=typeof TALENT_CATEGORIES[number];
export function isTalentCategory(category:string):category is TalentCategory{return (TALENT_CATEGORIES as readonly string[]).includes(category);}
export const ACADEMIC_CATEGORIES=PROGRAM_CATEGORIES.filter(category=>!isTalentCategory(category));
// Retain the database category for existing project articles and admin editing.
export const STEM_PROJECT_CATEGORY='STEM' as const;
export const STEM_PROJECT_LINK='/#stem-projects';
export const ACHIEVEMENTS_CATEGORY='Achievements & Competitions' as const;
export const ACHIEVEMENTS_LINK='/#achievements';
export const HOLIDAY_CAMP_CATEGORY='Holiday Camp' as const;
export const HOLIDAY_CAMP_LINK='/#holiday-camp';
export const CONTENT_CATEGORIES=[...PROGRAM_CATEGORIES,STEM_PROJECT_CATEGORY,ACHIEVEMENTS_CATEGORY,HOLIDAY_CAMP_CATEGORY] as const;
export type ContentCategory=typeof CONTENT_CATEGORIES[number];
export function resolveContentCategory(value:string|null):ContentCategory|'all'{
 return value===HOLIDAY_CAMP_CATEGORY?HOLIDAY_CAMP_CATEGORY:value===ACHIEVEMENTS_CATEGORY?ACHIEVEMENTS_CATEGORY:value===STEM_PROJECT_CATEGORY?STEM_PROJECT_CATEGORY:resolveProgramCategory(value);
}
export const programSlugs:Record<ProgramCategory,string>={
 'Digital Skills':'digital-skills','Website Development':'website-development','Arts':'arts','Languages':'languages','Photography':'photography','Videography':'videography','Sports (Volleyball & Basketball)':'sports','Martial Arts (KungFu & Karate)':'martial-arts','Business / Financial Literacy':'business-financial-literacy','Coaching & Refereeing':'coaching-refereeing'
};
export function programLink(category: ProgramCategory){return (isTalentCategory(category)?'/talents#':'/programs/')+programSlugs[category];}
export function categoryFromSlug(slug:string|undefined){return PROGRAM_CATEGORIES.find(c=>programSlugs[c]===slug)??'all';}
export function resolveProgramCategory(value: string | null): ProgramCategory | 'all' {
  const aliases: Record<string,ProgramCategory> = {'Arts & Design':'Arts','Sports & Athletics':'Sports (Volleyball & Basketball)','Business':'Business / Financial Literacy'};
  return PROGRAM_CATEGORIES.find(category=>category===value) ?? (value && Object.prototype.hasOwnProperty.call(aliases,value) ? aliases[value] : 'all');
}

export function programArticleLink(id:string) {
  return '/programs/articles/'+encodeURIComponent(id);
}
export function isProgramArticleId(id:string|undefined): id is string {
  return typeof id==='string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

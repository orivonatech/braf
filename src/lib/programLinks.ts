export const PROGRAM_CATEGORIES = [
  'Digital Skills', 'Website Development', 'Arts', 'Languages', 'Photography', 'Videography',
  'Sports (Volleyball & Basketball)', 'Martial Arts (KungFu & Karate)',
  'Business / Financial Literacy', 'Coaching & Refereeing',
] as const;
export type ProgramCategory = typeof PROGRAM_CATEGORIES[number];
// Retain the database category for existing project articles and admin editing.
export const STEM_PROJECT_CATEGORY='STEM' as const;
export const STEM_PROJECT_LINK='/#stem-projects';
export const CONTENT_CATEGORIES=[...PROGRAM_CATEGORIES,STEM_PROJECT_CATEGORY] as const;
export type ContentCategory=typeof CONTENT_CATEGORIES[number];
export function resolveContentCategory(value:string|null):ContentCategory|'all'{
 return value===STEM_PROJECT_CATEGORY?STEM_PROJECT_CATEGORY:resolveProgramCategory(value);
}
export const programSlugs:Record<ProgramCategory,string>={
 'Digital Skills':'digital-skills','Website Development':'website-development','Arts':'arts','Languages':'languages','Photography':'photography','Videography':'videography','Sports (Volleyball & Basketball)':'sports','Martial Arts (KungFu & Karate)':'martial-arts','Business / Financial Literacy':'business-financial-literacy','Coaching & Refereeing':'coaching-refereeing'
};
export function programLink(category: ProgramCategory){return '/programs/'+programSlugs[category];}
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

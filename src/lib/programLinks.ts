export const PROGRAM_CATEGORIES = [
  'Digital Skills', 'Website Development', 'STEM', 'Arts', 'Languages', 'Photography', 'Videography',
  'Sports (Volleyball & Basketball)', 'Martial Arts (KungFu & Karate)',
  'Business / Financial Literacy', 'Coaching & Refereeing',
] as const;
export type ProgramCategory = typeof PROGRAM_CATEGORIES[number];
export function programLink(category: ProgramCategory) {
  return '/programs?'+new URLSearchParams({category}).toString();
}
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

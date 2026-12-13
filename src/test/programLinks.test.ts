import { describe, expect, it } from 'vitest';
import { PROGRAM_CATEGORIES, ACADEMIC_CATEGORIES, TALENT_CATEGORIES, isTalentCategory, programLink, categoryFromSlug, resolveProgramCategory, programArticleLink, isProgramArticleId, resolveContentCategory, STEM_PROJECT_LINK } from '@/lib/programLinks';
describe('footer program links', () => {
  it.each(PROGRAM_CATEGORIES)('round trips %s',category=>{
    const url=new URL(programLink(category),'https://braf.vercel.app');
    if(isTalentCategory(category)){expect(url.pathname).toBe('/talents');expect(categoryFromSlug(url.hash.slice(1))).toBe(category);}else{expect(url.pathname).toMatch(/^\/programs\/[a-z-]+$/);expect(categoryFromSlug(url.pathname.split('/')[2])).toBe(category);}
  });
  it('separates seven academic and three talent categories',()=>{expect(ACADEMIC_CATEGORIES).toHaveLength(7);expect(TALENT_CATEGORIES).toHaveLength(3);for(const c of TALENT_CATEGORIES){expect(isTalentCategory(c)).toBe(true);expect(programLink(c)).toMatch(/^\/talents#[a-z-]+$/);}expect(ACADEMIC_CATEGORIES.every(c=>programLink(c).startsWith('/programs/'))).toBe(true);});
  it('maps existing administrator categories to public program categories',()=>{
    expect(resolveProgramCategory('Arts & Design')).toBe('Arts');
    expect(resolveProgramCategory('Sports & Athletics')).toBe('Sports (Volleyball & Basketball)');
    expect(resolveProgramCategory('Business')).toBe('Business / Financial Literacy');
    expect(resolveProgramCategory('constructor')).toBe('all');
  });
  it('safely falls back for unknown categories',()=>{
    expect(resolveProgramCategory(null)).toBe('all');
    expect(resolveProgramCategory('STEM')).toBe('all');
    expect(PROGRAM_CATEGORIES).toHaveLength(10);
    expect(resolveContentCategory('STEM')).toBe('STEM');
    expect(resolveContentCategory('Achievements & Competitions')).toBe('Achievements & Competitions');
    expect(resolveProgramCategory('Achievements & Competitions')).toBe('all');
    expect(resolveContentCategory('Holiday Camp')).toBe('Holiday Camp');
    expect(resolveProgramCategory('Holiday Camp')).toBe('all');
    expect(STEM_PROJECT_LINK).toBe('/#stem-projects');
    expect(resolveProgramCategory('<script>')).toBe('all');
  });
});

describe('shareable program articles',()=>{
  const id='933be5ff-3542-4766-93c5-647428c3bc38';
  it('creates stable article paths',()=>expect(programArticleLink(id)).toBe('/programs/articles/'+id));
  it('validates the database id before querying',()=>{expect(isProgramArticleId(id)).toBe(true);expect(isProgramArticleId(undefined)).toBe(false);expect(isProgramArticleId('../admin')).toBe(false);});
});

import { describe, expect, it } from 'vitest';
import { PROGRAM_CATEGORIES, programLink, resolveProgramCategory } from '@/lib/programLinks';
describe('footer program links', () => {
  it.each(PROGRAM_CATEGORIES)('round trips %s',category=>{
    const url=new URL(programLink(category),'https://braf.vercel.app');
    expect(url.pathname).toBe('/programs');
    expect(resolveProgramCategory(url.searchParams.get('category'))).toBe(category);
  });
  it('safely falls back for unknown categories',()=>{
    expect(resolveProgramCategory(null)).toBe('all');
    expect(resolveProgramCategory('STEM')).toBe('all');
    expect(resolveProgramCategory('<script>')).toBe('all');
  });
});

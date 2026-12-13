import {describe,it,expect} from 'vitest';
import {articlePage,articleRange,categoryValues,titleSearchPattern,formatArticleDate} from '@/lib/articleCatalog';
describe('article catalog pagination',()=>{
  it('requests ten rows per page without overlap',()=>{expect(articleRange(1)).toEqual([0,9]);expect(articleRange(2)).toEqual([10,19]);});
  it('validates URL page numbers',()=>{expect(articlePage('2')).toBe(2);for(const v of [null,'0','-2','NaN','2.5','99999999999'])expect(articlePage(v)).toBe(1);});
  it('keeps legacy content within its program',()=>{expect(categoryValues('STEM')).toEqual(['STEM']);expect(categoryValues('Arts')).toEqual(['Arts','Arts & Design']);expect(categoryValues('all')).not.toContain('STEM');expect(categoryValues('all')).toContain('Digital Skills');});
  it('keeps achievements separate from academic and talent content',()=>{expect(categoryValues('Achievements & Competitions')).toEqual(['Achievements & Competitions']);expect(categoryValues('all')).not.toContain('Achievements & Competitions');expect(categoryValues('academic')).not.toContain('Achievements & Competitions');});
  it('keeps holiday camp separate from academic and talent content',()=>{expect(categoryValues('Holiday Camp')).toEqual(['Holiday Camp']);expect(categoryValues('all')).not.toContain('Holiday Camp');expect(categoryValues('academic')).not.toContain('Holiday Camp');});
  it('escapes title search wildcard characters',()=>expect(titleSearchPattern('100%_')).toBe('%100\\%\\_%'));
  it('shows dates in Kigali time',()=>{expect(formatArticleDate('2026-12-11T23:00:00Z')).toBe('12 Dec 2026');expect(formatArticleDate(null)).toBeNull();});
});

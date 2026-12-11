import { describe,it,expect } from 'vitest';
import { safeProjectUrl, WEBSITE_DEVELOPMENT } from '@/lib/projectPortfolio';
import { PROGRAM_CATEGORIES } from '@/lib/programLinks';
describe('website project portfolio',()=>{
  it('uses an existing program category',()=>expect(PROGRAM_CATEGORIES).toContain(WEBSITE_DEVELOPMENT));
  it('accepts HTTPS project sites',()=>expect(safeProjectUrl('https://example.com/work')).toBe('https://example.com/work'));
  it.each([null,'','javascript:alert(1)','http://example.com','//example.com','https://user:secret@example.com','https://example.com/a b','https://example.com\\abc','https://'])('rejects invalid URL %s',url=>expect(safeProjectUrl(url)).toBeNull());
});

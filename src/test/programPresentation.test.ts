import {describe,it,expect} from 'vitest';
import {showArticleSection,categoryDescriptions} from '@/lib/programPresentation';
import {PROGRAM_CATEGORIES} from '@/lib/programLinks';
describe('compact public program catalog',()=>{
 it('hides genuinely empty published article sections',()=>{expect(showArticleSection('success',0,'')).toBe(false);expect(showArticleSection('success',1,'')).toBe(true);});
 it('keeps search recovery and loading/errors visible',()=>{expect(showArticleSection('success',0,'AquaSmart')).toBe(true);expect(showArticleSection('pending',0,'')).toBe(true);expect(showArticleSection('error',0,'')).toBe(true);});
 it('provides descriptions for all eleven programs',()=>{expect(PROGRAM_CATEGORIES.every(c=>!!categoryDescriptions[c]?.body)).toBe(true);});
});

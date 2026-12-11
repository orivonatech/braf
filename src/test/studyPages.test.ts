import {describe,it,expect} from 'vitest';
import {studyPages,validStep} from '@/lib/studyPages';
describe('study pages',()=>{
 it('separates headings while preserving content',()=>expect(studyPages('## History\nEarly computers.\n\n## Memory\n[diagram:memory-hierarchy]\n\nRAM and storage.','Study')).toEqual([{key:'1',title:'History',text:'Early computers.'},{key:'2',title:'Memory',text:'[diagram:memory-hierarchy]\n\nRAM and storage.'}]));
 it('keeps unstructured lessons readable',()=>expect(studyPages('Plain study notes.','Study')).toEqual([{key:'1',title:'Study',text:'Plain study notes.'}]));
 it('validates the requested topic',()=>{expect(validStep('2',4)).toBe(1);expect(validStep('99',4)).toBe(0);expect(validStep('-1',4)).toBe(0);});
});

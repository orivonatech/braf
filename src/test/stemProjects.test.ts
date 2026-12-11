import {describe,it,expect} from 'vitest';
import {stemSummary,stemImages,shortProjectSummary} from '@/lib/stemProjects';
describe('STEM project summaries and images',()=>{
 it('describes AquaSmart as in development rather than an operational pilot',()=>{
 const summary=stemSummary({id:'933be5ff-3542-4766-93c5-647428c3bc38',title:'AquaSmart',description:'Full original article'});
 expect(summary).toContain('still in development');expect(summary).toContain('plans an initial pilot');
 });
 it('limits future project descriptions',()=>{
 const summary=shortProjectSummary('A project explores science. '+('Additional detail about the project. '.repeat(40)),'',200);
 expect(summary.length).toBeLessThanOrEqual(200);
 });
 it('preserves distinct cover, gallery and inline images',()=>{
 expect(stemImages({title:'Project',description:'![Example](https://example.org/inline.png)',file_type:'image',file_url:'https://example.org/cover.png',additional_images:['https://example.org/cover.png','https://example.org/gallery.png','javascript:alert(1)']})).toEqual(['https://example.org/cover.png','https://example.org/gallery.png','https://example.org/inline.png']);
 });
});

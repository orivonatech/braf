import {describe,it,expect} from 'vitest';
import {lessonParts,worksheetText} from '@/lib/lessonContent';
describe('lesson presentation',()=>{
 it('renders only known diagram markers',()=>expect(lessonParts('Introduction\n\n[diagram:computer-flow]\n\nPractice')).toEqual([{kind:'text',text:'Introduction'},{kind:'diagram',key:'computer-flow'},{kind:'text',text:'Practice'}]));
 it('keeps unknown markers as text',()=>expect(lessonParts('[diagram:unknown]')).toEqual([{kind:'text',text:'[diagram:unknown]'}]));
 it('provides a worksheet with questions and practice but not answers',()=>{const text=worksheetText({title:'Files',objective:'Organize',practice:'## Guided practice\nCreate a folder.',check_question:'What is a backup?'});expect(text).toContain('Create a folder.');expect(text).toContain('What is a backup?');expect(text).not.toContain('## Guided practice');});
});

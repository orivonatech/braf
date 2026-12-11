import {describe,it,expect,afterEach} from 'vitest';
import {render,screen,cleanup} from '@testing-library/react';
import {wordTemplates,templateUrl,wordDiagramFor} from '@/lib/wordPractice';
import WordPracticeResources from '@/components/learning/WordPracticeResources';
import WordDiagram from '@/components/learning/WordDiagram';
afterEach(cleanup);
describe('Word learning resources',()=>{
 it('includes six editable RTF starting documents and one fictional recipient CSV',()=>{
  expect(wordTemplates.filter(t=>t.filename.endsWith('.rtf'))).toHaveLength(6);
  expect(wordTemplates.filter(t=>t.filename.endsWith('.csv'))).toHaveLength(1);
  for(const t of wordTemplates){expect(decodeURIComponent(templateUrl(t).split(',').slice(1).join(','))).toBe(t.content);if(t.filename.endsWith('.rtf')){expect(t.content.startsWith('{\\rtf1')).toBe(true);expect(t.content.match(/\{/g)?.length).toBe(t.content.match(/\}/g)?.length);}}
 });
 it('provides labeled download links',()=>{render(<WordPracticeResources/>);expect(screen.getAllByRole('link')).toHaveLength(7);expect(screen.getByRole('link',{name:/Professional CV/})).toHaveAttribute('download','BRAF-Practice-CV.rtf');});
 it('maps eight existing lesson headings and ignores unrelated topics',()=>{
  const headings=['2. Understand the workspace','6. Paragraph formatting','2. Styles and reusable formatting','1. Tables organize related data','5. Headers and footers','Position, Wrap Text and arranging objects','Create personalized letters','9. Export and verify a PDF'];
  expect(new Set(headings.map(wordDiagramFor)).size).toBe(8);
  for(const title of headings){const key=wordDiagramFor(title);expect(key).not.toBeNull();render(<WordDiagram kind={key!}/>);expect(screen.getByRole('figure')).toBeInTheDocument();cleanup();}
  expect(wordDiagramFor('Knowledge review')).toBeNull();
 });
});

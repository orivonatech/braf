import {describe,it,expect} from 'vitest';
import {clipboardArticleText} from '@/lib/articleClipboard';
describe('article clipboard',()=>{
 it('preserves formatted section headings and emphasis',()=>{
 expect(clipboardArticleText('<p><em>Introduction.</em></p><h2>Camp awards</h2><p>Congratulations <strong>everyone</strong>.</p>','fallback')).toBe('*Introduction.*\n\n## Camp awards\n\nCongratulations **everyone**.');
 });
 it('keeps plain text when there is no supported formatting',()=>expect(clipboardArticleText('<div>Plain text</div>','Plain text')).toBe('Plain text'));
 it('discards executable elements',()=>expect(clipboardArticleText('<h2>Title</h2><script>alert(1)</script><p>Body</p>','fallback')).toBe('## Title\n\nBody'));
});

import { describe,it,expect } from 'vitest';
import { parseArticle,articleExcerpt,safeArticleLink } from '@/lib/articleFormatting';
describe('article formatting',()=>{
  it('removes exact duplicate title and formats legacy headings without losing paragraphs',()=>{
    expect(parseArticle('AquaSmart\n\nA. Introduction\n\nFish farming\nhelps communities.\n\nWhat is AquaSmart?','AquaSmart')).toEqual([{kind:'heading',text:'A. Introduction'},{kind:'paragraph',text:'Fish farming helps communities.'},{kind:'heading',text:'What is AquaSmart?'}]);
  });
  it('supports explicit headings and both list types',()=>{
    expect(parseArticle('## Overview\n\n- One\n- Two\n\n3. Three\n4. Four')).toEqual([{kind:'heading',text:'Overview'},{kind:'list',ordered:false,items:['One','Two'],start:1},{kind:'list',ordered:true,items:['Three','Four'],start:3}]);
  });
  it('rejects executable links',()=>{expect(safeArticleLink('javascript:alert(1)')).toBeNull();expect(safeArticleLink('https://example.org')).toBe('https://example.org/');});
  it('leaves raw HTML as text',()=>expect(parseArticle('<script>alert(1)</script>')).toEqual([{kind:'paragraph',text:'<script>alert(1)</script>'}]));
  it('produces a clean card summary',()=>expect(articleExcerpt('Title\n\n## About\n\n**Bold** [link](https://example.org)','Title')).toBe('About Bold link'));
});

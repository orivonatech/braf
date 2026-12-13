import {describe,it,expect} from 'vitest';
import {studyPages,validStep,studyDisplayTitle,studyTopicLayout,topicKey} from '@/lib/studyPages';
describe('study pages',()=>{
 it('separates headings while preserving content',()=>expect(studyPages('## History\nEarly computers.\n\n## Memory\n[diagram:memory-hierarchy]\n\nRAM and storage.','Study')).toEqual([{key:'1',title:'History',text:'Early computers.'},{key:'2',title:'Memory',text:'[diagram:memory-hierarchy]\n\nRAM and storage.'}]));
 it('keeps unstructured lessons readable',()=>expect(studyPages('Plain study notes.','Study')).toEqual([{key:'1',title:'Study',text:'Plain study notes.'}]));
 it('validates the requested topic',()=>{expect(validStep('2',4)).toBe(1);expect(validStep('99',4)).toBe(0);expect(validStep('-1',4)).toBe(0);});
});

describe('adaptive learning presentation',()=>{
 it('simplifies tutor labels without changing stored topic keys',()=>{
  const original={id:'lesson-study-2',title:'Tutor pathway — beginner to intermediate (v1)',text:'Keep the existing text.'};
  const key=topicKey(original,'revision');
  expect(studyDisplayTitle(original.title)).toBe('Learning pathway');
  expect(studyDisplayTitle('Beginner — foundations (continued)')).toBe('Core concepts (continued)');
  expect(studyDisplayTitle('Intermediate — worked example')).toBe('Worked example');
  expect(topicKey(original,'revision')).toBe(key);
 });
 it('stacks short objectives and only pairs substantial text with an available demonstration',()=>{
  expect(studyTopicLayout('Identify a cell.',true,true)).toBe('stacked');
  expect(studyTopicLayout('Short notes.',true,false)).toBe('stacked');
  expect(studyTopicLayout('example '.repeat(100),true,false)).toBe('paired');
  expect(studyTopicLayout('example '.repeat(100),false,false)).toBe('reading');
 });
});

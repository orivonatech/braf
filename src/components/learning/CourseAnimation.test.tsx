// @vitest-environment jsdom
import {describe,it,expect} from 'vitest';
import {render,fireEvent,screen,cleanup} from '@testing-library/react';
import CourseAnimation,{animationCatalog,findCourseDemo} from './CourseAnimation';
import {CourseIllustration} from './CourseVisualArt';
import {topicDiagrams} from '@/lib/topicDiagrams';
import {webCourseDemos} from '@/lib/webCourseDemos';
describe('course animations',()=>{
 it('covers all ten published digital skills modules with distinct demonstrations',()=>{
  expect(animationCatalog).toHaveLength(10);
  const demos=animationCatalog.flatMap(x=>x[2]);
  expect(demos).toHaveLength(41);
  for(const [module,,items] of animationCatalog){expect(items.length).toBeGreaterThanOrEqual(4);expect(findCourseDemo(module,'unmatched zzq concept')).toBeNull();for(const demo of items){expect(demo[2]).toHaveLength(3);expect(new Set(demo[2].map(s=>s[0])).size).toBe(3);}}
  expect(findCourseDemo('Unrelated program','test')).toBeNull();
 });
 it('provides a distinct diagram for every digital and web demonstration',()=>{
  const demos=animationCatalog.flatMap(x=>x[2]);
  expect(Object.keys(topicDiagrams)).toHaveLength(demos.length+webCourseDemos.length);
  for(const name of [...demos.map(d=>d[0]),...webCourseDemos.map(d=>d.name)])expect(topicDiagrams[name]?.nodes).toHaveLength(4);
  expect(new Set(Object.values(topicDiagrams).map(d=>JSON.stringify(d))).size).toBe(66);
  const view=render(<CourseIllustration demo="Calculate with a formula" stage={2} label="Check result"/>);
  try{expect(screen.getByRole('img',{name:'Check result — original instructional illustration'})).toBeTruthy();}finally{view.unmount();cleanup();}
 });
 it('chooses relevant topic examples',()=>{
  expect(findCourseDemo('Microsoft PowerPoint','Slide transitions')?.demo[0]).toBe('Slide transitions');
  expect(findCourseDemo('Microsoft Excel','SUM function')?.demo[0]).toBe('Calculate with a formula');
  expect(findCourseDemo('Cybersecurity','Recognizing phishing')?.demo[0]).toBe('Recognize and respond to phishing');
  expect(findCourseDemo('Artificial Intelligence','Effective prompting')?.demo[0]).toBe('Improve a prompt');
 });
 it('lets a learner step through and restart a demonstration',()=>{
  const view=render(<CourseAnimation module="Microsoft Excel" topic="SUM function"/>);
  try{expect(view.container.querySelectorAll('[data-diagram-id]')).toHaveLength(1);expect(screen.getByText('Enter data',{exact:true})).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'Next'}));expect(screen.getByText('Use a formula',{exact:true})).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'Next'}));expect(screen.getByText('Check result',{exact:true})).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'Restart demonstration'}));expect(screen.getByText('Enter data',{exact:true})).toBeTruthy();}finally{view.unmount();cleanup();}
 });
});

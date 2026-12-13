// @vitest-environment jsdom
import {describe,it,expect} from 'vitest';
import {render,fireEvent,screen,cleanup} from '@testing-library/react';
import WebCourseDemo from '@/components/learning/WebCourseDemo';
import {webCourseDemos,findWebCourseDemo} from '@/lib/webCourseDemos';
describe('web application demonstrations',()=>{
 it('covers all 25 prepared lesson titles with unique three-stage demonstrations',()=>{
  expect(webCourseDemos).toHaveLength(25);
  expect(new Set(webCourseDemos.map(d=>d.title)).size).toBe(25);
  for(const demo of webCourseDemos){expect(findWebCourseDemo(demo.title)).toBe(demo);expect(demo.steps).toHaveLength(3);expect(demo.example.length).toBeGreaterThan(10);}
  expect(findWebCourseDemo('Unknown')).toBeUndefined();
 });
 it('supports stepping and restarting a JDBC query demonstration',()=>{
  const demo=webCourseDemos.find(d=>d.name==='JDBC query')!;
  const view=render(<WebCourseDemo lesson={demo.title}/>);
  try{expect(screen.getByRole('button',{name:/Prepare SQL/})).toHaveAttribute('aria-pressed','true');fireEvent.click(screen.getByRole('button',{name:'Next'}));expect(screen.getByRole('button',{name:/Bind course/})).toHaveAttribute('aria-pressed','true');fireEvent.click(screen.getByRole('button',{name:'Restart demonstration'}));expect(screen.getByRole('button',{name:/Prepare SQL/})).toHaveAttribute('aria-pressed','true');}finally{view.unmount();cleanup();}
 });
});

// @vitest-environment jsdom
import {describe,it,expect} from 'vitest';
import {render,fireEvent,screen,cleanup,within} from '@testing-library/react';
import WebCourseDemo from '@/components/learning/WebCourseDemo';
import {webCourseDemos,findWebCourseDemo} from '@/lib/webCourseDemos';
describe('unique web lesson simulations',()=>{
 it('covers all 25 titles, with distinct names, distinct code/state, and alternative input outcomes',()=>{
  expect(webCourseDemos).toHaveLength(25);
  expect(new Set(webCourseDemos.map(d=>d.title)).size).toBe(25);
  expect(new Set(webCourseDemos.map(d=>d.name)).size).toBe(25);
  expect(new Set(webCourseDemos.map(d=>d.cases[0].code)).size).toBe(25);
  for(const d of webCourseDemos){expect(findWebCourseDemo(d.title)).toBe(d);expect(d.cases.length).toBeGreaterThanOrEqual(2);for(const c of d.cases){expect(c.frames.length).toBeGreaterThanOrEqual(2);expect(c.code.length).toBeGreaterThan(10);expect(c.frames.every(f=>f.values.length>0&&f.explanation.length>10)).toBe(true);}expect(JSON.stringify(d.cases[0].frames)).not.toEqual(JSON.stringify(d.cases[1].frames));}
  expect(findWebCourseDemo('Unknown')).toBeUndefined();
 });
 it('shows an actual parameterized lookup result and changes it with the input',()=>{
  const d=webCourseDemos.find(d=>d.name==='JDBC query')!;
  const view=render(<WebCourseDemo lesson={d.title}/>);
  try{fireEvent.click(screen.getByRole('button',{name:'Next'}));expect(screen.getByRole('button',{name:/Bind course code/})).toHaveAttribute('aria-pressed','true');fireEvent.click(screen.getByRole('button',{name:'Next'}));expect(within(screen.getByTestId('simulation-state')).getByText('Web Development')).toBeTruthy();fireEvent.change(screen.getByLabelText('Lookup code'),{target:{value:'2'}});fireEvent.click(screen.getByRole('button',{name:'Next'}));fireEvent.click(screen.getByRole('button',{name:'Next'}));expect(within(screen.getByTestId('simulation-state')).getByText('No matching course')).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'Restart demonstration'}));expect(screen.getByRole('button',{name:/Prepare SQL/})).toHaveAttribute('aria-pressed','true');}finally{view.unmount();cleanup();}
 });
 it('computes different PHP loop results including an empty array',()=>{
  const d=webCourseDemos.find(d=>d.name==='PHP iteration')!;
  expect(d.cases.map(c=>c.frames.at(-1)?.values[0].value)).toEqual(['6000 RWF','5000 RWF','0 RWF']);
 });
});

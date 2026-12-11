import {render,screen,fireEvent,cleanup} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {describe,it,expect,afterEach,vi} from 'vitest';
import {AssessmentTool} from '@/components/landing/AssessmentSection';
afterEach(cleanup);
describe('public preliminary assessment',()=>{
 it('labels all sliders and updates the weighted score without signing in',()=>{
  render(<MemoryRouter><AssessmentTool/></MemoryRouter>);
  expect(screen.getAllByRole('slider')).toHaveLength(4);
  expect(screen.getByRole('slider',{name:'Skill level'})).toHaveClass('braf-assessment-range');
  expect(screen.getByRole('status')).toHaveTextContent('50 out of 100');
  fireEvent.change(screen.getByRole('slider',{name:'Skill level'}),{target:{value:'100'}});
  expect(screen.getByRole('status')).toHaveTextContent('65 out of 100');
  expect(screen.getByText('Emerging Talent')).toBeInTheDocument();
  expect(screen.getByRole('link',{name:'Explore programs'})).toHaveAttribute('href','/programs');
  fireEvent.click(screen.getByRole('button',{name:'Reset'}));
  expect(screen.getByRole('status')).toHaveTextContent('50 out of 100');
  expect(screen.getByRole('button',{name:'Save my results'})).toBeDisabled();
 });
 it('preserves the member assessment save callback and score fields',async()=>{
  const save=vi.fn();
  render(<MemoryRouter><AssessmentTool onSave={save}/></MemoryRouter>);
  fireEvent.change(screen.getByRole('slider',{name:'Potential'}),{target:{value:'70'}});
  fireEvent.click(screen.getByRole('button',{name:'Save assessment'}));
  expect(save).toHaveBeenCalledWith({potential:70,skill:50,consistency:50,marketValue:50,tis:55,tier:'Raw Talent'});
 });
});

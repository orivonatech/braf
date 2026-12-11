import {render,screen,cleanup} from '@testing-library/react';
import {describe,it,expect,afterEach} from 'vitest';
import ProgramDetails from '@/components/landing/ProgramDetails';
import {programDetails} from '@/lib/programDetails';
import {PROGRAM_CATEGORIES} from '@/lib/programLinks';
afterEach(cleanup);
describe('public program information',()=>{
 it('covers every canonical program with meaningful objectives',()=>{
  expect(Object.keys(programDetails).sort()).toEqual([...PROGRAM_CATEGORIES].sort());
  for(const category of PROGRAM_CATEGORIES){expect(programDetails[category].intro.length).toBeGreaterThan(100);expect(programDetails[category].objectives).toHaveLength(3);}
 });
 it('distinguishes available online training from proposed development activities',()=>{
  render(<ProgramDetails category="Digital Skills"/>);
  expect(screen.getByRole('heading',{name:'Learning objectives'})).toBeInTheDocument();
  expect(screen.getByText(/Digital Skills has structured online learning/)).toBeInTheDocument();
  cleanup();
  render(<ProgramDetails category="Arts"/>);
  expect(screen.getByRole('heading',{name:'Possible practical activities'})).toBeInTheDocument();
  expect(screen.getByText(/not a confirmed course syllabus or enrollment offer/)).toBeInTheDocument();
 });
});

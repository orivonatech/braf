import {render,screen,fireEvent,cleanup,act} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {describe,it,expect,afterEach,vi} from 'vitest';
import HeroSection,{nextSlide} from '@/components/landing/HeroSection';
vi.mock('@/hooks/useSiteSettings',()=>({defaultSiteSettings:{hero_title:'BRAF introduction',hero_description:'Discover talent'},useSiteSettings:()=>({data:{hero_title:'BRAF introduction',hero_description:'Discover talent'}})}));
afterEach(()=>{cleanup();vi.useRealTimers();});
describe('homepage highlights',()=>{
 it('wraps in both directions',()=>{expect(nextSlide(0,-1,4)).toBe(3);expect(nextSlide(3,1,4)).toBe(0);});
 it('keeps the saved homepage introduction and navigates manually',()=>{
  render(<MemoryRouter><HeroSection/></MemoryRouter>);
  expect(screen.getByRole('heading',{name:'BRAF introduction'})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Next slide'}));
  expect(screen.getByRole('heading',{name:'Build skills for work and business'})).toBeInTheDocument();
  expect(screen.getByRole('button',{name:'Play slideshow'})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Previous slide'}));
  expect(screen.getByRole('heading',{name:'BRAF introduction'})).toBeInTheDocument();
 });
 it('rotates when enabled and stops after pause',()=>{
  vi.useFakeTimers();
  render(<MemoryRouter><HeroSection/></MemoryRouter>);
  act(()=>vi.advanceTimersByTime(7000));
  expect(screen.getByRole('heading',{name:'Build skills for work and business'})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Pause slideshow'}));
  act(()=>vi.advanceTimersByTime(14000));
  expect(screen.getByRole('heading',{name:'Build skills for work and business'})).toBeInTheDocument();
 });
});

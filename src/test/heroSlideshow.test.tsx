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
  expect(screen.getByRole('button',{name:'Pause slideshow'})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Previous slide'}));
  expect(screen.getByRole('heading',{name:'BRAF introduction'})).toBeInTheDocument();
 });
 it('continues rotating after manual navigation and while pointer is over the carousel',()=>{
  vi.useFakeTimers();
  render(<MemoryRouter><HeroSection/></MemoryRouter>);
  const region=screen.getByRole('region',{name:'BRAF highlights'});
  fireEvent.mouseEnter(region);
  fireEvent.click(screen.getByRole('button',{name:'Next slide'}));
  act(()=>vi.advanceTimersByTime(5000));
  expect(screen.getByRole('heading',{name:'Turn ideas into practical projects'})).toBeInTheDocument();
  act(()=>vi.advanceTimersByTime(5000));
  expect(screen.getByRole('heading',{name:'Find your next step'})).toBeInTheDocument();
  act(()=>vi.advanceTimersByTime(5000));
  expect(screen.getByRole('heading',{name:'BRAF introduction'})).toBeInTheDocument();
 });
 it('pauses while a slide link has keyboard focus and resumes after blur',()=>{
  vi.useFakeTimers();
  render(<MemoryRouter><HeroSection/></MemoryRouter>);
  const link=screen.getByRole('link',{name:'Explore programs'});
  fireEvent.focus(link);
  act(()=>vi.advanceTimersByTime(5000));
  expect(screen.getByRole('heading',{name:'BRAF introduction'})).toBeInTheDocument();
  fireEvent.blur(link,{relatedTarget:null});
  act(()=>vi.advanceTimersByTime(5000));
  expect(screen.getByRole('heading',{name:'Build skills for work and business'})).toBeInTheDocument();
 });
 it('rotates when enabled and stops after pause',()=>{
  vi.useFakeTimers();
  render(<MemoryRouter><HeroSection/></MemoryRouter>);
  act(()=>vi.advanceTimersByTime(5000));
  expect(screen.getByRole('heading',{name:'Build skills for work and business'})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Pause slideshow'}));
  act(()=>vi.advanceTimersByTime(10000));
  expect(screen.getByRole('heading',{name:'Build skills for work and business'})).toBeInTheDocument();
 });
});

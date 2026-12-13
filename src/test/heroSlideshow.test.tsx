import {render,screen,fireEvent,cleanup,act} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {describe,it,expect,afterEach,vi} from 'vitest';
import HeroSection,{nextSlide} from '@/components/landing/HeroSection';
vi.mock('@/hooks/useSiteSettings',()=>({defaultSiteSettings:{hero_title:'BRAF introduction',hero_description:'Discover talent'},useSiteSettings:()=>({data:{hero_title:'BRAF introduction',hero_description:'Discover talent'}})}));
afterEach(()=>{cleanup();vi.useRealTimers();});
describe('homepage highlights',()=>{
 it('wraps in both directions',()=>{expect(nextSlide(0,-1,4)).toBe(3);expect(nextSlide(3,1,4)).toBe(0);});
 it('keeps the saved introduction and provides manual controls',()=>{
  render(<MemoryRouter><HeroSection/></MemoryRouter>);
  expect(screen.getByRole('heading',{name:'BRAF introduction'})).toBeInTheDocument();
  expect(screen.getByRole('button',{name:'Next slide'})).toBeInTheDocument();
  expect(screen.getByRole('button',{name:'Previous slide'})).toBeInTheDocument();
  expect(screen.getByRole('button',{name:'Pause slideshow'})).toBeInTheDocument();
 });
 it('reserves all slide text sizes without exposing inactive links or headings',()=>{
  vi.useFakeTimers();
  const {container}=render(<MemoryRouter><HeroSection/></MemoryRouter>);
  expect(container.querySelectorAll('[data-slide-layout]')).toHaveLength(4);
  expect(container.querySelectorAll('[data-slide-layout="reserve"]')).toHaveLength(3);
  expect(screen.getAllByRole('heading')).toHaveLength(1);
  expect(screen.getAllByRole('link')).toHaveLength(1);
  act(()=>vi.advanceTimersByTime(7000));
  expect(container.querySelectorAll('[data-slide-layout]')).toHaveLength(4);
  expect(screen.getAllByRole('heading')).toHaveLength(1);
  expect(screen.getAllByRole('link')).toHaveLength(1);
 });
 it('retains the outgoing photo underneath the next photo for a crossfade',()=>{
  vi.useFakeTimers();
  const {container}=render(<MemoryRouter><HeroSection/></MemoryRouter>);
  expect(container.querySelectorAll('[data-hero-image]')).toHaveLength(1);
  act(()=>vi.advanceTimersByTime(7000));
  expect(container.querySelectorAll('[data-hero-image]')).toHaveLength(2);
  const incoming=container.querySelector('[data-hero-image="active"]')!;
  expect(incoming).toHaveClass('opacity-0');
  fireEvent.load(incoming);
  expect(incoming).toHaveClass('hero-photo-enter');
  expect(container.querySelector('[data-hero-image="previous"]')).toBeInTheDocument();
 });
 it('loops continuously, and retains a compact pause control',()=>{
  vi.useFakeTimers();
  render(<MemoryRouter><HeroSection/></MemoryRouter>);
  for(const title of ['Build skills for work and business','Turn ideas into practical projects','Find your next step','BRAF introduction']){
   act(()=>vi.advanceTimersByTime(7000));
   expect(screen.getByRole('heading',{name:title})).toBeInTheDocument();
  }
  fireEvent.click(screen.getByRole('button',{name:'Pause slideshow'}));
  act(()=>vi.advanceTimersByTime(10000));
  expect(screen.getByRole('heading',{name:'BRAF introduction'})).toBeInTheDocument();
 });
 it('selects topics manually and retains the correct project destination',()=>{
  render(<MemoryRouter><HeroSection/></MemoryRouter>);
  fireEvent.click(screen.getByRole('button',{name:'Innovate'}));
  expect(screen.getByRole('heading',{name:'Turn ideas into practical projects'})).toBeInTheDocument();
  expect(screen.getByRole('link',{name:'Explore Projects'})).toHaveAttribute('href','/#projects');
  expect(screen.getByRole('button',{name:'Innovate'})).toHaveAttribute('aria-pressed','true');
  fireEvent.click(screen.getByRole('button',{name:'Next slide'}));
  expect(screen.getByRole('heading',{name:'Find your next step'})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Previous slide'}));
  expect(screen.getByRole('heading',{name:'Turn ideas into practical projects'})).toBeInTheDocument();
 });
 it('pauses while a slide link has focus and resumes after blur',()=>{
  vi.useFakeTimers();
  render(<MemoryRouter><HeroSection/></MemoryRouter>);
  const link=screen.getByRole('link',{name:'Explore Academic Programs'});
  fireEvent.focus(link);
  act(()=>vi.advanceTimersByTime(7000));
  expect(screen.getByRole('heading',{name:'BRAF introduction'})).toBeInTheDocument();
  fireEvent.blur(link,{relatedTarget:null});
  act(()=>vi.advanceTimersByTime(7000));
  expect(screen.getByRole('heading',{name:'Build skills for work and business'})).toBeInTheDocument();
 });
 it('resumes the remaining interval when paused midway',()=>{
  vi.useFakeTimers();
  render(<MemoryRouter><HeroSection/></MemoryRouter>);
  act(()=>vi.advanceTimersByTime(3000));
  fireEvent.click(screen.getByRole('button',{name:'Pause slideshow'}));
  act(()=>vi.advanceTimersByTime(10000));
  expect(screen.getByRole('heading',{name:'BRAF introduction'})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Play slideshow'}));
  act(()=>vi.advanceTimersByTime(3999));
  expect(screen.getByRole('heading',{name:'BRAF introduction'})).toBeInTheDocument();
  act(()=>vi.advanceTimersByTime(1));
  expect(screen.getByRole('heading',{name:'Build skills for work and business'})).toBeInTheDocument();
 });
});

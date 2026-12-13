import {render,screen,fireEvent,cleanup,act} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {describe,it,expect,afterEach,vi} from 'vitest';
import HeroSection,{nextSlide} from '@/components/landing/HeroSection';
vi.mock('@/hooks/useSiteSettings',()=>({defaultSiteSettings:{hero_title:'BRAF introduction',hero_description:'Discover talent'},useSiteSettings:()=>({data:{hero_title:'BRAF introduction',hero_description:'Discover talent'}})}));
afterEach(()=>{cleanup();vi.useRealTimers();});
describe('homepage highlights',()=>{
 it('wraps in both directions',()=>{expect(nextSlide(0,-1,4)).toBe(3);expect(nextSlide(3,1,4)).toBe(0);});
 it('keeps the saved introduction without the progress strip or boxed controls',()=>{
  render(<MemoryRouter><HeroSection/></MemoryRouter>);
  expect(screen.getByRole('heading',{name:'BRAF introduction'})).toBeInTheDocument();
  expect(screen.queryByRole('button',{name:'Next slide'})).not.toBeInTheDocument();
  expect(screen.queryByRole('button',{name:'Previous slide'})).not.toBeInTheDocument();
  expect(screen.queryByRole('button',{name:'Pause slideshow'})).not.toBeInTheDocument();
  expect(screen.queryByRole('button',{name:'Play slideshow'})).not.toBeInTheDocument();
 });
 it('holds each slide for twelve seconds before advancing',()=>{
  vi.useFakeTimers();
  render(<MemoryRouter><HeroSection/></MemoryRouter>);
  act(()=>vi.advanceTimersByTime(11999));
  expect(screen.getByRole('heading',{name:'BRAF introduction'})).toBeInTheDocument();
  act(()=>vi.advanceTimersByTime(1));
  expect(screen.getByRole('heading',{name:'Build skills for work and business'})).toBeInTheDocument();
 });
 it('reserves all slide text sizes without exposing inactive links or headings',()=>{
  vi.useFakeTimers();
  const {container}=render(<MemoryRouter><HeroSection/></MemoryRouter>);
  expect(container.querySelectorAll('[data-slide-layout]')).toHaveLength(4);
  expect(container.querySelectorAll('[data-slide-layout="reserve"]')).toHaveLength(3);
  expect(screen.getAllByRole('heading')).toHaveLength(1);
  expect(screen.getAllByRole('link')).toHaveLength(1);
  act(()=>vi.advanceTimersByTime(12000));
  expect(container.querySelectorAll('[data-slide-layout]')).toHaveLength(4);
  expect(screen.getAllByRole('heading')).toHaveLength(1);
  expect(screen.getAllByRole('link')).toHaveLength(1);
 });
 it('retains the outgoing photo underneath the next photo for a crossfade',()=>{
  vi.useFakeTimers();
  const {container}=render(<MemoryRouter><HeroSection/></MemoryRouter>);
  expect(container.querySelectorAll('[data-hero-image]')).toHaveLength(1);
  act(()=>vi.advanceTimersByTime(12000));
  expect(container.querySelectorAll('[data-hero-image]')).toHaveLength(2);
  const incoming=container.querySelector('[data-hero-image="active"]')!;
  expect(incoming).toHaveClass('opacity-0');
  fireEvent.load(incoming);
  expect(incoming).toHaveClass('hero-photo-enter');
  expect(container.querySelector('[data-hero-image="previous"]')).toBeInTheDocument();
 });
 it('loops continuously without any playback controls',()=>{
  vi.useFakeTimers();
  render(<MemoryRouter><HeroSection/></MemoryRouter>);
  for(const title of ['Build skills for work and business','Turn ideas into practical projects','Find your next step','BRAF introduction']){
   act(()=>vi.advanceTimersByTime(12000));
   expect(screen.getByRole('heading',{name:title})).toBeInTheDocument();
  }
  act(()=>vi.advanceTimersByTime(12000));
  expect(screen.getByRole('heading',{name:'Build skills for work and business'})).toBeInTheDocument();
 });
 it('retains the correct project destination during automatic rotation',()=>{
  vi.useFakeTimers();
  const {container}=render(<MemoryRouter><HeroSection/></MemoryRouter>);
  expect(container.querySelector('.editorial-controls')).toBeNull();
  expect(container.querySelector('.editorial-number')).toBeNull();
  expect(container.querySelector('.editorial-progress')).toBeNull();
  act(()=>vi.advanceTimersByTime(12000));
  act(()=>vi.advanceTimersByTime(12000));
  expect(screen.getByRole('heading',{name:'Turn ideas into practical projects'})).toBeInTheDocument();
  expect(screen.getByRole('link',{name:'Explore Projects'})).toHaveAttribute('href','/#projects');
 });
 it('pauses while a slide link has focus and resumes after blur',()=>{
  vi.useFakeTimers();
  render(<MemoryRouter><HeroSection/></MemoryRouter>);
  const link=screen.getByRole('link',{name:'Explore Academic Programs'});
  fireEvent.focus(link);
  act(()=>vi.advanceTimersByTime(12000));
  expect(screen.getByRole('heading',{name:'BRAF introduction'})).toBeInTheDocument();
  fireEvent.blur(link,{relatedTarget:null});
  act(()=>vi.advanceTimersByTime(12000));
  expect(screen.getByRole('heading',{name:'Build skills for work and business'})).toBeInTheDocument();
 });
 it('resumes the remaining interval after keyboard focus leaves the slide',()=>{
  vi.useFakeTimers();
  render(<MemoryRouter><HeroSection/></MemoryRouter>);
  act(()=>vi.advanceTimersByTime(3000));
  const link=screen.getByRole('link',{name:'Explore Academic Programs'});
  fireEvent.focus(link);
  act(()=>vi.advanceTimersByTime(15000));
  expect(screen.getByRole('heading',{name:'BRAF introduction'})).toBeInTheDocument();
  fireEvent.blur(link,{relatedTarget:null});
  act(()=>vi.advanceTimersByTime(8999));
  expect(screen.getByRole('heading',{name:'BRAF introduction'})).toBeInTheDocument();
  act(()=>vi.advanceTimersByTime(1));
  expect(screen.getByRole('heading',{name:'Build skills for work and business'})).toBeInTheDocument();
 });
 it('respects the device reduced-motion setting without a manual toggle',()=>{
  vi.useFakeTimers();
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const mock=vi.spyOn(window,'matchMedia').mockReturnValue({...media,matches:true});
  try{
   render(<MemoryRouter><HeroSection/></MemoryRouter>);
   act(()=>vi.advanceTimersByTime(36000));
   expect(screen.getByRole('heading',{name:'BRAF introduction'})).toBeInTheDocument();
   expect(screen.queryByRole('button',{name:'Play slideshow'})).not.toBeInTheDocument();
  }finally{mock.mockRestore();}
 });
});

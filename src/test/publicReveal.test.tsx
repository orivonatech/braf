import {render,screen,cleanup,act} from '@testing-library/react';
import {describe,it,expect,afterEach,vi} from 'vitest';
import PublicReveal from '@/components/landing/PublicReveal';
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
describe('public section reveal',()=>{
 it('keeps content visible when intersection observation is unavailable',()=>{
  vi.stubGlobal('IntersectionObserver',undefined);
  render(<PublicReveal><h2>Programs</h2></PublicReveal>);
  expect(screen.getByRole('heading',{name:'Programs'})).toBeVisible();
 });
 it('adds the reveal once and disconnects the observer',()=>{
  let callback:IntersectionObserverCallback;
  const disconnect=vi.fn();
  class Observer{constructor(cb:IntersectionObserverCallback){callback=cb;}observe(){}disconnect=disconnect;}
  vi.stubGlobal('IntersectionObserver',Observer);
  const {container}=render(<PublicReveal><h2>Programs</h2></PublicReveal>);
  expect(container.firstChild).not.toHaveClass('public-section-reveal');
  act(()=>callback([{isIntersecting:true} as IntersectionObserverEntry],{} as IntersectionObserver));
  expect(container.firstChild).toHaveClass('public-section-reveal');
  expect(disconnect).toHaveBeenCalled();
 });
});

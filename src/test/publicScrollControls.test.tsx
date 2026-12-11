import {render,screen,fireEvent,cleanup} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {describe,it,expect,afterEach,vi} from 'vitest';
import PublicScrollControls,{usesPublicScrollControls} from '@/components/landing/PublicScrollControls';
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();});
describe('public scrolling controls',()=>{
 it('preserves private workspace scrollbars',()=>{
  expect(usesPublicScrollControls('/admin')).toBe(false);
  expect(usesPublicScrollControls('/learn/123')).toBe(false);
  expect(usesPublicScrollControls('/programs')).toBe(true);
  render(<MemoryRouter initialEntries={['/admin']}><PublicScrollControls/></MemoryRouter>);
  expect(document.documentElement).not.toHaveClass('braf-public-scroll');
 });
 it('shows the arrow after scrolling and restores root styling on cleanup',()=>{
  vi.stubGlobal('scrollY',0);
  const scroll=vi.spyOn(window,'scrollTo').mockImplementation(()=>{});
  render(<MemoryRouter><PublicScrollControls/></MemoryRouter>);
  expect(document.documentElement).toHaveClass('braf-public-scroll');
  expect(screen.queryByRole('button',{name:'Back to top'})).not.toBeInTheDocument();
  vi.stubGlobal('scrollY',500);
  fireEvent.scroll(window);
  fireEvent.click(screen.getByRole('button',{name:'Back to top'}));
  expect(scroll).toHaveBeenCalledWith(expect.objectContaining({top:0}));
  cleanup();
  expect(document.documentElement).not.toHaveClass('braf-public-scroll');
 });
});

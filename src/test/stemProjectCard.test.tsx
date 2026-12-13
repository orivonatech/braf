import {render,screen,fireEvent,cleanup} from '@testing-library/react';
import {describe,it,expect,afterEach} from 'vitest';
import StemProjectCard from '@/components/landing/StemProjectCard';
afterEach(cleanup);
const item={id:'933be5ff-3542-4766-93c5-647428c3bc38',title:'AquaSmart: Transforming Fish Farming Through Artificial Intelligence and Smart Technology',description:'This is a full article which should not appear.',file_type:'image',file_url:'https://example.org/cover.png',additional_images:['https://example.org/photo.png']};
describe('STEM editorial project',()=>{
 it('shows the concise project summary and a selectable gallery',()=>{
  render(<StemProjectCard item={item}/>);
  expect(screen.getByRole('heading',{name:'AquaSmart'})).toBeInTheDocument();
  expect(screen.queryByText(item.description)).not.toBeInTheDocument();
  expect(screen.getByText(/AquaSmart is an aquaculture management platform/)).toBeInTheDocument();
  expect(screen.getByText(/IoT water-quality monitoring and automated feeding integration are still in development/)).toBeInTheDocument();
  expect(screen.getByRole('link',{name:/View full-size image/})).toHaveAttribute('href',item.file_url);
  expect(screen.getByText('Image 1 of 2')).toBeInTheDocument();
  expect(screen.getByRole('button',{name:'Previous project image'})).toBeDisabled();
  fireEvent.click(screen.getByRole('button',{name:'Next project image'}));
  expect(screen.getByText('Image 2 of 2')).toBeInTheDocument();
  expect(screen.getByRole('img',{name:'AquaSmart — image 2'})).toHaveAttribute('src','https://example.org/photo.png');
  expect(screen.getByRole('button',{name:'Show project image 2'})).toHaveAttribute('aria-pressed','true');
  fireEvent.click(screen.getByRole('button',{name:'Show project image 1'}));
  expect(screen.getByText('Image 1 of 2')).toBeInTheDocument();
 });
 it('does not render gallery navigation for a single image',()=>{
  render(<StemProjectCard item={{...item,additional_images:[]}}/>);
  expect(screen.queryByRole('button',{name:'Next project image'})).not.toBeInTheDocument();
  expect(screen.getByRole('img',{name:'AquaSmart — image 1'})).toBeInTheDocument();
 });
});

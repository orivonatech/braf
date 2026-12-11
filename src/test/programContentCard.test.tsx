import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe,it,expect,afterEach } from 'vitest';
import ProgramContentCard from '@/components/landing/ProgramContentCard';
afterEach(cleanup);
describe('compact article card',()=>{
  it('renders a single article link, concise excerpt and no image label',()=>{
    render(<MemoryRouter><ProgramContentCard categoryName="STEM" item={{id:'article-1',title:'AquaSmart',description:'AquaSmart\n\nA. Introduction\n\nFish farming supports communities.',program_category:'STEM',file_url:'https://example.com/photo.png',file_type:'image',thumbnail_url:null}}/></MemoryRouter>);
    const link=screen.getByRole('link',{name:'Read more about AquaSmart'});
    expect(link).toHaveAttribute('href','/programs/articles/article-1');
    expect(screen.getByText('Fish farming supports communities.')).toBeInTheDocument();
    expect(screen.queryByText('image')).not.toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });
});

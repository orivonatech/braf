import {render,screen,fireEvent,cleanup} from '@testing-library/react';
import {describe,it,expect,afterEach} from 'vitest';
import CommunityArticle from '@/components/landing/CommunityArticle';
afterEach(cleanup);
const item={id:'123',title:'Camp awards',description:'*Celebrating talent.*\n\n## Recognizing participants\n\nThe complete final paragraph remains visible.',program_category:'Holiday Camp',file_type:'image',file_url:'https://example.org/cover.jpg',thumbnail_url:null,additional_images:['https://example.org/second.jpg']};
describe('Community full editorial article',()=>{
 it('renders all text without an article navigation link and preserves heading hierarchy',()=>{
  render(<CommunityArticle item={item}/>);
  expect(screen.getByRole('heading',{level:4,name:item.title})).toBeInTheDocument();
  expect(screen.getByRole('heading',{level:5,name:'Recognizing participants'})).toBeInTheDocument();
  expect(screen.getByText('The complete final paragraph remains visible.')).toBeInTheDocument();
  expect(screen.queryByRole('link',{name:/read full article/i})).not.toBeInTheDocument();
  expect(screen.getByRole('img',{name:'Camp awards — photo 1'})).toHaveAttribute('src',item.file_url);
  fireEvent.click(screen.getByRole('button',{name:'Next photo'}));
  expect(screen.getByText('Image 2 of 2')).toBeInTheDocument();
  expect(screen.getByRole('img',{name:'Camp awards — photo 2'})).toHaveAttribute('src',item.additional_images[0]);
 });
 it('hides photo navigation for a single image',()=>{
  render(<CommunityArticle item={{...item,additional_images:[]}}/>);
  expect(screen.queryByRole('button',{name:'Next photo'})).not.toBeInTheDocument();
 });
});

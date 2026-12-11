import { render,screen,cleanup } from '@testing-library/react';
import { describe,it,expect,afterEach } from 'vitest';
import ArticleImage from '@/components/landing/ArticleImage';
afterEach(cleanup);
describe('article image links',()=>{
  it('links to the original image without changing article navigation',()=>{
    render(<ArticleImage src="https://example.com/gallery/image.png" alt="Aquaculture dashboard" className="h-36"/>);
    const link=screen.getByRole('link',{name:/View full-size image: Aquaculture dashboard/});
    expect(link).toHaveAttribute('href','https://example.com/gallery/image.png');
    expect(link).toHaveAttribute('target','_blank');
    expect(link).toHaveAttribute('rel','noopener noreferrer');
    expect(screen.getByRole('img')).toHaveClass('h-36');
  });
  it('rejects executable image destinations',()=>{
    render(<ArticleImage src="javascript:alert(1)" alt="Unsafe"/>);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});

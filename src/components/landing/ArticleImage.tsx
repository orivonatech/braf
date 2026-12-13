import { Maximize2 } from 'lucide-react';
import { safeArticleLink } from '@/lib/articleFormatting';
import type { ComponentPropsWithoutRef } from 'react';

type Props=ComponentPropsWithoutRef<'img'>&{src:string;alt:string;wrapperClassName?:string};
export default function ArticleImage({src,alt,wrapperClassName='',...props}:Props){
  const url=safeArticleLink(src);
  if(!url)return null;
  return <a href={url} target="_blank" rel="noopener noreferrer" aria-label={'View full-size image: '+alt+' (opens in a new tab)'} title="View full-size image" className={'group relative block rounded-lg overflow-hidden cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 '+wrapperClassName}>
    <img {...props} src={url} alt={alt} className={"rounded-lg "+(props.className??"")}/>
    <span aria-hidden="true" className="absolute bottom-2 right-2 rounded-md bg-background/95 text-foreground border border-border p-2 group-hover:bg-accent group-hover:text-accent-foreground transition-colors"><Maximize2 size={15}/></span>
  </a>;
}

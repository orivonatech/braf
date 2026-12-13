import { parseArticle,safeArticleLink } from '@/lib/articleFormatting';
import ArticleImage from '@/components/landing/ArticleImage';
import type { ReactNode } from 'react';

function inline(text:string):ReactNode[]{
  const pattern=/(\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]\n]+\]\([^\s)]+\))/g;
  return text.split(pattern).filter(Boolean).map((part,i)=>{
    if(part.startsWith('**')&&part.endsWith('**'))return <strong key={i}>{part.slice(2,-2)}</strong>;
    if(part.startsWith('*')&&part.endsWith('*'))return <em key={i}>{part.slice(1,-1)}</em>;
    const link=/^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    const url=link&&safeArticleLink(link[2]);
    if(link&&url)return <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2 break-words">{link[1]}</a>;
    return part;
  });
}
export default function ArticleBody({text,title='',images=[],editorial=false}:{text:string;title?:string;images?:string[];editorial?:boolean}){
  const approvedImages=new Set(images);
  return <div className="min-w-0 text-base leading-[1.6] text-foreground space-y-4 break-words">
    {parseArticle(text,title).map((b,i)=>{
      if(b.kind==='heading')return <h2 key={i} className="font-heading text-xl leading-snug font-bold pt-3">{inline(b.text)}</h2>;
      if(b.kind==='subheading')return <h3 key={i} className="font-heading text-lg leading-snug font-semibold pt-2">{inline(b.text)}</h3>;
      if(b.kind==='list'){const items=b.items.map((v,j)=><li key={j} className="pl-1">{inline(v)}</li>);return b.ordered?<ol key={i} start={b.start} className="list-decimal pl-6 space-y-1">{items}</ol>:<ul key={i} className="list-disc pl-6 space-y-1">{items}</ul>;}
      if(b.kind==='image')return approvedImages.has(b.url)?<figure key={i} className="py-2"><ArticleImage src={b.url} alt={b.alt||title||"Article image"} loading="lazy" wrapperClassName="w-fit max-w-full mx-auto" className="block max-w-full w-auto max-h-[360px] h-auto object-contain rounded-lg"/>{b.alt&&<figcaption className="text-center text-sm text-muted-foreground italic mt-2">{b.alt}</figcaption>}</figure>:null;
      return <p key={i} className={editorial?(i===0&&b.text.length<=100&&/^\*[^*]+\*$/.test(b.text)?"italic text-muted-foreground text-sm leading-relaxed":"public-prose leading-relaxed"):"public-prose"}>{inline(b.text)}</p>;
    })}
  </div>;
}

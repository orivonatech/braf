import { ArrowRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { articleExcerpt, parseArticle } from '@/lib/articleFormatting';
import { programArticleLink } from '@/lib/programLinks';
export interface PublicProgramContent {
  id:string;
  title:string;
  description:string|null;
  program_category:string;
  file_url:string;
  file_type:string;
  thumbnail_url:string|null;
  tags?:string[]|null;
}
export default function ProgramContentCard({item,categoryName}:{item:PublicProgramContent;categoryName:string}){
  const firstParagraph=parseArticle(item.description??'',item.title).find(b=>b.kind==='paragraph');
  const excerpt=articleExcerpt(firstParagraph&&'text' in firstParagraph?firstParagraph.text:item.description??'',item.title);
  return <article className="min-w-0 rounded-lg border border-border bg-card">
    <Link to={programArticleLink(item.id)} aria-label={'Read more about '+item.title} className="group grid grid-cols-[80px_minmax(0,1fr)] sm:grid-cols-[120px_minmax(0,1fr)] items-start gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg hover:bg-muted/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors">
      <div className="relative flex items-center justify-center w-full h-20 sm:h-[100px] border border-border/60 rounded-md overflow-hidden bg-white">
        {item.file_type==='video'&&!item.thumbnail_url?<video src={item.file_url} preload="metadata" muted playsInline className="w-full h-full object-contain"/>:<img src={item.thumbnail_url||item.file_url} loading="lazy" alt="" className="w-full h-full object-contain p-1.5"/>}
        {item.file_type==='video'&&<span aria-hidden="true" className="absolute inset-0 flex items-center justify-center"><span className="rounded-full bg-black/65 text-white p-2"><Play size={16}/></span></span>}
      </div>
      <div className="min-w-0 space-y-1.5">
        <p className="text-xs font-medium text-muted-foreground">{categoryName}</p>
        <h3 className="font-heading text-sm sm:text-base font-semibold leading-snug text-foreground break-words group-hover:text-primary">{item.title}</h3>
        {excerpt&&<p className="text-xs sm:text-sm leading-normal text-muted-foreground line-clamp-2 break-words">{excerpt}</p>}
        <span className="inline-flex items-center gap-1.5 font-semibold text-sm text-primary group-hover:underline underline-offset-4">Read more <ArrowRight size={14} aria-hidden="true"/></span>
      </div>
    </Link>
  </article>;
}

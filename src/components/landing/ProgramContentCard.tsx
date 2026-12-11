import { Film,Image,Sparkles,ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { articleExcerpt } from '@/lib/articleFormatting';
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
const icons={video:Film,image:Image,gif:Sparkles,sticker:Sparkles};
export default function ProgramContentCard({item,categoryName}:{item:PublicProgramContent;categoryName:string}){
  const Icon=icons[item.file_type as keyof typeof icons]??Image;
  return <Link to={programArticleLink(item.id)} aria-label={'Read more about '+item.title} className="braf-card min-w-0 w-full flex flex-col text-left overflow-hidden group cursor-pointer hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors">
        <div className="w-full h-28 sm:h-32 lg:h-36 bg-muted/10 relative overflow-hidden border-b border-border/60">
          {item.file_type==='video'?<video src={item.file_url} preload="metadata" muted playsInline className="w-full h-full object-contain p-3"/>:<img src={item.thumbnail_url||item.file_url} loading="lazy" alt="" className="w-full h-full object-contain p-3"/>}
          <span className="absolute top-2 left-2 bg-card/95 px-2 py-1 rounded text-xs font-medium flex items-center gap-1"><Icon size={12}/>{item.file_type}</span>
        </div>
        <div className="p-3 sm:p-4 flex-1 flex flex-col w-full">
          <span className="text-xs text-muted-foreground">{categoryName}</span>
          <h3 className="font-heading font-semibold text-foreground mt-1 break-words">{item.title}</h3>
          {item.description&&<p className="text-sm text-muted-foreground mt-2 line-clamp-2 break-words">{articleExcerpt(item.description,item.title)}</p>}
          <span className="mt-auto pt-3 inline-flex items-center gap-1.5 font-semibold text-sm text-primary">Read more <ArrowRight size={14} aria-hidden="true"/></span>
        </div>
  </Link>;
}

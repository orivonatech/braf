import { Film,Image,Sparkles,ArrowRight } from 'lucide-react';
import { Dialog,DialogTrigger,DialogContent,DialogTitle,DialogDescription,DialogClose } from '@/components/ui/dialog';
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
  return <Dialog>
    <DialogTrigger asChild>
      <button type="button" aria-label={'Read more about '+item.title} className="braf-card min-w-0 w-full flex flex-col text-left overflow-hidden group cursor-pointer hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors">
        <div className="w-full aspect-video bg-muted/20 relative overflow-hidden">
          {item.file_type==='video'?<video src={item.file_url} preload="metadata" muted playsInline className="w-full h-full object-cover"/>:<img src={item.thumbnail_url||item.file_url} loading="lazy" alt="" className="w-full h-full object-cover"/>}
          <span className="absolute top-2 left-2 bg-card/95 px-2 py-1 rounded text-xs font-medium flex items-center gap-1"><Icon size={12}/>{item.file_type}</span>
        </div>
        <div className="p-4 flex-1 flex flex-col w-full">
          <span className="text-xs text-muted-foreground">{categoryName}</span>
          <h3 className="font-heading font-semibold text-foreground mt-1 break-words">{item.title}</h3>
          {item.description&&<p className="text-sm text-muted-foreground mt-2 line-clamp-2 break-words">{item.description}</p>}
          <span className="mt-auto pt-3 inline-flex items-center gap-1.5 font-semibold text-sm text-primary">Read more <ArrowRight size={14} aria-hidden="true"/></span>
        </div>
      </button>
    </DialogTrigger>
    <DialogContent className="w-[calc(100%-1.5rem)] max-w-3xl max-h-[90dvh] overflow-y-auto rounded-xl p-4 sm:p-6 gap-4">
      <div className="pr-8">
        <p className="text-xs text-muted-foreground mb-2">{categoryName}</p>
        <DialogTitle className="font-heading text-xl leading-snug break-words">{item.title}</DialogTitle>
      </div>
      {item.file_type==='video'?<video src={item.file_url} controls playsInline preload="metadata" className="w-full max-h-[45dvh] rounded-lg object-contain bg-black"/>:<img src={item.file_url} alt={item.title} className="w-full max-h-[45dvh] rounded-lg object-contain bg-muted/30"/>}
      <DialogDescription className="text-sm sm:text-base text-foreground whitespace-pre-wrap break-words leading-relaxed">{item.description||'No additional description available.'}</DialogDescription>
      {!!item.tags?.length&&<div className="flex flex-wrap gap-2">{item.tags.map((tag,i)=><span key={i} className="rounded-md bg-muted px-2 py-1 text-xs">{tag}</span>)}</div>}
      <DialogClose asChild><button type="button" className="btn-accent justify-self-start min-h-11">Close</button></DialogClose>
    </DialogContent>
  </Dialog>;
}

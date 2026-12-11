import {useState,useId} from 'react';
import {ChevronLeft,ChevronRight} from 'lucide-react';
import ArticleImage from './ArticleImage';
import {stemSummary,stemImages} from '@/lib/stemProjects';
type StemItem={id:string;title:string;description:string|null;file_type:string;file_url:string;thumbnail_url?:string|null;additional_images?:string[]|null};

function ProjectGallery({title,images}:{title:string;images:string[]}){
 const [selected,setSelected]=useState(0);
 const current=Math.min(selected,images.length-1),uid=useId();
 if(!images.length)return null;
 return <div className="min-w-0 space-y-2">
  <div className="relative bg-white border border-border rounded-lg overflow-hidden">
   <ArticleImage src={images[current]} alt={title+' — image '+(current+1)} loading="lazy" wrapperClassName="w-full" className="block w-full aspect-[16/10] max-h-[360px] object-contain p-2 sm:p-3"/>
  </div>
  {images.length>1&&<>
   <div className="flex items-center justify-between gap-2">
    <span id={uid} aria-live="polite" className="text-xs text-muted-foreground tabular-nums">Image {current+1} of {images.length}</span>
    <div className="flex gap-1">
     <button type="button" aria-label="Previous project image" disabled={current===0} onClick={()=>setSelected(current-1)} className="w-11 h-11 rounded-md border border-border flex items-center justify-center hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-35"><ChevronLeft size={19} aria-hidden="true"/></button>
     <button type="button" aria-label="Next project image" disabled={current===images.length-1} onClick={()=>setSelected(current+1)} className="w-11 h-11 rounded-md border border-border flex items-center justify-center hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-35"><ChevronRight size={19} aria-hidden="true"/></button>
    </div>
   </div>
   <div role="group" aria-label="Select a project image" className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-4 xl:grid-cols-5 gap-2">
    {images.map((url,i)=><button type="button" key={url} onClick={()=>setSelected(i)} aria-label={'Show project image '+(i+1)} aria-pressed={current===i} className={'aspect-[4/3] min-h-11 min-w-0 rounded-md border-2 overflow-hidden bg-white p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-safe:transition-colors '+(current===i?'border-primary':'border-border hover:border-primary/60')}><img src={url} alt="" loading="lazy" className="h-full w-full object-contain"/></button>)}
   </div>
  </>}
 </div>;
}

export default function StemProjectCard({item,heading='h4'}:{item:StemItem;heading?:'h1'|'h4'}){
 const Heading=heading,images=stemImages(item),summary=stemSummary(item);
 const aqua=item.id==='933be5ff-3542-4766-93c5-647428c3bc38';
 const title=aqua&&item.title.startsWith('AquaSmart:')?'AquaSmart':item.title;
 const subtitle=title!==item.title?item.title.slice(title.length+1).trim():null;
 return <article className="min-w-0 overflow-hidden rounded-xl border border-border bg-background shadow-sm">
  <div className={'grid items-start gap-4 p-3 sm:p-5 lg:p-6 '+(images.length?'lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-7':'')}>
   <div className="min-w-0 space-y-3 lg:py-3">
    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary"><span className="h-0.5 w-6 bg-accent" aria-hidden="true"/>STEM innovation</div>
    <Heading className="font-heading font-bold text-xl sm:text-2xl tracking-tight text-foreground break-words">{title}</Heading>
    {subtitle&&<p className="font-medium text-sm sm:text-base text-foreground leading-snug">{subtitle}</p>}
    {summary&&<p className="border-t border-border pt-3 text-sm sm:text-[15px] leading-relaxed text-black dark:text-foreground public-prose">{summary}</p>}
   </div>
   {!!images.length&&<ProjectGallery key={JSON.stringify(images)} title={title} images={images}/>}
  </div>
 </article>;
}

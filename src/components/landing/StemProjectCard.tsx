import {useState} from 'react';
import {ChevronLeft,ChevronRight} from 'lucide-react';
import ArticleImage from './ArticleImage';
import {stemSummary,stemImages} from '@/lib/stemProjects';
type StemItem={id:string;title:string;description:string|null;file_type:string;file_url:string;thumbnail_url?:string|null;additional_images?:string[]|null};

function ProjectGallery({title,images}:{title:string;images:string[]}){
 const [selected,setSelected]=useState(0);
 const current=Math.min(selected,images.length-1);
 if(!images.length)return null;
 const arrowClass='w-11 h-11 shrink-0 rounded-md flex items-center justify-center text-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-35';
 return <div data-testid="stem-project-gallery" role="group" aria-label={title+' image gallery'} className="min-w-0 w-full max-w-[520px] mx-auto space-y-3">
  <ArticleImage src={images[current]} alt={title+' — image '+(current+1)} loading="lazy" decoding="async" wrapperClassName="w-fit max-w-full mx-auto" className="block max-w-full w-auto h-auto max-h-[300px] object-contain rounded-lg"/>
  {images.length>1&&<>
   <div className="flex items-center justify-center gap-1 sm:gap-2">
    <button type="button" aria-label="Previous project image" disabled={current===0} onClick={()=>setSelected(current-1)} className={arrowClass}><ChevronLeft size={18} aria-hidden="true"/></button>
    <div role="group" aria-label="Select a project image" className="flex flex-wrap justify-center gap-1.5 min-w-0">
     {images.map((url,i)=><button type="button" key={url} onClick={()=>setSelected(i)} aria-label={'Show project image '+(i+1)} aria-pressed={current===i} className={'w-14 sm:w-[76px] h-12 sm:h-14 shrink-0 rounded-md border overflow-hidden bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 '+(current===i?'border-primary ring-1 ring-primary':'border-border hover:border-primary/60')}><img src={url} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain"/></button>)}
    </div>
    <button type="button" aria-label="Next project image" disabled={current===images.length-1} onClick={()=>setSelected(current+1)} className={arrowClass}><ChevronRight size={18} aria-hidden="true"/></button>
   </div>
   <p aria-live="polite" className="text-center text-xs text-muted-foreground tabular-nums">Image {current+1} of {images.length}</p>
  </>}
 </div>;
}

export default function StemProjectCard({item,heading='h4'}:{item:StemItem;heading?:'h1'|'h4'}){
 const Heading=heading,images=stemImages(item),summary=stemSummary(item);
 const aqua=item.id==='933be5ff-3542-4766-93c5-647428c3bc38';
 const title=aqua&&item.title.startsWith('AquaSmart:')?'AquaSmart':item.title;
 const subtitle=title!==item.title?item.title.slice(title.length+1).trim():null;
 const paragraphs=aqua?summary.split(/(?=IoT water-quality monitoring)/).map(part=>part.trim()).filter(Boolean):[summary];
 return <article data-testid="stem-project-article" className="min-w-0 py-3 sm:py-4 space-y-3">
  <header className="space-y-1.5">
   <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary"><span className="h-0.5 w-6 bg-accent" aria-hidden="true"/>STEM innovation</div>
   <Heading className="font-heading font-bold text-xl sm:text-2xl leading-tight text-foreground break-words">{title}</Heading>
  </header>
  <div className={'grid items-center gap-4 '+(images.length?'lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8':'')}>
   <div data-testid="stem-project-copy" className="min-w-0 space-y-2.5">
    {subtitle&&<p className="font-medium text-sm sm:text-base text-muted-foreground leading-relaxed">{subtitle}</p>}
    {paragraphs.filter(Boolean).map((paragraph,i)=><p key={i} className="text-sm leading-relaxed text-foreground public-prose hyphens-none break-words">{paragraph}</p>)}
   </div>
   {!!images.length&&<ProjectGallery key={JSON.stringify(images)} title={title} images={images}/>}
  </div>
 </article>;
}

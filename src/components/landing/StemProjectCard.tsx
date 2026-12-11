import ArticleImage from './ArticleImage';
import {stemSummary,stemImages} from '@/lib/stemProjects';
type StemItem={id:string;title:string;description:string|null;file_type:string;file_url:string;thumbnail_url?:string|null;additional_images?:string[]|null};
export default function StemProjectCard({item,heading='h4'}:{item:StemItem;heading?:'h1'|'h4'}){
 const Heading=heading,images=stemImages(item),summary=stemSummary(item);
 return <article className="rounded-lg border border-border bg-background p-3 sm:p-4 space-y-3 min-w-0">
  <Heading className={'font-heading font-semibold text-foreground break-words '+(heading==='h1'?'text-xl sm:text-2xl':'text-base sm:text-lg')}>{item.title}</Heading>
  {summary&&<p className="text-sm leading-relaxed text-muted-foreground public-prose">{summary}</p>}
  {!!images.length&&<div aria-label="Project images" className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 gap-2">
   {images.map((url,i)=><figure key={url} className="rounded-md border border-border bg-white overflow-hidden min-w-0"><ArticleImage src={url} alt={item.title+' — image '+(i+1)} loading="lazy" className="w-full h-40 sm:h-48 object-contain p-1"/></figure>)}
  </div>}
 </article>;
}

import {useState} from 'react';
import {ChevronLeft,ChevronRight} from 'lucide-react';
import ArticleImage from './ArticleImage';
import ArticleBody from './ArticleBody';
import {formatArticleDate} from '@/lib/articleCatalog';
import {safeArticleLink} from '@/lib/articleFormatting';
import type {PublicProgramContent} from './ProgramContentCard';

type Item=PublicProgramContent & {additional_images?:string[]|null};

function CommunityGallery({title,images}:{title:string;images:string[]}){
 const [selected,setSelected]=useState(0);
 const current=Math.min(selected,images.length-1);
 if(!images.length)return null;
 const arrow='inline-flex size-11 shrink-0 items-center justify-center rounded-md hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-35';
 return <div role="group" aria-label={title+' photo gallery'} className="w-full min-w-0 space-y-3">
  <div className="flex w-full aspect-[4/3] items-center justify-center">
   <ArticleImage src={images[current]} alt={title+' — photo '+(current+1)} loading="lazy" decoding="async" wrapperClassName="w-fit max-w-full mx-auto" className="block max-w-full w-auto h-auto max-h-[280px] sm:max-h-[340px] object-contain rounded-lg"/>
  </div>
  {images.length>1&&<>
   <div className="flex items-center justify-center gap-1">
    <button type="button" aria-label="Previous photo" disabled={current===0} onClick={()=>setSelected(current-1)} className={arrow}><ChevronLeft size={18} aria-hidden="true"/></button>
    <div role="group" aria-label="Select a photo" className="min-w-0 flex flex-wrap justify-center gap-1.5">
     {images.map((url,i)=><button type="button" key={url} aria-label={'Show photo '+(i+1)} aria-pressed={current===i} onClick={()=>setSelected(i)} className={'w-14 h-11 sm:w-16 rounded-md overflow-hidden border focus-visible:ring-2 focus-visible:ring-primary '+(current===i?'border-primary ring-1 ring-primary':'border-border')}><img src={url} alt="" loading="lazy" decoding="async" className="w-full h-full object-contain"/></button>)}
    </div>
    <button type="button" aria-label="Next photo" disabled={current===images.length-1} onClick={()=>setSelected(current+1)} className={arrow}><ChevronRight size={18} aria-hidden="true"/></button>
   </div>
   <p aria-live="polite" className="text-xs text-center text-muted-foreground tabular-nums">Image {current+1} of {images.length}</p>
  </>}
 </div>;
}

export default function CommunityArticle({item}:{item:Item}){
 const date=formatArticleDate(item.publish_date);
 const isVideo=item.file_type==='video';
 const video=isVideo?safeArticleLink(item.file_url):null;
 const images=[...new Set([isVideo?null:item.file_url,...(item.additional_images??[])].flatMap(value=>{const url=value?safeArticleLink(value):null;return url?[url]:[];}))];
 const hasMedia=Boolean(video||images.length);
 return <article data-testid="community-full-article" aria-labelledby={'community-article-'+item.id} className="min-w-0 py-5 sm:py-6 space-y-3">
  <header className="space-y-1.5">
   {date&&<time dateTime={item.publish_date!} className="text-xs italic text-muted-foreground">{date}</time>}
   <h4 id={'community-article-'+item.id} className="font-heading text-base sm:text-lg font-semibold leading-snug break-words">{item.title}</h4>
  </header>
  <div className={'grid min-w-0 items-start gap-4 '+(hasMedia?'lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-8':'')}>
   <div className="min-w-0"><ArticleBody text={item.description??''} title={item.title} images={item.additional_images??[]} editorial headingLevel={5}/></div>
   {hasMedia&&<div className="min-w-0 w-full max-w-[520px] mx-auto space-y-3">
    {video&&<video controls playsInline preload="metadata" src={video} poster={item.thumbnail_url?safeArticleLink(item.thumbnail_url)??undefined:undefined} className="block w-full max-h-[340px] rounded-lg bg-black object-contain"/>}
    {!!images.length&&<CommunityGallery key={JSON.stringify(images)} title={item.title} images={images}/>}
   </div>}
  </div>
 </article>;
}

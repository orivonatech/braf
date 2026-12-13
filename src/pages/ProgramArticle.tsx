import PublicSeo from '@/components/landing/PublicSeo';
import SharePage from '@/components/landing/SharePage';
import StemProjectCard from '@/components/landing/StemProjectCard';
import {stemSummary} from '@/lib/stemProjects';
import { useEffect } from 'react';
import ArticleImage from '@/components/landing/ArticleImage';
import ArticleBody from '@/components/landing/ArticleBody';
import { articleExcerpt } from '@/lib/articleFormatting';
import { Link,Navigate,useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight } from 'lucide-react';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import { supabase } from '@/integrations/supabase/client';
import { useProgramSettings } from '@/hooks/useProgramSettings';
import { programLink, isTalentCategory, resolveProgramCategory, isProgramArticleId, programArticleLink, STEM_PROJECT_CATEGORY, STEM_PROJECT_LINK, ACHIEVEMENTS_CATEGORY, ACHIEVEMENTS_LINK, HOLIDAY_CAMP_CATEGORY, HOLIDAY_CAMP_LINK } from '@/lib/programLinks';

export default function ProgramArticle(){
  const {id}=useParams();
  const settings=useProgramSettings();
  const valid=isProgramArticleId(id);
  const query=useQuery({
    queryKey:['braf-published-article',id],
    enabled:valid,
    staleTime:0,
    retry:false,
    queryFn:async()=>{
      const {data,error}=await supabase.from('program_content')
        .select('id,title,description,program_category,file_url,file_type,thumbnail_url,tags,publish_date,additional_images')
        .eq('id',id!).eq('published',true).maybeSingle();
      if(error)throw error;
      return data;
    },
  });
  const item=query.data;
  const isStem=item?.program_category===STEM_PROJECT_CATEGORY;
  const isAchievement=item?.program_category===ACHIEVEMENTS_CATEGORY;
  const isCamp=item?.program_category===HOLIDAY_CAMP_CATEGORY;
  const isCommunity=isAchievement||isCamp;
  const category=resolveProgramCategory(item?.program_category??null);
  const categoryName=category==='all'?(item?.program_category??'Programs'):settings.name(category);
  const back=isCamp?HOLIDAY_CAMP_LINK:isAchievement?ACHIEVEMENTS_LINK:isStem?STEM_PROJECT_LINK:category==='all'?'/programs':programLink(category);
  useEffect(()=>{window.scrollTo({top:0,behavior:'instant'});},[id]);
  if(isTalentCategory(category))return <Navigate to={programLink(category)} replace/>;
  return <div className="min-h-screen flex flex-col bg-background">
    <PublicSeo title={item?item.title+' | BRAF Ltd':'Program article | BRAF Ltd'} description={item?((isStem?stemSummary(item):articleExcerpt(item.description??'',item.title))||item.title).slice(0,160):'BRAF program article'} path={programArticleLink(id??'')} noindex={!item||query.isError} image={item?.file_type==='video'?item.thumbnail_url??undefined:item?.file_url}/>
    <Navbar activeSection={isCommunity?'#home':isStem?'#projects':undefined}/>
    <main id="main-content" tabIndex={-1} className="flex-1 w-full public-inner-page pb-6 sm:pb-8">
      <div className="public-reading-shell">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mb-3">
          <Link to={isCommunity?"/#community":isStem?"/#projects":"/programs"} className="hover:underline">{isCommunity?"Community":isStem?"Projects":"Programs"}</Link>
          {item&&<><ChevronRight size={14} aria-hidden="true"/><Link to={back} className="hover:underline">{categoryName}</Link></>}
        </nav>
        {!valid?<section className="py-8"><h1 className="font-heading text-2xl font-bold">Article not found</h1><p className="mt-2 text-muted-foreground">This article is unavailable.</p><Link className="inline-flex mt-4 text-primary font-semibold" to="/programs">Browse programs</Link></section>
        :query.isLoading?<p role="status" className="py-8 text-muted-foreground">Loading article…</p>
        :query.isError?<section role="alert" className="py-8"><h1 className="font-heading text-2xl font-bold">Unable to load article</h1><button type="button" className="btn-accent mt-4" onClick={()=>query.refetch()}>Try again</button></section>
        :!item?<section className="py-8"><h1 className="font-heading text-2xl font-bold">Article not found</h1><p className="mt-2 text-muted-foreground">This article is unavailable or has not been published.</p><Link className="inline-flex mt-4 text-primary font-semibold" to="/programs">Browse programs</Link></section>
        :isStem?<><StemProjectCard item={item} heading="h1"/><SharePage title={item.title} path={programArticleLink(item.id)}/></>:<article className="min-w-0">
          <p className="text-sm font-semibold text-primary mb-2">{categoryName}</p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold leading-tight tracking-tight break-words">{item.title}</h1>
          <div className="mt-3 mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <span className="text-sm text-muted-foreground italic">BRAF Ltd{item.publish_date&&Number.isFinite(Date.parse(item.publish_date))?' · '+new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Kigali'}).format(new Date(item.publish_date)):''}</span>
            <SharePage title={item.title} path={programArticleLink(item.id)}/>
          </div>
          {item.file_type==='video'?<video src={item.file_url} controls playsInline preload="metadata" className="block w-full max-w-2xl mx-auto max-h-[360px] rounded-lg object-contain bg-black"/>
            :<ArticleImage src={item.file_url} alt={item.title} wrapperClassName="w-fit max-w-full mx-auto overflow-hidden rounded-lg" className={isAchievement?"block max-w-full w-auto h-auto max-h-[480px] rounded-lg object-contain":"block max-w-full w-auto h-auto max-h-[480px] rounded-lg object-contain"}/>}
          {item.description&&<div className="mt-4"><ArticleBody text={item.description} title={item.title} images={item.additional_images??[]} editorial={isCommunity}/></div>}
          {!!item.additional_images?.length&&<section aria-label="Article image gallery" className="mt-5 space-y-3 max-w-3xl mx-auto"><h2 className="font-heading text-xl font-semibold border-b border-border pb-3">Gallery</h2><div className={"grid grid-cols-1 gap-3 items-start "+(item.additional_images.length===1?"":item.additional_images.length===2?"sm:grid-cols-2":"sm:grid-cols-2 lg:grid-cols-3")}>{item.additional_images.map((url,i)=><figure key={url+i} className="min-w-0 flex justify-center"><ArticleImage src={url} loading="lazy" alt={item.title+' — image '+(i+2)} wrapperClassName="w-fit max-w-full overflow-hidden rounded-lg" className="block max-w-full w-auto h-auto max-h-[280px] object-contain"/><figcaption className="sr-only">Image {i+2} of {item.additional_images.length+1}</figcaption></figure>)}</div></section>}
          {!!item.tags?.length&&<div className="max-w-prose mx-auto mt-6 flex flex-wrap gap-2">{item.tags.map((tag,i)=><span key={i} className="rounded-md bg-card border border-border px-2 py-1 text-xs">{tag}</span>)}</div>}
        </article>}
      </div>
    </main>
    <Footer/>
  </div>;
}

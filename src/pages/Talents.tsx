import {useEffect} from 'react';
import {Link,Navigate,useParams,useLocation} from 'react-router-dom';
import {Images} from 'lucide-react';
import ProgramIcon from '@/components/landing/ProgramIcon';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import PublicSeo from '@/components/landing/PublicSeo';
import ArticleImage from '@/components/landing/ArticleImage';
import {useProgramSettings} from '@/hooks/useProgramSettings';
import {useArticleCatalog} from '@/hooks/useArticleCatalog';
import {categoryFromSlug,isTalentCategory,programLink,programSlugs,TALENT_CATEGORIES,type TalentCategory} from '@/lib/programLinks';
import {talentInfo} from '@/components/landing/TalentDirectory';
import {talentsSeo} from '@/lib/publicSeo';
import {categoryDescriptions} from '@/lib/programPresentation';

function TalentProfile({category}:{category:TalentCategory}){
 const settings=useProgramSettings(),info=talentInfo[category],query=useArticleCatalog(category,'','newest',1);
 const items=query.data?.items??[];
 return <section id={programSlugs[category]} aria-labelledby={'talent-'+programSlugs[category]} tabIndex={-1} className="scroll-mt-24 border-b border-border pb-5 pt-3 space-y-3 min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"><header className="space-y-2"><div className="flex items-center gap-3"><ProgramIcon category={category} size="section"/><h2 id={'talent-'+programSlugs[category]} className="font-heading font-semibold text-lg">{info.name}</h2></div><p className="text-sm font-semibold text-foreground">{settings.find(category)?.headline??categoryDescriptions[category].headline}</p><p className="text-sm leading-relaxed public-prose">{settings.find(category)?.description??categoryDescriptions[category].body}</p></header><div className="border-t pt-3 space-y-2"><h3 className="font-heading font-semibold text-base">Talent areas</h3><div className="grid sm:grid-cols-2 gap-2.5">{info.areas.map(([name,body])=><article key={name} className="border-l-2 border-amber-500 pl-3 space-y-1"><h4 className="font-heading font-semibold text-sm">{name}</h4><p className="text-sm leading-relaxed text-muted-foreground">{body}</p></article>)}</div></div><section className="space-y-2" aria-label={info.name+' gallery'}><h3 className="flex gap-2 items-center font-heading font-semibold text-base"><Images size={19} aria-hidden="true"/>Activities and gallery</h3>{query.isLoading?<p role="status" className="text-sm">Loading gallery…</p>:query.isError?<p role="alert" className="text-sm">Unable to load gallery. <button type="button" className="underline" onClick={()=>query.refetch()}>Retry</button></p>:items.length?<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{items.map(item=><article key={item.id} className="min-w-0 rounded-lg border bg-card overflow-hidden"><div className="aspect-[4/3] max-h-[240px] bg-muted flex items-center justify-center">{item.file_type==='video'?<video controls playsInline preload="metadata" src={item.file_url} poster={item.thumbnail_url??undefined} className="w-full h-full object-contain"/>:<ArticleImage src={item.file_url} alt={item.title} loading="lazy" wrapperClassName="w-full h-full" className="w-full h-full object-contain"/>}</div><h3 className="font-heading font-semibold text-sm p-2.5 break-words">{item.title}</h3>{!!item.additional_images?.length&&<div className="grid grid-cols-3 gap-1 p-2">{item.additional_images.map((url,i)=><ArticleImage key={url+i} src={url} alt={item.title+' — image '+(i+2)} loading="lazy" className="w-full aspect-square object-contain"/>)}</div>}</article>)}</div>:<p className="text-sm text-muted-foreground italic">No activity media published yet.</p>}</section></section>;
}
export default function Talents(){
 const {slug}=useParams(),{hash}=useLocation(),category=categoryFromSlug(slug);
 useEffect(()=>{
  if(slug)return;
  const target=TALENT_CATEGORIES.find(c=>'#'+programSlugs[c]===hash);
  const frame=window.requestAnimationFrame(()=>{
   if(target){const element=document.getElementById(programSlugs[target]);element?.scrollIntoView({block:'start'});element?.focus({preventScroll:true});}
   else window.scrollTo(0,0);
  });
  return ()=>window.cancelAnimationFrame(frame);
 },[slug,hash]);
 if(slug)return <Navigate replace to={isTalentCategory(category)?programLink(category):'/talents'}/>;
 return <div className="min-h-screen flex flex-col bg-background"><PublicSeo {...talentsSeo}/><Navbar/><main id="main-content" tabIndex={-1} className="public-inner-page flex-1"><div data-testid="talent-page-shell" className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 pb-6 space-y-3"><header className="space-y-1"><p className="text-xs font-semibold uppercase tracking-wide text-primary">Talent development</p><h1 className="font-heading font-bold text-xl sm:text-2xl leading-tight">Talents</h1><p className="text-sm text-muted-foreground italic">Discover practical talent development, activities and achievements. No enrollment is required.</p></header><nav aria-label="On this page" className="flex flex-wrap gap-2 border-b pb-2">{TALENT_CATEGORIES.map(c=>{return <Link key={c} to={programLink(c)} className="inline-flex items-center gap-2 min-h-11 rounded-sm px-2 text-sm font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary"><ProgramIcon category={c} size="inline"/>{talentInfo[c].name}</Link>;})}</nav>{TALENT_CATEGORIES.map(c=><TalentProfile key={c} category={c}/>)}</div></main><Footer/></div>;
}

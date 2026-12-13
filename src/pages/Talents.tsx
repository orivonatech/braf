import {useEffect} from 'react';
import {Link,Navigate,useParams,useLocation} from 'react-router-dom';
import {ArrowRight,Images} from 'lucide-react';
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
 const settings=useProgramSettings(),info=talentInfo[category],Icon=info.icon,query=useArticleCatalog(category,'','newest',1);
 const items=query.data?.items??[];
 return <section id={programSlugs[category]} aria-labelledby={'talent-'+programSlugs[category]} tabIndex={-1} className="scroll-mt-24 rounded-xl border bg-card p-4 sm:p-6 space-y-4 min-w-0"><header className="space-y-2"><div className="flex items-center gap-3"><span className="rounded-lg bg-primary/10 p-2"><Icon className="text-primary" size={25} aria-hidden="true"/></span><h2 id={'talent-'+programSlugs[category]} className="font-heading font-bold text-xl sm:text-2xl">{info.name}</h2></div><p className="text-sm font-semibold text-foreground">{settings.find(category)?.headline??categoryDescriptions[category].headline}</p><p className="text-sm leading-relaxed public-prose">{settings.find(category)?.description??categoryDescriptions[category].body}</p></header><div className="border-t pt-4 space-y-2"><h3 className="font-heading font-semibold text-base">Talent areas</h3><div className="grid sm:grid-cols-2 gap-3">{info.areas.map(([name,body])=><article key={name} className="rounded-lg border bg-card p-4 space-y-1"><h4 className="font-heading font-semibold">{name}</h4><p className="text-sm leading-relaxed text-muted-foreground">{body}</p></article>)}</div></div><section className="space-y-2" aria-label={info.name+' gallery'}><h3 className="flex gap-2 items-center font-heading font-semibold text-base"><Images size={19} aria-hidden="true"/>Activities and gallery</h3>{query.isLoading?<p role="status" className="text-sm">Loading gallery…</p>:query.isError?<p role="alert" className="text-sm">Unable to load gallery. <button type="button" className="underline" onClick={()=>query.refetch()}>Retry</button></p>:items.length?<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{items.map(item=><article key={item.id} className="min-w-0 rounded-lg border bg-card overflow-hidden"><div className="aspect-[4/3] bg-muted flex items-center justify-center">{item.file_type==='video'?<video controls playsInline preload="metadata" src={item.file_url} poster={item.thumbnail_url??undefined} className="w-full h-full object-contain"/>:<ArticleImage src={item.file_url} alt={item.title} loading="lazy" wrapperClassName="w-full h-full" className="w-full h-full object-contain"/>}</div><h3 className="font-heading font-semibold text-sm p-3 break-words">{item.title}</h3>{!!item.additional_images?.length&&<div className="grid grid-cols-3 gap-1 p-2">{item.additional_images.map((url,i)=><ArticleImage key={url+i} src={url} alt={item.title+' — image '+(i+2)} loading="lazy" className="w-full aspect-square object-contain"/>)}</div>}</article>)}</div>:<p className="text-sm text-muted-foreground">No activity media published yet.</p>}</section><Link to="/#footer" className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary text-sm hover:underline">Contact BRAF about {info.name} <ArrowRight size={15} aria-hidden="true"/></Link></section>;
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
 return <div className="min-h-screen flex flex-col bg-background"><PublicSeo {...talentsSeo}/><Navbar/><main className="public-inner-page flex-1"><div className="container mx-auto px-4 sm:px-6 lg:px-8 pb-8 space-y-5"><header className="space-y-2"><p className="text-xs font-semibold uppercase tracking-wide text-primary">Talent development</p><h1 className="font-heading font-bold text-2xl sm:text-3xl">Talents</h1><p className="text-sm text-muted-foreground">Discover practical talent development, activities and achievements. No enrollment is required.</p></header><nav aria-label="On this page" className="flex flex-wrap gap-2 border-b pb-3">{TALENT_CATEGORIES.map(c=>{const Icon=talentInfo[c].icon;return <Link key={c} to={programLink(c)} className="inline-flex items-center gap-2 min-h-11 rounded-md border bg-card px-3 text-sm font-semibold text-primary hover:border-primary focus-visible:ring-2 focus-visible:ring-primary"><Icon size={17} aria-hidden="true"/>{talentInfo[c].name}</Link>;})}</nav>{TALENT_CATEGORIES.map(c=><TalentProfile key={c} category={c}/>)}</div></main><Footer/></div>;
}

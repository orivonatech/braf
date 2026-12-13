import {useEffect} from 'react';
import {Link,Navigate,useParams} from 'react-router-dom';
import {ArrowLeft,ArrowRight,Images} from 'lucide-react';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import PublicSeo from '@/components/landing/PublicSeo';
import ArticleImage from '@/components/landing/ArticleImage';
import {useProgramSettings} from '@/hooks/useProgramSettings';
import {useArticleCatalog} from '@/hooks/useArticleCatalog';
import {categoryFromSlug,isTalentCategory,programLink,type TalentCategory} from '@/lib/programLinks';
import TalentDirectory,{talentInfo} from '@/components/landing/TalentDirectory';
import {categoryDescriptions} from '@/lib/programPresentation';

function TalentProfile({category}:{category:TalentCategory}){
 const settings=useProgramSettings(),info=talentInfo[category],Icon=info.icon,query=useArticleCatalog(category,'','newest',1);
 const items=query.data?.items??[];
 return <div className="space-y-4"><section className="rounded-xl border bg-card p-4 sm:p-6 space-y-3"><Icon className="text-primary" size={30} aria-hidden="true"/><h2 className="font-heading font-bold text-xl">{settings.find(category)?.headline??categoryDescriptions[category].headline}</h2><p className="text-sm leading-relaxed public-prose">{settings.find(category)?.description??categoryDescriptions[category].body}</p></section><section className="space-y-2"><h2 className="font-heading font-semibold text-lg">Talent areas</h2><div className="grid sm:grid-cols-2 gap-3">{info.areas.map(([name,body])=><article key={name} className="rounded-lg border bg-card p-4 space-y-1"><h3 className="font-heading font-semibold">{name}</h3><p className="text-sm leading-relaxed text-muted-foreground">{body}</p></article>)}</div></section><section className="space-y-2" aria-label="Talent gallery"><h2 className="flex gap-2 items-center font-heading font-semibold text-lg"><Images size={19} aria-hidden="true"/>Activities and gallery</h2>{query.isLoading?<p role="status" className="text-sm">Loading gallery…</p>:query.isError?<p role="alert" className="text-sm">Unable to load gallery. <button type="button" className="underline" onClick={()=>query.refetch()}>Retry</button></p>:items.length?<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{items.map(item=><article key={item.id} className="min-w-0 rounded-lg border bg-card overflow-hidden"><div className="aspect-[4/3] bg-muted flex items-center justify-center">{item.file_type==='video'?<video controls playsInline preload="metadata" src={item.file_url} poster={item.thumbnail_url??undefined} className="w-full h-full object-contain"/>:<ArticleImage src={item.file_url} alt={item.title} loading="lazy" wrapperClassName="w-full h-full" className="w-full h-full object-contain"/>}</div><h3 className="font-heading font-semibold text-sm p-3 break-words">{item.title}</h3>{!!item.additional_images?.length&&<div className="grid grid-cols-3 gap-1 p-2">{item.additional_images.map((url,i)=><ArticleImage key={url+i} src={url} alt={item.title+' — image '+(i+2)} loading="lazy" className="w-full aspect-square object-contain"/>)}</div>}</article>)}</div>:<p className="text-sm text-muted-foreground">No activity media published yet.</p>}</section><Link to="/#footer" className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary text-sm hover:underline">Contact BRAF about {info.name} <ArrowRight size={15} aria-hidden="true"/></Link></div>;
}
export default function Talents(){
 const {slug}=useParams(),category=categoryFromSlug(slug),selected=isTalentCategory(category)?category:null;
 useEffect(()=>{window.scrollTo(0,0);},[slug]);
 if(slug&&!selected)return <Navigate replace to="/talents"/>;
 const title=selected?talentInfo[selected].name:'Talents';
 return <div className="min-h-screen flex flex-col bg-background"><PublicSeo title={title+' | BRAF Ltd'} description={selected?categoryDescriptions[selected].body.slice(0,158):'Explore Arts, Sports and Martial Arts talent development and activities in Rwanda.'} path={selected?programLink(selected):'/talents'}/><Navbar/><main className="public-inner-page flex-1"><div className="container mx-auto px-4 sm:px-6 lg:px-8 pb-8 space-y-4">{selected&&<Link to="/talents" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft size={16} aria-hidden="true"/>All talents</Link>}<header className="space-y-1"><p className="text-xs font-semibold uppercase tracking-wide text-primary">Talent development</p><h1 className="font-heading font-bold text-2xl sm:text-3xl">{title}</h1><p className="text-sm text-muted-foreground">Discover practical talent development, activities and achievements. No enrollment is required.</p></header>{selected?<TalentProfile key={selected} category={selected}/>:<TalentDirectory/>}</div></main><Footer/></div>;
}

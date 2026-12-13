import { useState, useEffect, useCallback } from 'react';
import { useArticleCatalog } from '@/hooks/useArticleCatalog';
import { ARTICLE_PAGE_SIZE, articlePage } from '@/lib/articleCatalog';
import ProgramNavigation from '@/components/landing/ProgramNavigation';
import AcademicDirectory from '@/components/landing/AcademicDirectory';
import ProgramDetails from '@/components/landing/ProgramDetails';
import ProgramOverview from '@/components/landing/ProgramOverview';
import {showArticleSection} from '@/lib/programPresentation';
import TrainingCurriculum from '@/components/landing/TrainingCurriculum';
import ProgramContentCard from '@/components/landing/ProgramContentCard';
import { ProgramProjects } from '@/components/landing/ProjectsSection';
import { useProgramSettings } from '@/hooks/useProgramSettings';
import PublicSeo from '@/components/landing/PublicSeo';
import SharePage from '@/components/landing/SharePage';
import {programSeo,directorySeo} from '@/lib/publicSeo';
import { Search, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Link, Navigate, useSearchParams, useParams, useNavigate } from 'react-router-dom';
import { ACADEMIC_CATEGORIES as CATEGORIES, isTalentCategory, resolveProgramCategory, categoryFromSlug, programLink, type ProgramCategory, STEM_PROJECT_CATEGORY, STEM_PROJECT_LINK } from '@/lib/programLinks';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';



export default function Programs() {
  const settings=useProgramSettings();
  const [searchParams,setSearchParams]=useSearchParams();
  const {slug}=useParams(),navigate=useNavigate();
  const activeCategory=slug?categoryFromSlug(slug):resolveProgramCategory(searchParams.get('category'));
  const seo=activeCategory==='all'?directorySeo:programSeo(activeCategory);
  const search=(searchParams.get('q')??'').slice(0,150);
  const sort=searchParams.get('sort')==='oldest'?'oldest':'newest';
  const page=articlePage(searchParams.get('page'));
  const [draftSearch,setDraftSearch]=useState(search);
  useEffect(()=>{setDraftSearch(search);},[search]);
  const change=useCallback((changes:Record<string,string|null>,replace=false)=>setSearchParams(prev=>{
    const next=new URLSearchParams(prev);
    Object.entries(changes).forEach(([key,value])=>value?next.set(key,value):next.delete(key));
    return next;
  },{replace}),[setSearchParams]);
  const setActiveCategory=(category:ProgramCategory|'all')=>navigate(category==='all'?'/programs':programLink(category));
  const query=useArticleCatalog(activeCategory==='all'?'academic':activeCategory,search,sort,page);
  const total=query.data?.count??0;
  const pages=Math.max(1,Math.ceil(total/ARTICLE_PAGE_SIZE));
  const articles=query.data?.items??[];
  useEffect(()=>{
    if(query.isSuccess&&page>pages)change({page:pages===1?null:String(pages)},true);
  },[query.isSuccess,page,pages,change]);
  const jump=(next:number)=>{change({page:next===1?null:String(next)});document.getElementById('program-articles')?.scrollIntoView({block:'start'});};
  if(searchParams.get('category')===STEM_PROJECT_CATEGORY)return <Navigate to={STEM_PROJECT_LINK} replace/>;
  if(activeCategory!=='all'&&isTalentCategory(activeCategory))return <Navigate to={programLink(activeCategory)} replace/>;
  if(slug&&activeCategory==='all')return <Navigate to='/programs' replace/>;
  if(!slug&&activeCategory!=='all'){const next=new URLSearchParams(searchParams);next.delete('category');return <Navigate to={programLink(activeCategory)+(next.size?'?'+next.toString():'')} replace/>;}
  return (
    <>
      <PublicSeo {...seo} noindex={!!search||sort==='oldest'||page>1}/>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="public-motion public-page-entry bg-card public-inner-page program-catalog academic-slow-display">
        <div data-testid="academic-page-shell" className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 pb-6">
          <header className={activeCategory==='all'?'mb-3 sm:mb-4 border-l-[3px] border-amber-500 pl-3':'mb-3 sm:mb-4'}><h1 className="font-heading font-bold text-xl sm:text-2xl leading-tight text-foreground">{activeCategory==='all'?'Academic Programs':settings.name(activeCategory)}</h1><p className="text-sm text-muted-foreground mt-1 public-prose italic">{activeCategory==='all'?'Develop practical knowledge and professional skills for your future. Explore '+CATEGORIES.length+' learning areas.':'Explore learning objectives, available training and related resources.'}</p></header>
          <div className={activeCategory==='all'?'block':'grid lg:grid-cols-[220px_minmax(0,1fr)] gap-3 items-start'}>
            {activeCategory!=='all'&&<ProgramNavigation active={activeCategory} onSelect={setActiveCategory} name={settings.name}/>}
            <div key={activeCategory} className={activeCategory==='all'?'min-w-0 space-y-3':'min-w-0 space-y-3 academic-detail-reveal'}>
              {activeCategory==='all'?<AcademicDirectory settings={settings}/>:<ProgramOverview category={activeCategory} settings={settings}/>}
          {activeCategory!=='all'&&<SharePage title={seo.title} path={seo.path} compact/>}
          {activeCategory==='Digital Skills'&&<Link to='/resources' className='inline-flex text-sm font-semibold text-primary underline'>Explore free learning resources</Link>}
          {(activeCategory==='Digital Skills'||activeCategory==='Website Development')&&<TrainingCurriculum category={activeCategory}/>}
          {activeCategory!=='all'&&<ProgramDetails category={activeCategory}/>}
          {activeCategory !== 'all' && <ProgramProjects category={activeCategory} name={settings.name(activeCategory)}/>}
          {showArticleSection(query.status,total,search)&&<section id="program-articles" aria-label="Program articles" className="space-y-3 scroll-mt-20">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-xl font-semibold text-foreground">{activeCategory==='all'?'Articles':settings.name(activeCategory)+' Articles'}</h2>
              {query.isSuccess&&<span className="text-sm text-muted-foreground" aria-live="polite">{total} {total===1?'article':'articles'}</span>}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <form role="search" className="flex flex-wrap items-center gap-2 flex-1 min-w-0" onSubmit={e=>{e.preventDefault();change({q:draftSearch.trim()||null,page:null});}}>
                <div className="relative flex-1 min-w-[100px]">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" aria-hidden="true"/>
                  <input type="search" aria-label="Search article titles" placeholder="Search articles..." maxLength={150} value={draftSearch} onChange={e=>setDraftSearch(e.target.value)} className="min-h-11 w-full rounded-md border border-border bg-card pl-9 pr-3 text-sm"/>
                </div>
                <button type="submit" className="rounded-sm border border-border bg-card px-3 min-h-11 text-sm font-semibold">Search</button>
                {search&&<button type="button" title="Clear search" aria-label="Clear search" onClick={()=>{setDraftSearch('');change({q:null,page:null});}} className="min-h-11 min-w-11 inline-flex justify-center items-center rounded-lg border border-border bg-card"><X size={16}/></button>}
              </form>
              <select aria-label="Sort articles" value={sort} onChange={e=>change({sort:e.target.value==='oldest'?'oldest':null,page:null})} className="min-h-11 rounded-md border border-border bg-card px-3 text-sm"><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select>
            </div>
            {query.isLoading?<p role="status" className="py-2 text-sm text-muted-foreground">Loading articles…</p>:query.isError?<div role="alert" className="rounded-lg border border-border p-4 text-sm">Unable to load articles. <button type="button" onClick={()=>query.refetch()} className="font-semibold underline">Try again</button></div>:!articles.length?<p className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">{search?'No matching articles. Try another title.':'No articles published yet.'}</p>:<>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 auto-rows-fr">
                {articles.map(item=><ProgramContentCard key={item.id} item={item} categoryName={settings.name(resolveProgramCategory(item.program_category)==='all'?item.program_category:resolveProgramCategory(item.program_category))}/>)}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-sm">
                <span className="text-muted-foreground">Showing {(page-1)*ARTICLE_PAGE_SIZE+1}–{Math.min(page*ARTICLE_PAGE_SIZE,total)} of {total}</span>
                {pages>1&&<nav aria-label="Article pagination" className="flex flex-wrap items-center gap-2">
                  <button type="button" aria-label="Previous page" disabled={page<=1} onClick={()=>jump(page-1)} className="inline-flex items-center gap-1 rounded-lg border border-border bg-card min-h-10 px-3 disabled:opacity-40"><ChevronLeft size={16}/>Previous</button>
                  <span aria-live="polite" className="tabular-nums">Page {page} of {pages}</span>
                  <button type="button" aria-label="Next page" disabled={page>=pages} onClick={()=>jump(page+1)} className="inline-flex items-center gap-1 rounded-lg border border-border bg-card min-h-10 px-3 disabled:opacity-40">Next<ChevronRight size={16}/></button>
                </nav>}
              </div>
            </>}
          </section>}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

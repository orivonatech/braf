import { useState, useEffect } from 'react';
import { useArticleCatalog } from '@/hooks/useArticleCatalog';
import { ARTICLE_PAGE_SIZE, articlePage } from '@/lib/articleCatalog';
import EnrollNow from '@/components/landing/EnrollNow';
import TrainingCurriculum from '@/components/landing/TrainingCurriculum';
import ProgramContentCard from '@/components/landing/ProgramContentCard';
import { ProgramProjects } from '@/components/landing/ProjectsSection';
import { useProgramSettings } from '@/hooks/useProgramSettings';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { ArrowLeft, ClipboardCheck, Calendar, Clock, Search, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { PROGRAM_CATEGORIES as CATEGORIES, resolveProgramCategory } from '@/lib/programLinks';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';



const categoryDescriptions: Record<string, { headline: string; body: string }> = {
  'STEM': {
    headline: 'Science, Technology, Engineering and Mathematics',
    body: 'Explore practical science and technology projects, including artificial intelligence, Internet of Things, engineering, and problem-solving for real-world needs.',
  },
  'Website Development': {
    headline: 'Build Modern, Responsive Websites',
    body: 'Explore website design and development through HTML, CSS, JavaScript, responsive layouts, accessibility, Git version control, hosting and deployment. Build practical portfolio projects and develop skills for freelance work and digital careers.',
  },
  'Digital Skills': {
    headline: 'Master the Tools of Tomorrow',
    body: 'From basic computer literacy and internet navigation to coding, web development, and online safety — our Digital Skills program equips youth with the competencies needed for Rwanda\'s growing digital economy and the modern workplace.',
  },
  'Arts': {
    headline: 'Unleash Your Creative Voice',
    body: 'Explore painting, drawing, sculpture, and mixed media while building a portfolio that opens doors to creative careers. Our Arts program nurtures self-expression, visual storytelling, and cultural appreciation in every participant.',
  },
  'Languages': {
    headline: 'Speak the World',
    body: 'Strengthen your communication through English, French, Kinyarwanda, and public speaking training. Language fluency and confident expression unlock educational opportunities, employability, and global collaboration.',
  },
  'Photography': {
    headline: 'Frame the Moment',
    body: 'Learn camera techniques, composition, lighting, and photo editing. From portraits to documentary work, develop the artistic eye and technical mastery to capture compelling images and build a professional photography practice.',
  },
  'Videography': {
    headline: 'Tell Stories That Move',
    body: 'Dive into filmmaking, video editing, and content creation. Master scripting, shooting, and post-production to produce powerful stories for documentaries, social media, and professional productions.',
  },
  'Sports (Volleyball & Basketball)': {
    headline: 'Excel on the Court',
    body: 'Train in volleyball and basketball to develop athletic excellence, teamwork, and sportsmanship. Compete in structured leagues and tournaments while building discipline, resilience, and leadership that transcends the game.',
  },
  'Martial Arts (KungFu & Karate)': {
    headline: 'Strength Through Discipline',
    body: 'Cultivate self-defense skills, physical fitness, and mental focus through KungFu and Karate. Our martial arts programs build confidence, respect, and resilience — shaping disciplined young leaders on and off the mat.',
  },
  'Business / Financial Literacy': {
    headline: 'Build Your Future',
    body: 'Learn entrepreneurship, budgeting, business planning, and financial management. Gain practical skills to launch ventures, manage money wisely, and contribute to Rwanda\'s economic growth as a capable young entrepreneur.',
  },
  'Coaching & Refereeing': {
    headline: 'Lead the Next Generation',
    body: 'Develop leadership, officiating expertise, mentorship abilities, and sports management skills. Train to guide teams, manage fair competitions, and inspire the next wave of athletes in your community.',
  },
};

const categoryColors: Record<string, string> = {
  'Digital Skills': '#3B82F6',
  'Website Development': '#0F766E',
  'STEM': '#4338CA',
  'Arts': '#F59E0B',
  'Languages': '#EC4899',
  'Photography': '#8B5CF6',
  'Videography': '#EF4444',
  'Sports (Volleyball & Basketball)': '#22C55E',
  'Martial Arts (KungFu & Karate)': '#DC2626',
  'Business / Financial Literacy': '#14B8A6',
  'Coaching & Refereeing': '#F97316',
};

const categoryTimelines: Record<string, { duration: string; frequency: string; totalSessions: string }> = {
  'Digital Skills': { duration: '12 Weeks', frequency: '3 sessions / week', totalSessions: '36 sessions' },
  'Arts': { duration: '10 Weeks', frequency: '2 sessions / week', totalSessions: '20 sessions' },
  'Languages': { duration: '8 Weeks', frequency: '2 sessions / week', totalSessions: '16 sessions' },
  'Photography': { duration: '10 Weeks', frequency: '2 sessions / week', totalSessions: '20 sessions' },
  'Videography': { duration: '12 Weeks', frequency: '2 sessions / week', totalSessions: '24 sessions' },
  'Sports (Volleyball & Basketball)': { duration: '16 Weeks', frequency: '3 sessions / week', totalSessions: '48 sessions' },
  'Martial Arts (KungFu & Karate)': { duration: '16 Weeks', frequency: '3 sessions / week', totalSessions: '48 sessions' },
  'Business / Financial Literacy': { duration: '8 Weeks', frequency: '2 sessions / week', totalSessions: '16 sessions' },
  'Coaching & Refereeing': { duration: '10 Weeks', frequency: '2 sessions / week', totalSessions: '20 sessions' },
};

export default function Programs() {
  const settings=useProgramSettings();
  const navigate=useNavigate();
  const [searchParams,setSearchParams]=useSearchParams();
  const activeCategory=resolveProgramCategory(searchParams.get('category'));
  const search=(searchParams.get('q')??'').slice(0,150);
  const sort=searchParams.get('sort')==='oldest'?'oldest':'newest';
  const page=articlePage(searchParams.get('page'));
  const [draftSearch,setDraftSearch]=useState(search);
  useEffect(()=>{setDraftSearch(search);},[search]);
  const change=(changes:Record<string,string|null>,replace=false)=>setSearchParams(prev=>{
    const next=new URLSearchParams(prev);
    Object.entries(changes).forEach(([key,value])=>value?next.set(key,value):next.delete(key));
    return next;
  },{replace});
  const setActiveCategory=(category:string)=>change({category:category==='all'?null:category,page:null});
  const query=useArticleCatalog(activeCategory,search,sort,page);
  const total=query.data?.count??0;
  const pages=Math.max(1,Math.ceil(total/ARTICLE_PAGE_SIZE));
  const articles=query.data?.items??[];
  useEffect(()=>{
    if(query.isSuccess&&page>pages)change({page:pages===1?null:String(pages)},true);
  },[query.isSuccess,page,pages]);
  const jump=(next:number)=>{change({page:next===1?null:String(next)});document.getElementById('program-articles')?.scrollIntoView({block:'start'});};
  const configured=settings.find(activeCategory);
  const activeInfo = configured ? {headline:configured.headline,body:configured.description} : categoryDescriptions[activeCategory];
  const activeTimeline = configured ? (configured.duration && configured.frequency && configured.total_sessions ? {duration:configured.duration,frequency:configured.frequency,totalSessions:configured.total_sessions}:null) : categoryTimelines[activeCategory];

  return (
    <>
      <Helmet>
        <title>Talent Programs — Digital, Arts, Sports, Business & More | BRAF Ltd</title>
        <meta name="description" content="Explore BRAF Ltd talent programs in Rwanda: Digital Skills, Website Development, STEM, Arts, Languages, Photography, Videography, Sports, Martial Arts, Business, and Coaching for youth development." />
        <link rel="canonical" href="https://braf.vercel.app/programs" />
        <meta property="og:title" content="Talent Programs | BRAF Ltd" />
        <meta property="og:description" content="Digital Skills, Website Development, Arts, Languages, Sports, Martial Arts, Business, and Coaching programs for Rwandan youth." />
        <meta property="og:url" content="https://braf.vercel.app/programs" />
      </Helmet>
      <Navbar />
      <div className="min-h-[60vh] bg-background pt-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-3 transition-colors">
              <ArrowLeft size={14} /> Back to Home
            </Link>
            <h1 className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-2">Programs</h1>
            <p className="text-muted-foreground font-body max-w-xl mb-4">
              Explore curated content across our {CATEGORIES.length} talent development programs.
            </p>
          </motion.div>

          {/* Category Tabs */}
          <div className="flex gap-2 mb-4 overflow-x-auto lg:flex-wrap lg:overflow-visible min-w-0 snap-x snap-mandatory">
            <button onClick={() => setActiveCategory('all')}
              className={`shrink-0 snap-start whitespace-nowrap px-4 py-2 rounded-full text-sm font-heading font-semibold transition-colors ${activeCategory === 'all' ? 'bg-accent text-accent-foreground' : 'bg-card border border-border text-muted-foreground hover:text-foreground'}`}>
              All Programs
            </button>
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => setActiveCategory(c)}
                className={`shrink-0 snap-start whitespace-nowrap px-4 py-2 rounded-full text-sm font-heading font-semibold transition-colors ${activeCategory === c ? 'bg-accent text-accent-foreground' : 'bg-card border border-border text-muted-foreground hover:text-foreground'}`}>
                {settings.name(c)}
              </button>
            ))}
          </div>

          {/* Program Description */}
          {activeInfo && (
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={activeCategory==='Digital Skills'?'rounded-lg border border-border bg-card p-4 mb-4':'braf-card p-4 md:p-5 mb-4'}
            >
              <h2 className="text-xl md:text-2xl font-heading font-bold text-foreground mb-3">
                {activeCategory==='Digital Skills'?settings.name(activeCategory):activeInfo.headline}
              </h2>
              <p className="text-sm text-muted-foreground font-body leading-relaxed max-w-3xl">
                {activeInfo.body}
              </p>

              {!activeTimeline && <p className="mt-3 text-sm text-muted-foreground">Training schedule to be announced.</p>}
              {/* Program Timeline */}
              {activeTimeline && (
                <div className="mt-5 flex flex-wrap gap-3">
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-heading font-semibold"
                    style={{ backgroundColor: `${categoryColors[activeCategory]}15`, color: categoryColors[activeCategory] }}
                  >
                    <Calendar size={13} /> {activeTimeline.duration}
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-heading font-semibold"
                    style={{ backgroundColor: `${categoryColors[activeCategory]}15`, color: categoryColors[activeCategory] }}
                  >
                    <Clock size={13} /> {activeTimeline.frequency}
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-heading font-semibold"
                    style={{ backgroundColor: `${categoryColors[activeCategory]}15`, color: categoryColors[activeCategory] }}
                  >
                    {activeTimeline.totalSessions}
                  </span>
                </div>
              )}

              {activeCategory==='Digital Skills'?<EnrollNow/>:(<button
                onClick={() => {
                  localStorage.setItem('braf_selected_program', activeCategory);
                  navigate('/#assessment');
                }}
                className="mt-5 btn-accent inline-flex items-center gap-2"
              >
                <ClipboardCheck size={16} />
                Start Assessment for this Program
              </button>)}

            </motion.div>
          )}

          {activeCategory==='Digital Skills'&&<TrainingCurriculum/>}
          {activeCategory !== 'all' && <ProgramProjects category={activeCategory} name={settings.name(activeCategory)}/>}
          <section id="program-articles" aria-label="Program articles" className="space-y-3 scroll-mt-20">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-xl font-semibold text-foreground">{activeCategory==='all'?'Articles':settings.name(activeCategory)+' Articles'}</h2>
              {query.isSuccess&&<span className="text-sm text-muted-foreground" aria-live="polite">{total} {total===1?'article':'articles'}</span>}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <form role="search" className="flex items-center gap-2 flex-1 min-w-0" onSubmit={e=>{e.preventDefault();change({q:draftSearch.trim()||null,page:null});}}>
                <div className="relative flex-1 min-w-0">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" aria-hidden="true"/>
                  <input type="search" aria-label="Search article titles" placeholder="Search articles..." maxLength={150} value={draftSearch} onChange={e=>setDraftSearch(e.target.value)} className="min-h-11 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm"/>
                </div>
                <button type="submit" className="rounded-lg border border-border bg-card px-3 min-h-11 text-sm font-semibold">Search</button>
                {search&&<button type="button" title="Clear search" aria-label="Clear search" onClick={()=>{setDraftSearch('');change({q:null,page:null});}} className="min-h-11 min-w-11 inline-flex justify-center items-center rounded-lg border border-border bg-card"><X size={16}/></button>}
              </form>
              <select aria-label="Sort articles" value={sort} onChange={e=>change({sort:e.target.value==='oldest'?'oldest':null,page:null})} className="min-h-11 rounded-lg border border-border bg-card px-3 text-sm"><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select>
            </div>
            {query.isLoading?<p role="status" className="py-6 text-sm text-muted-foreground">Loading articles…</p>:query.isError?<div role="alert" className="rounded-lg border border-border p-4 text-sm">Unable to load articles. <button type="button" onClick={()=>query.refetch()} className="font-semibold underline">Try again</button></div>:!articles.length?<p className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">{search?'No matching articles. Try another title.':'No articles published yet.'}</p>:<>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 auto-rows-fr">
                {articles.map(item=><ProgramContentCard key={item.id} item={item} categoryName={settings.name(resolveProgramCategory(item.program_category)==='all'?item.program_category:resolveProgramCategory(item.program_category))}/>)}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-sm">
                <span className="text-muted-foreground">Showing {(page-1)*ARTICLE_PAGE_SIZE+1}–{Math.min(page*ARTICLE_PAGE_SIZE,total)} of {total}</span>
                {pages>1&&<nav aria-label="Article pagination" className="flex items-center gap-2">
                  <button type="button" aria-label="Previous page" disabled={page<=1} onClick={()=>jump(page-1)} className="inline-flex items-center gap-1 rounded-lg border border-border bg-card min-h-10 px-3 disabled:opacity-40"><ChevronLeft size={16}/>Previous</button>
                  <span aria-live="polite" className="tabular-nums">Page {page} of {pages}</span>
                  <button type="button" aria-label="Next page" disabled={page>=pages} onClick={()=>jump(page+1)} className="inline-flex items-center gap-1 rounded-lg border border-border bg-card min-h-10 px-3 disabled:opacity-40">Next<ChevronRight size={16}/></button>
                </nav>}
              </div>
            </>}
          </section>
        </div>
      </div>

      <Footer />
    </>
  );
}

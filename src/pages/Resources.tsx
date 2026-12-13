import {useEffect} from 'react';
import {Link,useParams,Navigate} from 'react-router-dom';
import {BookOpen,Clock,Layers,FileSpreadsheet,FileText,Globe,Download,CheckCircle2,GraduationCap} from 'lucide-react';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import PublicSeo from '@/components/landing/PublicSeo';
import SharePage from '@/components/landing/SharePage';
import ResourcePractice,{Formula} from '@/components/learning/ResourcePractice';
import {guides} from '@/lib/freeResources';
import {resourceMeta} from '@/lib/resourcePractice';
import {resourceTheme} from '@/lib/resourceTheme';
import {programLink} from '@/lib/programLinks';

const icons={'excel-budget':FileSpreadsheet,'word-professional-letter':FileText,'safe-internet-research':Globe};
export default function Resources(){
 const {slug}=useParams(),guide=guides.find(g=>g.slug===slug),index=guides.findIndex(g=>g.slug===slug);
 useEffect(()=>{window.scrollTo(0,0);},[slug]);
 if(slug&&!guide)return <Navigate to="/resources" replace/>;
 const seo=guide?{title:guide.title+' | BRAF Ltd',description:guide.description,path:'/resources/'+guide.slug}:{title:'Free Digital Skills Learning Resources | BRAF Ltd',description:'Free practical guides for Excel, Microsoft Word and safe internet research from BRAF Ltd in Rwanda.',path:'/resources'};
 const meta=guide?resourceMeta[guide.slug]:null;
 const theme=guide?resourceTheme[guide.slug]:null;
 const GuideIcon=guide?icons[guide.slug]:GraduationCap;
 return <div className="min-h-screen flex flex-col bg-background"><PublicSeo {...seo}/><Navbar/><main className="public-inner-page flex-1 w-full min-w-0 pb-8"><div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-3 sm:space-y-4">
  <nav aria-label="Resource breadcrumb" className="flex flex-wrap gap-x-2 gap-y-1 items-center text-xs text-muted-foreground"><Link to={programLink('Digital Skills')} className="text-primary hover:underline">Digital Skills</Link><span aria-hidden="true">/</span>{guide?<Link to="/resources" className="text-primary hover:underline">Free learning resources</Link>:<span>Free learning resources</span>}{meta&&<><span aria-hidden="true">/</span><span>{meta.tool}</span></>}</nav>
  <header className={'min-w-0 rounded-lg border p-3 sm:p-4 space-y-2 '+(theme?'bg-gradient-to-br '+theme.gradient+' '+theme.border:'bg-card border-border')}>
   <div className="flex items-start gap-3"><span className={'inline-flex shrink-0 items-center justify-center w-10 h-10 rounded-lg '+(theme?theme.solid:'bg-primary text-primary-foreground')}><GuideIcon size={22} strokeWidth={1.8} aria-hidden="true"/></span><div className="min-w-0 space-y-1"><h1 className="font-heading text-xl sm:text-2xl font-bold leading-tight text-foreground break-words">{guide?.title??'Free learning resources'}</h1><p className="text-sm leading-relaxed text-muted-foreground">{seo.description}</p></div></div>
   {meta&&theme&&<div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium"><span className={'inline-flex items-center gap-1.5 '+theme.accent}><Clock size={14} aria-hidden="true"/>About {meta.minutes} minutes</span><span className="inline-flex items-center gap-1.5 text-muted-foreground"><Layers size={14} aria-hidden="true"/>Beginner</span><span className="inline-flex items-center gap-1.5 text-muted-foreground"><BookOpen size={14} aria-hidden="true"/>{meta.tool}</span></div>}
  </header>
  {guide&&meta&&theme?<>
   <section aria-labelledby="resource-objectives" className="flex flex-wrap gap-x-4 gap-y-2 items-center"><h2 id="resource-objectives" className="text-sm font-semibold">What you will practice</h2><div className="flex flex-wrap gap-1.5">{meta.skills.map(skill=><span key={skill} className={'inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium '+theme.soft}><CheckCircle2 size={14} className="shrink-0" aria-hidden="true"/>{skill}</span>)}</div></section>
   <div data-testid="resource-lesson-layout" className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] items-start gap-3 sm:gap-4">
    <section data-testid="resource-guide" aria-labelledby="guide-steps" className="min-w-0 rounded-lg border border-border bg-card overflow-hidden">
     <header className={'flex items-center gap-2 px-3 py-2.5 '+theme.solid}><BookOpen size={18} aria-hidden="true"/><h2 id="guide-steps" className="font-heading font-semibold text-sm">Step-by-step instructions</h2></header>
     <ol className="divide-y divide-border">{guide.sections.map(([heading,body],i)=><li key={heading} className="flex gap-2.5 p-3"><span className={'flex shrink-0 items-center justify-center rounded-md font-semibold text-xs w-7 h-7 '+theme.soft} aria-hidden="true">{i+1}</span><div className="flex-1 min-w-0 space-y-1.5"><h3 className="font-heading text-sm font-semibold leading-snug">{heading}</h3><p className="text-sm leading-relaxed break-words">{body}</p>{guide.slug==='excel-budget'&&i===1&&<div className="grid grid-cols-1 gap-1.5"><Formula cell="B6" value="=SUM(B2:B5)"/><Formula cell="B9" value="=B8-B6"/></div>}</div></li>)}</ol>
    </section>
    <div data-testid="resource-practice" className="min-w-0 space-y-3"><ResourcePractice key={guide.slug} slug={guide.slug}/></div>
   </div>
   <section className={'flex flex-wrap items-center gap-3 rounded-lg border p-3 '+theme.soft+' '+theme.border}><span className={'inline-flex shrink-0 items-center justify-center w-10 h-10 rounded-md '+theme.solid}><Download size={20} aria-hidden="true"/></span><div className="flex-1 min-w-0"><h2 className="font-heading font-semibold text-sm">Practice file</h2><p className="text-xs mt-1">{meta.fileType} template · fictional data · free download</p>{guide.slug==='excel-budget'&&<p className="text-xs mt-1">Open in Excel, then Save As XLSX to retain formatting and formulas.</p>}</div><a href={meta.file} download={meta.filename} className={'inline-flex gap-2 items-center min-h-11 rounded-md px-3 font-semibold text-sm focus-visible:ring-2 '+theme.button}>Download {meta.fileType}</a></section>
   <section className="border-t pt-3 space-y-2"><h2 className="font-heading font-semibold text-sm">Share this resource</h2><SharePage title={guide.title} path={seo.path} compact/></section>
   <nav aria-label="Related resource navigation" className="grid sm:grid-cols-2 gap-2 border-t pt-3">{index>0&&<Link to={'/resources/'+guides[index-1].slug} className="border rounded-md bg-card p-3 text-sm hover:border-primary"><span className="block text-xs text-muted-foreground mb-1">Previous resource</span><span className="font-semibold">{guides[index-1].title}</span></Link>}{index<guides.length-1&&<Link to={'/resources/'+guides[index+1].slug} className="border rounded-md bg-card p-3 text-sm hover:border-primary"><span className="block text-xs text-muted-foreground mb-1">Next resource</span><span className="font-semibold">{guides[index+1].title}</span></Link>}<Link to="/resources" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">All learning resources</Link></nav>
  </>:<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{guides.map(g=>{const Icon=icons[g.slug],m=resourceMeta[g.slug],t=resourceTheme[g.slug];return <Link key={g.slug} to={'/resources/'+g.slug} className={'flex flex-col min-w-0 border rounded-lg bg-card overflow-hidden hover:shadow-sm focus-visible:ring-2 '+t.border+' '+t.ring}><div className={'flex items-center gap-2.5 p-3 '+t.solid}><Icon size={22} strokeWidth={1.8} aria-hidden="true"/><span className="text-sm font-semibold">{t.label}</span></div><div className="flex flex-col flex-1 gap-2 p-4"><p className="text-xs text-muted-foreground">Beginner · {m.minutes} min</p><h2 className="font-heading font-semibold leading-snug text-base">{g.title}</h2><p className="text-sm text-muted-foreground leading-relaxed">{g.description}</p><span className={'mt-auto pt-2 text-sm font-semibold '+t.accent}>Start learning</span></div></Link>;})}</div>}
  <Link className="inline-flex min-h-11 items-center rounded-md bg-accent text-accent-foreground px-4 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-primary" to={programLink('Digital Skills')}>Explore Digital Skills training</Link>
 </div></main><Footer/></div>;
}

import { useState } from 'react';
import { Trophy, Tent, ChevronLeft, ChevronRight } from 'lucide-react';
import { useArticleCatalog } from '@/hooks/useArticleCatalog';
import { ACHIEVEMENTS_CATEGORY, HOLIDAY_CAMP_CATEGORY } from '@/lib/programLinks';
import { ARTICLE_PAGE_SIZE } from '@/lib/articleCatalog';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { programArticleLink } from '@/lib/programLinks';
import { formatArticleDate } from '@/lib/articleCatalog';
import { articleExcerpt, parseArticle } from '@/lib/articleFormatting';
import type { PublicProgramContent } from './ProgramContentCard';
function CommunityArticleCard({item,featured}:{item:PublicProgramContent;featured:boolean}){
 const date=formatArticleDate(item.publish_date);
 const paragraphs=parseArticle(item.description??'',item.title).filter(b=>b.kind==='paragraph');
 const first=paragraphs[0],second=paragraphs[1];
 const intro=first&&'text' in first?first.text:'';
 const summary=articleExcerpt(intro.length<100&&second&&'text' in second?second.text:intro);
 const mediaClass="absolute inset-0 block w-full h-full object-contain";
 return <article className="h-full min-w-0 rounded-lg border border-border bg-card overflow-hidden">
 <Link to={programArticleLink(item.id)} aria-label={'Read more about '+item.title} className={'group h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary '+(featured?'grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]':'flex flex-col')}>
 <div className={"relative w-full aspect-video overflow-hidden bg-muted/50 "+(featured?"md:self-center":"")}>
 {item.file_type==='video'&&!item.thumbnail_url?<video src={item.file_url} muted playsInline preload="metadata" className={mediaClass}/>:<img src={item.thumbnail_url||item.file_url} alt="" loading="lazy" decoding="async" className={mediaClass}/>}
 </div>
 <div className="min-w-0 flex flex-1 flex-col items-start gap-2 p-4">{date&&<time dateTime={item.publish_date!} className="text-xs text-muted-foreground italic">{date}</time>}
 <h4 className="font-heading font-semibold text-base leading-snug break-words group-hover:text-primary">{item.title}</h4>
 {summary&&<p className="text-sm leading-relaxed text-muted-foreground line-clamp-3">{summary}</p>}
 <span className="mt-auto pt-2 inline-flex items-center gap-2 font-semibold text-sm text-primary group-hover:underline">Read full article <ArrowRight size={16} aria-hidden="true"/></span></div>
 </Link></article>;
}
import { motion, useReducedMotion } from 'framer-motion';
import { GraduationCap, BookOpen, Handshake } from 'lucide-react';
import photoPresentation from '@/assets/photo-presentation.jpg';
import photoClassroom from '@/assets/photo-classroom.jpg';
import photoStudents from '@/assets/photo-students.jpg';

const community=[
 {title:'Young talents',role:'Learners and innovators',image:photoStudents,icon:GraduationCap,description:'Whether you are exploring a new interest or strengthening an existing ability, BRAF encourages you to learn actively, practice consistently and develop work that demonstrates what you can do. Discover the program areas that match your goals and take the next step toward personal development.',label:'Explore programs',to:'/programs'},
 {title:'Educators and mentors',role:'Learning and guidance',image:photoClassroom,icon:BookOpen,description:'Teachers, trainers and mentors have an important role in helping young people translate knowledge into practical ability. We welcome collaboration on learning resources, constructive feedback, project guidance and approaches that encourage curiosity, discipline and independent thinking.',label:'How BRAF works',to:'/#solution'},
 {title:'Partners and businesses',role:'Collaboration and opportunity',image:photoPresentation,icon:Handshake,description:'Businesses and community organizations can contribute practical perspectives on the skills needed in everyday work. We invite conversations about real-world project challenges, learning support, mentorship and potential opportunities that help young people prepare for their futures.',label:'Partner with BRAF',to:'/#partnerships'},
];
function CommunityArticles({camp=false}:{camp?:boolean}){
 const category=camp?HOLIDAY_CAMP_CATEGORY:ACHIEVEMENTS_CATEGORY, id=camp?'holiday-camp':'achievements', Icon=camp?Tent:Trophy;
 const subject=camp?'holiday camp articles':'achievements';
 const [page,setPage]=useState(1);
 const query=useArticleCatalog(category,'','newest',page);
 const items=query.data?.items??[],pages=Math.max(1,Math.ceil((query.data?.count??0)/ARTICLE_PAGE_SIZE));
 return <section id={id} aria-labelledby={id+'-heading'} className="mt-6 pt-4 border-t border-border space-y-3 scroll-mt-20">
 <header className="space-y-1"><h3 id={id+'-heading'} className="font-heading font-bold text-lg flex items-center gap-2"><Icon size={20} className="text-primary" aria-hidden="true"/>{category}</h3><p className="text-sm text-muted-foreground italic">{camp?'Learning, creativity and talent development during school holidays.':'Celebrating learner achievements and participation in competitions.'}</p></header>
 {query.isLoading?<p role="status" className="text-sm text-muted-foreground">Loading {subject}…</p>:query.isError?<p role="alert" className="text-sm">Unable to load {subject}. <button type="button" className="underline" onClick={()=>query.refetch()}>Retry</button></p>:items.length?<div className={"grid gap-4 "+(items.length===1?"grid-cols-1":items.length===2?"md:grid-cols-2":"sm:grid-cols-2 lg:grid-cols-3")}>{items.map(item=><CommunityArticleCard key={item.id} item={item} featured={items.length===1}/>)}</div>:<p className="text-sm text-muted-foreground italic">No {subject} published yet.</p>}
 {pages>1&&<nav aria-label={category+' article pages'} className="flex items-center gap-2 text-sm"><button type="button" disabled={page<=1} onClick={()=>setPage(p=>p-1)} className="inline-flex items-center gap-1 border rounded-md px-3 min-h-11 disabled:opacity-40"><ChevronLeft size={15} aria-hidden="true"/>Previous</button><span>Page {page} of {pages}</span><button type="button" disabled={page>=pages} onClick={()=>setPage(p=>p+1)} className="inline-flex items-center gap-1 border rounded-md px-3 min-h-11 disabled:opacity-40">Next<ChevronRight size={15} aria-hidden="true"/></button></nav>}
 </section>;
}
export default function CommunitySection(){
 const reduced=useReducedMotion();
 return <section id="community" aria-labelledby="community-heading" className="public-section bg-background scroll-mt-16">
  <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6">
   <header className="text-center max-w-2xl mx-auto mb-3 sm:mb-4">
    <h2 id="community-heading" className="font-heading font-bold text-xl sm:text-2xl text-center text-foreground">Our Community</h2>
    <p className="text-sm sm:text-base text-muted-foreground mt-1 leading-relaxed">Connecting young talents, educators and partners through learning, creativity and opportunity.</p>
   </header>
   <div className="grid md:grid-cols-3 gap-5 md:gap-6">
    {community.map((item,i)=><motion.article key={item.title}
      initial={reduced?false:{opacity:0,y:12}}
      whileInView={{opacity:1,y:0}}
      viewport={{once:true,amount:0.15}}
      transition={{duration:reduced?0:0.3,delay:reduced?0:i*0.08}}
      className="group flex flex-col min-w-0">
     <div className="aspect-[16/9] max-h-44 overflow-hidden rounded-[8px]"><img src={item.image} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.025]"/></div>
     <div className="pt-3 flex flex-col flex-1 gap-2">
      <div className="flex items-center gap-3"><span className="shrink-0 w-9 h-9 rounded-full bg-accent/15 text-foreground grid place-items-center"><item.icon size={20} aria-hidden="true"/></span><div className="min-w-0"><h3 className="font-heading font-semibold text-base text-foreground">{item.title}</h3><p className="text-xs text-muted-foreground">{item.role}</p></div></div>
      <p className="text-sm text-muted-foreground leading-relaxed flex-1 text-left hyphens-none">{item.description}</p>
     </div>
    </motion.article>)}
   </div>
   <CommunityArticles/>
   <CommunityArticles camp/>
  </div>
 </section>;
}

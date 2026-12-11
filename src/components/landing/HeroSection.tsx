import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight,ChevronLeft,ChevronRight,Pause,Play} from 'lucide-react';
import heroBg from '@/assets/hero-bg.jpg';
import classroom from '@/assets/photo-classroom.jpg';
import presentation from '@/assets/photo-presentation.jpg';
import students from '@/assets/photo-students.jpg';
import {useSiteSettings,defaultSiteSettings} from '@/hooks/useSiteSettings';

const interval=7000;
const motionQuery='(prefers-reduced-motion: reduce)';
export function nextSlide(index:number,delta:number,count:number){return (index+delta+count)%count;}
export default function HeroSection(){
 const {data=defaultSiteSettings}=useSiteSettings();
 const slides=[
  {image:heroBg,kicker:'Youth talent development · Rwanda',title:data.hero_title,description:data.hero_description,action:'Explore programs',to:'/programs',position:'center'},
  {image:classroom,kicker:'Practical learning',title:'Build skills for work and business',description:'Develop computer, office and digital business skills through structured lessons and practical assignments.',action:'Explore Digital Skills',to:'/programs?category=Digital+Skills',position:'center'},
  {image:presentation,kicker:'Creativity and innovation',title:'Turn ideas into practical projects',description:'Explore website development, STEM, arts and other areas of talent development. Discover published projects and learning opportunities.',action:'Discover programs',to:'/programs',position:'center'},
  {image:students,kicker:'Discover your potential',title:'Find your next step',description:'Reflect on your strengths and areas for development with the free preliminary talent assessment. No account is required.',action:'Try free assessment',to:'/#assessment',position:'center'}
 ];
 const [active,setActive]=useState(0);
 const [playing,setPlaying]=useState(()=>typeof window!=='undefined'&&!window.matchMedia(motionQuery).matches);
 const [hovered,setHovered]=useState(false),[focused,setFocused]=useState(false);
 const [visible,setVisible]=useState(()=>typeof document!=='undefined'&&!document.hidden);
 useEffect(()=>{
  const media=window.matchMedia(motionQuery);
  const change=(event:MediaQueryListEvent)=>{if(event.matches)setPlaying(false);};
  const visibility=()=>setVisible(!document.hidden);
  media.addEventListener('change',change);
  document.addEventListener('visibilitychange',visibility);
  return()=>{media.removeEventListener('change',change);document.removeEventListener('visibilitychange',visibility);};
 },[]);
 useEffect(()=>{
  if(!playing||hovered||focused||!visible)return;
  const timer=window.setTimeout(()=>setActive(i=>nextSlide(i,1,slides.length)),interval);
  return()=>window.clearTimeout(timer);
 },[active,playing,hovered,focused,visible,slides.length]);
 useEffect(()=>{
  if(!playing)return;
  const image=new Image();
  image.src=slides[nextSlide(active,1,slides.length)].image;
 },[active,playing]);
 function select(index:number){setPlaying(false);setActive(index);}
 const slide=slides[active];
 return <section id="home" aria-label="BRAF highlights" aria-roledescription="carousel" className="relative overflow-hidden bg-slate-900 text-white scroll-mt-16" onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))setFocused(false);}}>
  <div className="absolute inset-0" aria-hidden="true">
   <img key={slide.image} src={slide.image} alt="" fetchPriority={active===0?'high':'auto'} style={{objectPosition:slide.position}} className="w-full h-full object-cover"/>
   <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-slate-900/45"/>
   <div className="absolute inset-0 bg-slate-950/20 sm:hidden"/>
  </div>
  <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 lg:pt-32 pb-5">
   <div className="grid items-center min-h-[330px] sm:min-h-[360px] lg:min-h-[390px]">
    <div key={active} role="group" aria-roledescription="slide" aria-label={(active+1)+' of '+slides.length} aria-live={playing?'off':'polite'} className="max-w-3xl space-y-4 motion-safe:animate-[hero-reveal_450ms_ease-out]">
     <p className="text-sm font-semibold text-amber-300">{slide.kicker}</p>
     <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight break-words">{slide.title}</h1>
     <p className="text-base sm:text-lg leading-relaxed text-slate-100 max-w-2xl break-words">{slide.description}</p>
     <div className="flex flex-wrap gap-2 pt-2">
      <Link to={slide.to} className="inline-flex items-center gap-2 bg-accent text-accent-foreground font-semibold rounded-md px-4 min-h-11 hover:opacity-90">{slide.action}<ArrowRight size={17}/></Link>
      {active===0&&<Link to="/#assessment" className="inline-flex items-center rounded-md border border-white/50 px-4 min-h-11 font-semibold hover:bg-white/10">Try free assessment</Link>}
     </div>
    </div>
   </div>
   <div className="flex items-center justify-between gap-2 pt-4 mt-3 border-t border-white/20">
    <div className="flex items-center gap-1" aria-label="Choose highlight">{slides.map((s,i)=><button type="button" key={s.kicker} aria-label={'Show slide '+(i+1)+': '+s.kicker} aria-current={active===i?'true':undefined} onClick={()=>select(i)} className="min-w-9 min-h-10 flex items-center justify-center rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"><span aria-hidden="true" className={'h-1.5 rounded-full '+(active===i?'w-7 bg-accent':'w-2 bg-white/65')}/></button>)}</div>
    <div className="flex items-center gap-1">
     <span className="text-xs text-slate-200 tabular-nums mr-1">{active+1} / {slides.length}</span>
     <button type="button" aria-label={playing?'Pause slideshow':'Play slideshow'} onClick={()=>setPlaying(v=>!v)} className="w-10 h-10 rounded-md border border-white/35 hover:bg-white/10 flex items-center justify-center">{playing?<Pause size={17}/>:<Play size={17}/>}</button>
     <button type="button" aria-label="Previous slide" onClick={()=>select(nextSlide(active,-1,slides.length))} className="w-10 h-10 rounded-md border border-white/35 hover:bg-white/10 flex items-center justify-center"><ChevronLeft size={20}/></button>
     <button type="button" aria-label="Next slide" onClick={()=>select(nextSlide(active,1,slides.length))} className="w-10 h-10 rounded-md border border-white/35 hover:bg-white/10 flex items-center justify-center"><ChevronRight size={20}/></button>
    </div>
   </div>
  </div>
 </section>;
}

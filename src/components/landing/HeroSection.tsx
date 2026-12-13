import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight,Pause,Play} from 'lucide-react';
import heroBg from '@/assets/hero-bg.jpg';
import classroom from '@/assets/photo-classroom.jpg';
import presentation from '@/assets/photo-presentation.jpg';
import students from '@/assets/photo-students.jpg';
import {useSiteSettings,defaultSiteSettings} from '@/hooks/useSiteSettings';

const interval=5000;
const motionQuery='(prefers-reduced-motion: reduce)';
export function nextSlide(index:number,delta:number,count:number){return (index+delta+count)%count;}
export default function HeroSection(){
 const {data=defaultSiteSettings}=useSiteSettings();
 const slides=[
  {image:heroBg,kicker:'Youth talent development · Rwanda',title:data.hero_title,description:data.hero_description,action:'Explore programs',to:'/programs',position:'center'},
  {image:classroom,kicker:'Practical learning',title:'Build skills for work and business',description:'Build confidence with computers, office tools and digital business skills through structured lessons and practical assignments.',action:'Explore Digital Skills',to:'/programs?category=Digital+Skills',position:'center'},
  {image:presentation,kicker:'Creativity and innovation',title:'Turn ideas into practical projects',description:'Explore technology, science and creative arts. Discover how practical projects can turn curiosity into useful skills.',action:'Discover programs',to:'/programs',position:'center'},
  {image:students,kicker:'Discover your potential',title:'Find your next step',description:'Discover your strengths and identify your next learning goals with the free BRAF preliminary talent assessment. No account is required.',action:'Try free assessment',to:'/#assessment',position:'center'}
 ];
 const [{active,previous},setSlideFrame]=useState<{active:number;previous:number|null}>({active:0,previous:null});
 const [loaded,setLoaded]=useState<number[]>([]);
 const [playing,setPlaying]=useState(()=>typeof window!=='undefined'&&!window.matchMedia(motionQuery).matches);
 const [contentFocused,setContentFocused]=useState(false);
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
  if(!playing||contentFocused||!visible)return;
  const timer=window.setTimeout(()=>setSlideFrame(frame=>({active:nextSlide(frame.active,1,slides.length),previous:frame.active})),interval);
  return()=>window.clearTimeout(timer);
 },[active,playing,contentFocused,visible,slides.length]);
 const nextImage=slides[nextSlide(active,1,slides.length)].image;
 useEffect(()=>{
  if(!playing||!visible||contentFocused)return;
  const connection=(navigator as Navigator&{connection?:{saveData?:boolean;effectiveType?:string}}).connection;
  if(connection?.saveData||/^(slow-2g|2g)$/.test(connection?.effectiveType??''))return;
  const image=new Image();
  image.src=nextImage;
 },[nextImage,playing,visible,contentFocused]);
 return <section id="home" aria-label="BRAF highlights" aria-roledescription="carousel" className="braf-hero relative overflow-hidden bg-slate-900 text-white scroll-mt-16">
  <div className="absolute inset-0" aria-hidden="true">
   {(previous===null?[active]:[previous,active]).map(index=>{
    const isActive=index===active,ready=loaded.includes(index);
    return <img key={slides[index].image} src={slides[index].image} alt="" data-hero-image={isActive?'active':'previous'} fetchPriority={previous===null?'high':'auto'} onLoad={()=>setLoaded(items=>items.includes(index)?items:[...items,index])} style={{objectPosition:slides[index].position,zIndex:isActive?1:0}} className={'absolute inset-0 w-full h-full object-cover '+(isActive&&previous!==null?(ready?'hero-photo-enter':'opacity-0'):'')}/>;
   })}
   <div className="absolute inset-0 z-[2] bg-gradient-to-r from-slate-950/95 via-slate-900/80 to-slate-900/30"/>
   <div className="absolute inset-0 z-[2] bg-slate-950/20 sm:hidden"/>
  </div>
  <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-9 sm:pb-10">
   <div className="grid items-center min-h-[320px] sm:min-h-[350px] lg:min-h-[380px]" data-stable-hero>
    {slides.map((item,index)=>{
     const current=index===active;
     const headingClass="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.12] break-words";
     const actionClass="inline-flex items-center gap-2 bg-accent text-accent-foreground font-semibold rounded-lg px-5 min-h-11";
     const secondaryClass="inline-flex items-center rounded-[10px] border border-white/50 px-4 min-h-11 font-semibold";
     return <div key={index} data-slide-layout={current?'active':'reserve'} aria-hidden={current?undefined:true} style={{gridArea:'1 / 1',visibility:current?'visible':'hidden'}} className="min-w-0 max-w-3xl">
      <div role={current?'group':undefined} aria-roledescription={current?'slide':undefined} aria-label={current?(index+1)+' of '+slides.length:undefined} aria-live={current?(playing?'off':'polite'):undefined} onFocusCapture={current?()=>setContentFocused(true):undefined} onBlurCapture={current?e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))setContentFocused(false);}:undefined} className={'space-y-3 '+(current?'motion-safe:animate-[hero-reveal_450ms_ease-out]':'')}>
       <p className="hero-kicker text-xs sm:text-sm font-semibold uppercase tracking-wider text-amber-300">{item.kicker}</p>
       {current?<h1 className={headingClass}>{item.title}</h1>:<div className={headingClass}>{item.title}</div>}
       <p className="text-base sm:text-lg leading-relaxed text-white max-w-2xl break-words text-left hyphens-none">{item.description}</p>
       <div className="flex flex-wrap gap-2 pt-1">
        {current?<Link to={item.to} className={actionClass+' hover:opacity-90'}>{item.action}<ArrowRight size={17}/></Link>:<span className={actionClass}>{item.action}<ArrowRight size={17}/></span>}
        {index===0&&(current?<Link to="/#assessment" className={secondaryClass+' hover:bg-white/10'}>Try free assessment</Link>:<span className={secondaryClass}>Try free assessment</span>)}
       </div>
      </div>
     </div>;
    })}
   </div>
   <div aria-hidden="true" className="absolute bottom-4 left-4 sm:left-6 lg:left-8 flex items-center gap-1.5">{slides.map((slide,i)=><span key={slide.image} className={'h-1 rounded-full '+(i===active?'w-7 bg-accent':'w-3 bg-white/40')}/>)}</div>
   <button type="button" aria-label={playing?'Pause slideshow':'Play slideshow'} title={playing?'Pause slideshow':'Play slideshow'} onClick={()=>setPlaying(v=>!v)} className="absolute bottom-1 right-4 sm:right-6 lg:right-8 text-white hover:text-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white inline-flex items-center gap-1.5 text-xs min-h-9 px-2 rounded-md bg-black/30">{playing?<Pause size={12}/>:<Play size={12}/>}<span>{playing?'Pause':'Play'}</span></button>
  </div>
 </section>;
}

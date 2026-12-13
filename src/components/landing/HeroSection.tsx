import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight,ChevronLeft,ChevronRight,Pause,Play} from 'lucide-react';
import heroBg from '@/assets/hero-bg.jpg';
import classroom from '@/assets/photo-classroom.jpg';
import presentation from '@/assets/photo-presentation.jpg';
import students from '@/assets/photo-students.jpg';
import {useSiteSettings,defaultSiteSettings} from '@/hooks/useSiteSettings';
import './hero-editorial.css';

const interval=7000;
const motionQuery='(prefers-reduced-motion: reduce)';
export function nextSlide(index:number,delta:number,count:number){return (index+delta+count)%count;}
export default function HeroSection(){
 const {data=defaultSiteSettings}=useSiteSettings();
 const slides=[
  {image:heroBg,kicker:'Youth talent development · Rwanda',title:data.hero_title,description:data.hero_description,action:'Explore Academic Programs',to:'/programs',label:'Discover'},
  {image:classroom,kicker:'Practical learning',title:'Build skills for work and business',description:'Build confidence with computers, office tools and digital business skills through structured lessons and practical assignments.',action:'Explore Digital Skills',to:'/programs/digital-skills',label:'Learn'},
  {image:presentation,kicker:'Creativity and innovation',title:'Turn ideas into practical projects',description:'Explore technology, science and creative arts. Transform curiosity into useful skills through practical projects.',action:'Explore Projects',to:'/#projects',label:'Innovate'},
  {image:students,kicker:'Discover your potential',title:'Find your next step',description:'Discover your strengths and identify your next learning goals with the free BRAF preliminary talent assessment. No account is required.',action:'Try Free Assessment',to:'/#assessment',label:'Assess'}
 ];
 const [{active,previous},setSlideFrame]=useState<{active:number;previous:number|null}>({active:0,previous:null});
 const [loaded,setLoaded]=useState<number[]>([]);
 const [playing,setPlaying]=useState(()=>typeof window!=='undefined'&&!window.matchMedia(motionQuery).matches);
 const [contentFocused,setContentFocused]=useState(false);
 const [visible,setVisible]=useState(()=>typeof document!=='undefined'&&!document.hidden);
 const clock=useRef({index:0,remaining:interval});
 const running=playing&&visible&&!contentFocused;
 useEffect(()=>{
  const media=window.matchMedia(motionQuery);
  const change=(event:MediaQueryListEvent)=>{if(event.matches)setPlaying(false);};
  const visibility=()=>setVisible(!document.hidden);
  media.addEventListener('change',change);
  document.addEventListener('visibilitychange',visibility);
  return()=>{media.removeEventListener('change',change);document.removeEventListener('visibilitychange',visibility);};
 },[]);
 useEffect(()=>{
  if(clock.current.index!==active)clock.current={index:active,remaining:interval};
  if(!running)return;
  const started=Date.now(),remaining=clock.current.remaining;
  let finished=false;
  const timer=window.setTimeout(()=>{
   finished=true;
   setSlideFrame(frame=>({active:nextSlide(frame.active,1,slides.length),previous:frame.active}));
  },remaining);
  return()=>{window.clearTimeout(timer);if(!finished)clock.current.remaining=Math.max(0,remaining-(Date.now()-started));};
 },[active,running,slides.length]);
 const nextImage=slides[nextSlide(active,1,slides.length)].image;
 useEffect(()=>{
  if(!running)return;
  const connection=(navigator as Navigator&{connection?:{saveData?:boolean;effectiveType?:string}}).connection;
  if(connection?.saveData||/^(slow-2g|2g)$/.test(connection?.effectiveType??''))return;
  const image=new Image();
  image.src=nextImage;
 },[nextImage,running]);
 function go(index:number){setSlideFrame(frame=>{const next=nextSlide(index,0,slides.length);return next===frame.active?frame:{active:next,previous:frame.active};});}
 const headingClass='font-heading editorial-heading font-bold break-words';
 return <section id="home" aria-label="BRAF highlights" aria-roledescription="carousel" className="braf-hero editorial-hero scroll-mt-16">
  <div className="editorial-hero-shell">
   <div className="editorial-hero-stage" data-testid="hero-editorial-stage">
    <div className="editorial-copy" data-testid="hero-editorial-copy" data-stable-hero>
     {slides.map((item,index)=>{
      const current=index===active;
      return <div key={index} data-slide-layout={current?'active':'reserve'} aria-hidden={current?undefined:true} style={{gridArea:'1 / 1',visibility:current?'visible':'hidden'}} className="min-w-0">
       <div role={current?'group':undefined} aria-roledescription={current?'slide':undefined} aria-label={current?(index+1)+' of '+slides.length:undefined} aria-live={current?(running?'off':'polite'):undefined} onFocusCapture={current?()=>setContentFocused(true):undefined} onBlurCapture={current?event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setContentFocused(false);}:undefined} className={'editorial-copy-inner '+(current?'editorial-current':'')}>
        <p className="hero-kicker editorial-kicker">{item.kicker}</p>
        {current?<h1 className={headingClass}>{item.title}</h1>:<div className={headingClass}>{item.title}</div>}
        <p className="editorial-description">{item.description}</p>
        <div className="editorial-action-row">{current?<Link to={item.to} className="editorial-action">{item.action}<ArrowRight size={18} aria-hidden="true"/></Link>:<span className="editorial-action">{item.action}<ArrowRight size={18} aria-hidden="true"/></span>}</div>
       </div>
      </div>;
     })}
    </div>
    <div className="editorial-photo" data-testid="hero-editorial-photo" aria-hidden="true" data-running={running}>
     {(previous===null?[active]:[previous,active]).map(index=>{
      const isActive=index===active,ready=loaded.includes(index);
      return <img key={slides[index].image} src={slides[index].image} alt="" data-hero-image={isActive?'active':'previous'} fetchPriority={previous===null?'high':'auto'} onLoad={()=>setLoaded(items=>items.includes(index)?items:[...items,index])} style={{zIndex:isActive?1:0}} className={'editorial-image '+(isActive&&previous!==null?(ready?'hero-photo-enter':'opacity-0'):isActive&&ready?'editorial-first-photo':'')}/>;
     })}
     <span className="editorial-number">0{active+1} / 0{slides.length}</span>
    </div>
   </div>
   <div className="editorial-controls" aria-label="Slideshow controls">
    <div className="editorial-tabs" role="group" aria-label="Select a slide">
     {slides.map((item,index)=><button type="button" key={item.label} aria-pressed={active===index} className="editorial-tab" onClick={()=>go(index)}><span aria-hidden="true" className="editorial-track">{active===index&&<span key={active} className="editorial-progress" style={{animationPlayState:running?'running':'paused'}}/>}</span><span>{item.label}</span></button>)}
    </div>
    <div className="editorial-buttons">
     <button type="button" className="editorial-control" aria-label="Previous slide" title="Previous slide" onClick={()=>go(active-1)}><ChevronLeft size={20} aria-hidden="true"/></button>
     <button type="button" className="editorial-control" aria-label={playing?'Pause slideshow':'Play slideshow'} title={playing?'Pause slideshow':'Play slideshow'} onClick={()=>setPlaying(v=>!v)}>{playing?<Pause size={17} aria-hidden="true"/>:<Play size={17} aria-hidden="true"/>}</button>
     <button type="button" className="editorial-control" aria-label="Next slide" title="Next slide" onClick={()=>go(active+1)}><ChevronRight size={20} aria-hidden="true"/></button>
    </div>
   </div>
  </div>
 </section>;
}

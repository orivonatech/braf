import {useEffect,useState} from 'react';
import {useLocation} from 'react-router-dom';
import {ArrowUp} from 'lucide-react';

export function usesPublicScrollControls(path:string){
 return path==='/'||path==='/talents'||path==='/resources'||/^\/resources\/[^/]+\/?$/.test(path)||path==='/programs'||/^\/programs\/(?:[^/]+|(?:articles|modules)\/[^/]+)\/?$/.test(path)||path==='/enroll/digital-skills'||path==='/privacy'||path==='/terms';
}
export default function PublicScrollControls(){
 const {pathname}=useLocation();
 const enabled=usesPublicScrollControls(pathname);
 const [visible,setVisible]=useState(false);
 useEffect(()=>{
  if(!enabled){setVisible(false);return;}
  document.documentElement.classList.add('braf-public-scroll');
  const update=()=>setVisible(window.scrollY>320);
  update();
  window.addEventListener('scroll',update,{passive:true});
  return()=>{window.removeEventListener('scroll',update);document.documentElement.classList.remove('braf-public-scroll');};
 },[enabled,pathname]);
 if(!enabled||!visible)return null;
 function goTop(){
  const target=document.querySelector<HTMLElement>('nav a[href="/"]')??document.querySelector<HTMLElement>('main h1');
  if(target){
   if(!target.matches('a,button,[tabindex]'))target.tabIndex=-1;
   target.focus({preventScroll:true});
  }
  window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 }
 return <button type="button" className="braf-back-to-top" aria-label="Back to top" title="Back to top" onClick={goTop}><ArrowUp size={21} aria-hidden="true"/></button>;
}

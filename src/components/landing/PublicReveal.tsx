import {useEffect,useRef,useState,type ReactNode} from 'react';

// Content stays readable without animation, including unsupported browsers.
export default function PublicReveal({children}:{children:ReactNode}){
 const ref=useRef<HTMLDivElement>(null);
 const [entered,setEntered]=useState(false);
 useEffect(()=>{
  if(!ref.current||typeof IntersectionObserver==='undefined'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){setEntered(true);observer.disconnect();}
  },{threshold:0.05});
  observer.observe(ref.current);
  return ()=>observer.disconnect();
 },[]);
 return <div ref={ref} className={entered?'public-section-reveal':undefined}>{children}</div>;
}

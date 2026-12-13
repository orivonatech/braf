import {Link2,Share2,MessageCircle,ChevronDown} from 'lucide-react';
import {toast} from 'sonner';
import {siteOrigin} from '@/lib/publicSeo';
export default function SharePage({title,path,compact=false}:{title:string;path:string;compact?:boolean}){
 const url=siteOrigin+path;
 async function copy(){try{await navigator.clipboard.writeText(url);toast.success('Link copied.');}catch{toast.error('Copy the link from your browser address bar.');}}
 async function share(){try{await navigator.share({title,url});}catch{/* Dismissed or unavailable. Copy remains available. */}}
 const style='inline-flex items-center gap-2 min-h-11 px-2 font-medium hover:underline rounded-sm focus-visible:ring-2 focus-visible:ring-primary text-sm';
 return <nav aria-label="Share this page" className="min-w-0"><details className="group">
  <summary className={'inline-flex cursor-pointer list-none [&::-webkit-details-marker]:hidden items-center gap-1.5 text-primary font-semibold min-h-11 rounded-sm focus-visible:ring-2 focus-visible:ring-primary '+(compact?'text-xs':'text-sm')}><Share2 size={16} aria-hidden="true"/>Share<ChevronDown size={14} className="group-open:rotate-180" aria-hidden="true"/></summary>
  <div className="flex flex-wrap items-center gap-x-2 border-t border-border"><a className={style} href={'https://wa.me/?text='+encodeURIComponent(title+' '+url+'?utm_source=whatsapp')} target="_blank" rel="noopener noreferrer"><MessageCircle size={16}/>WhatsApp</a><button className={style} type="button" onClick={copy}><Link2 size={16}/>Copy link</button>{typeof navigator.share==='function'&&<button className={style} type="button" onClick={share}><Share2 size={16}/>Share via device</button>}</div>
 </details></nav>;
}

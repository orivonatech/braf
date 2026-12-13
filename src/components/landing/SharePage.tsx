import {Link2,Share2,MessageCircle} from 'lucide-react';
import {toast} from 'sonner';
import {siteOrigin} from '@/lib/publicSeo';
export default function SharePage({title,path,compact=false}:{title:string;path:string;compact?:boolean}){
 const url=siteOrigin+path;
 async function copy(){try{await navigator.clipboard.writeText(url);toast.success('Link copied.');}catch{toast.error('Copy the link from your browser address bar.');}}
 async function share(){try{await navigator.share({title,url});}catch{/* Dismissed or unavailable. Copy remains available. */}}
 const style='inline-flex items-center gap-1.5 border rounded-md min-h-11 font-medium hover:bg-muted '+(compact?'px-2.5 text-xs':'px-3 text-sm');
 return <nav aria-label="Share this page" className="flex flex-wrap items-center gap-2"><a className={style} href={'https://wa.me/?text='+encodeURIComponent(title+' '+url+'?utm_source=whatsapp')} target="_blank" rel="noopener noreferrer"><MessageCircle size={16}/>WhatsApp</a><button className={style} type="button" onClick={copy}><Link2 size={16}/>Copy link</button>{typeof navigator.share==='function'&&<button className={style} type="button" onClick={share}><Share2 size={16}/>Share</button>}</nav>;
}

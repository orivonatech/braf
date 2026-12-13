import { useRef,useState } from 'react';
import { Bold,Italic,Heading2,Heading3,List,ListOrdered,Link2,Image,Eye,Pencil } from 'lucide-react';
import ArticleBody from '@/components/landing/ArticleBody';
import { clipboardArticleText } from '@/lib/articleClipboard';
import { safeArticleLink } from '@/lib/articleFormatting';

export default function ArticleEditor({value,onChange,title,images,community=false}:{value:string;onChange:(v:string)=>void;title:string;images:string[];community?:boolean}){
  const input=useRef<HTMLTextAreaElement>(null);
  const [preview,setPreview]=useState(false);
  const [linkOpen,setLinkOpen]=useState(false);
  const [linkUrl,setLinkUrl]=useState('');
  const selection=useRef({start:0,end:0});
  const remember=()=>{const el=input.current;if(el)selection.current={start:el.selectionStart,end:el.selectionEnd};};
  function replace(text:string,start=selection.current.start,end=selection.current.end){
    onChange(value.slice(0,start)+text+value.slice(end));
    const pos=start+text.length;
    selection.current={start:pos,end:pos};
    requestAnimationFrame(()=>{input.current?.focus();input.current?.setSelectionRange(pos,pos);});
  }
  function surround(marker:string){remember();const {start,end}=selection.current;replace(marker+(value.slice(start,end)||'Text')+marker);}
  function lines(prefix:string){remember();const {start,end}=selection.current;const a=value.lastIndexOf('\n',Math.max(-1,start-1))+1;const found=value.indexOf('\n',end);const b=found===-1?value.length:found;replace((value.slice(a,b)||'Text').split('\n').map((line,i)=>(prefix==='1. '?String(i+1)+'. ':prefix)+line.replace(/^(?:#{1,3} |[-*] |\d+\. )/,'')).join('\n'),a,b);}
  const toolbar=[{label:'Paragraph',icon:Pencil,run:()=>lines('')},{label:'Heading',icon:Heading2,run:()=>lines('## ')},{label:'Subheading',icon:Heading3,run:()=>lines('### ')},{label:'Bold',icon:Bold,run:()=>surround('**')},{label:'Italic',icon:Italic,run:()=>surround('*')},{label:'Bullets',icon:List,run:()=>lines('- ')},{label:'Numbered list',icon:ListOrdered,run:()=>lines('1. ')}];
  return <section className="space-y-2">
    <div className="flex flex-wrap items-center justify-between gap-2"><label htmlFor="article-description" className="text-sm font-semibold">Article body</label><button type="button" onClick={()=>setPreview(!preview)} className="inline-flex items-center gap-1 text-sm font-semibold text-primary min-h-9">{preview?<Pencil size={14}/>:<Eye size={14}/>} {preview?'Edit text':'Preview'}</button></div>
    {!preview?<div className="rounded-lg border border-border overflow-hidden bg-background">
      <div role="toolbar" aria-label="Article formatting" className="flex flex-wrap items-center gap-1 p-2 border-b border-border bg-card">
        {toolbar.map(t=><button key={t.label} type="button" title={t.label} aria-label={t.label} onMouseDown={e=>e.preventDefault()} onClick={t.run} className="inline-flex items-center justify-center gap-1.5 min-h-10 px-2 rounded hover:bg-muted focus-visible:ring-2 focus-visible:ring-accent text-xs"><t.icon size={17}/><span>{t.label}</span></button>)}
        <button type="button" aria-label="Insert link" title="Insert link" onMouseDown={e=>e.preventDefault()} onClick={()=>{remember();setLinkOpen(true);}} className="min-h-10 min-w-10 inline-flex items-center justify-center rounded hover:bg-muted"><Link2 size={17}/></button>
        {!!images.length&&<label className="flex items-center gap-1 text-xs"><Image size={16}/><select aria-label="Insert saved image" value="" onChange={e=>{const url=safeArticleLink(e.target.value);if(url)replace('\n\n![Article image]('+url+')\n\n');}} className="bg-background border rounded p-2 max-w-36"><option value="">Insert image</option>{images.map((url,i)=><option key={url+i} value={url}>Image {i+1}</option>)}</select></label>}
      </div>
      {linkOpen&&<div className="p-2 flex flex-wrap gap-2 border-b border-border"><input aria-label="Link URL" type="url" placeholder="https://example.com" value={linkUrl} onChange={e=>setLinkUrl(e.target.value)} className="flex-1 min-w-0 border rounded px-2 py-2 text-sm bg-background"/><button type="button" disabled={!safeArticleLink(linkUrl)||/\s|\)/.test(linkUrl)} className="btn-accent text-sm" onClick={()=>{const url=safeArticleLink(linkUrl);if(!url)return;replace('['+(value.slice(selection.current.start,selection.current.end)||'Link')+']('+url+')');setLinkOpen(false);setLinkUrl('');}}>Insert</button><button type="button" onClick={()=>setLinkOpen(false)} className="px-2 text-sm">Cancel</button></div>}
      <textarea ref={input} id="article-description" value={value} onChange={e=>onChange(e.target.value)} onSelect={remember} onPaste={e=>{const html=e.clipboardData.getData('text/html');if(!html)return;const plain=e.clipboardData.getData('text/plain');const converted=clipboardArticleText(html,plain);if(converted===plain)return;e.preventDefault();remember();replace(converted);}} rows={12} className="block w-full resize-y min-h-[240px] p-3 text-sm leading-relaxed bg-background focus:outline-none" placeholder="Write your article..."/>
    </div>:<div className="rounded-lg border border-border p-4 bg-background min-h-40">{title&&<h4 className="font-heading text-lg font-semibold mb-3">{title}</h4>}<ArticleBody text={value} title={title} images={images} editorial={community} headingLevel={community?5:2}/></div>}
    <p className="text-xs text-muted-foreground">Paste a formatted article or select a line and choose Heading, Subheading or Paragraph. Select words to apply Bold or Italic. Preview shows the article typography used on the website. Save new gallery images before inserting them within the article.</p>
  </section>;
}

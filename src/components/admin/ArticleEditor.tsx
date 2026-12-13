import {useEffect,useRef,useState} from 'react';
import {Bold,Italic,Heading2,Heading3,List,ListOrdered,Link2,Eye,Pencil,Undo2,Redo2} from 'lucide-react';
import ArticleBody from '@/components/landing/ArticleBody';
import {parseArticle,safeArticleLink} from '@/lib/articleFormatting';
import {clipboardArticleText} from '@/lib/articleClipboard';

function escapeHtml(s:string){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function inline(s:string){
 return s.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]\n]+\]\([^\s)]+\))/g).map(part=>{
 if(part.startsWith('**')&&part.endsWith('**'))return '<strong>'+escapeHtml(part.slice(2,-2))+'</strong>';
 if(part.startsWith('*')&&part.endsWith('*'))return '<em>'+escapeHtml(part.slice(1,-1))+'</em>';
 const m=/^\[([^\]]+)\]\(([^)]+)\)$/.exec(part),url=m&&safeArticleLink(m[2]);
 return m&&url?'<a href="'+escapeHtml(url)+'">'+escapeHtml(m[1])+'</a>':escapeHtml(part);
 }).join('');
}
function articleHtml(value:string){
 return parseArticle(value).map(b=>{
 if(b.kind==='image')return '<p data-article-image="'+escapeHtml(b.url)+'">'+escapeHtml(b.alt||'Article image')+'</p>';
 if(b.kind==='list'){const tag=b.ordered?'ol':'ul';return '<'+tag+'>'+b.items.map(v=>'<li>'+inline(v)+'</li>').join('')+'</'+tag+'>';}
 const tag=b.kind==='heading'?'h2':b.kind==='subheading'?'h3':'p';return '<'+tag+'>'+inline(b.text)+'</'+tag+'>';
 }).join('');
}
export default function ArticleEditor({value,onChange,title,images,community=false}:{value:string;onChange:(v:string)=>void;title:string;images:string[];community?:boolean}){
 const editor=useRef<HTMLDivElement>(null),last=useRef(value),selection=useRef<Range|null>(null);
 const [preview,setPreview]=useState(false);
 useEffect(()=>{if(editor.current&&(last.current!==value||editor.current.dataset.initialized!=='yes')){editor.current.innerHTML=articleHtml(value);editor.current.dataset.initialized='yes';last.current=value;}},[value,preview]);
 const remember=()=>{const s=window.getSelection();if(s?.rangeCount&&editor.current?.contains(s.anchorNode))selection.current=s.getRangeAt(0).cloneRange();};
 const sync=()=>{if(!editor.current)return;const html=editor.current.innerHTML;const next=clipboardArticleText(html,editor.current.innerText??editor.current.textContent??'',true);last.current=next;onChange(next);remember();};
 const command=(name:string,arg?:string)=>{if(!editor.current)return;editor.current.focus();const s=window.getSelection();if(selection.current&&editor.current.contains(selection.current.commonAncestorContainer)){s?.removeAllRanges();s?.addRange(selection.current);}document.execCommand(name,false,arg);sync();};
 const tools=[{label:'Undo',icon:Undo2,cmd:'undo'},{label:'Redo',icon:Redo2,cmd:'redo'},{label:'Paragraph',icon:Pencil,cmd:'formatBlock',arg:'p'},{label:'Heading',icon:Heading2,cmd:'formatBlock',arg:'h2'},{label:'Subheading',icon:Heading3,cmd:'formatBlock',arg:'h3'},{label:'Bold',icon:Bold,cmd:'bold'},{label:'Italic',icon:Italic,cmd:'italic'},{label:'Bullets',icon:List,cmd:'insertUnorderedList'},{label:'Numbered list',icon:ListOrdered,cmd:'insertOrderedList'}];
 return <section className="space-y-2">
 <div className="flex justify-between items-center"><label id="article-label" className="text-sm font-semibold">Article body</label><button type="button" onClick={()=>setPreview(p=>!p)} className="inline-flex items-center gap-2 min-h-10 text-sm font-semibold text-primary">{preview?<Pencil size={16}/>:<Eye size={16}/>} {preview?'Edit article':'Preview text'}</button></div>
 {preview?<div className="rounded-lg border p-4 bg-background"><h4 className="font-heading text-lg font-semibold mb-3">{title}</h4><ArticleBody text={value} title={title} images={images} editorial={community} headingLevel={community?5:2}/></div>:<div className="rounded-lg border bg-background overflow-hidden">
 <div role="toolbar" aria-label="Article formatting" className="flex flex-wrap gap-1 border-b bg-card p-2">{tools.map(t=><button key={t.label} type="button" aria-label={t.label} title={t.label} onMouseDown={e=>e.preventDefault()} onClick={()=>command(t.cmd,t.arg)} className="inline-flex items-center gap-1.5 min-h-10 px-2 rounded hover:bg-muted text-xs"><t.icon size={16}/>{t.label}</button>)}<button type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>{remember();const url=window.prompt('Enter website address (https://...)');const safe=url&&safeArticleLink(url);if(safe)command('createLink',safe);}} className="inline-flex items-center gap-1.5 px-2 text-xs"><Link2 size={16}/>Link</button></div>
 <div ref={editor} role="textbox" aria-labelledby="article-label" aria-multiline="true" contentEditable suppressContentEditableWarning onInput={sync} onKeyUp={remember} onMouseUp={remember} onBlur={remember} onPaste={e=>{e.preventDefault();const plain=e.clipboardData.getData('text/plain'),html=e.clipboardData.getData('text/html');const next=clipboardArticleText(html,plain);document.execCommand('insertHTML',false,articleHtml(next));sync();}} className="min-h-[260px] p-4 text-sm leading-relaxed focus:outline-none [&_p]:mb-3 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mb-2 [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_a]:underline empty:before:content-['Write_your_article…'] empty:before:text-muted-foreground"/>
 </div>}
 <p className="text-xs text-muted-foreground">Write or paste your article. Select text to format it; changes are visible immediately.</p>
 </section>;
}

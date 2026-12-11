import {useId} from 'react';
import {parseArticle,type ArticleBlock} from '@/lib/articleFormatting';
import {lessonParts} from '@/lib/lessonContent';
import LessonDiagram from '@/components/learning/LessonDiagram';
export default function LessonText({text,outline=false}:{text:string;outline?:boolean}){
 const uid=useId();
 const blocks=lessonParts(text).flatMap<ArticleBlock|{kind:'diagram';key:string}>(part=>part.kind==='diagram'?[{kind:'diagram' as const,key:part.key}]:parseArticle(part.text));
 const headings=blocks.flatMap((b,i)=>b.kind==='heading'?[{id:uid+'-'+i,text:b.text}]:[]);
 return <div className="space-y-3 text-[14px] leading-[1.65] break-words text-left">
 {outline&&headings.length>2&&<details className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-[13px] leading-relaxed"><summary className="cursor-pointer font-semibold">In this lesson · {headings.length} sections</summary><div className="mt-2 grid gap-1">{headings.map(h=><button key={h.id} type="button" className="text-left text-primary hover:underline px-2 py-2 min-h-10 rounded-md hover:bg-primary/10" onClick={()=>document.getElementById(h.id)?.scrollIntoView({block:'start'})}>{h.text}</button>)}</div></details>}
 {blocks.map((block,j)=>{
 if(block.kind==='diagram')return <LessonDiagram key={j} kind={block.key}/>;
 if(block.kind==='heading')return <h4 id={uid+'-'+j} key={j} className="font-heading font-bold text-base leading-snug pt-3 mt-3 border-t border-border scroll-mt-20">{block.text}</h4>;
 if(block.kind==='subheading')return <h5 key={j} className="font-semibold text-[14px] pt-1 leading-snug">{block.text}</h5>;
 if(block.kind==='list'){const items=block.items.map((item,k)=><li key={k} className="pl-1 leading-relaxed">{item}</li>);return block.ordered?<ol key={j} start={block.start} className="list-decimal pl-5 space-y-1.5">{items}</ol>:<ul key={j} className="list-disc pl-5 space-y-1.5">{items}</ul>;}
 if(block.kind==='image')return null;
 return <p key={j} className="whitespace-pre-wrap hyphens-none">{block.text}</p>;
 })}
 </div>;
}

import {parseArticle} from '@/lib/articleFormatting';
import {lessonParts} from '@/lib/lessonContent';
import LessonDiagram from '@/components/learning/LessonDiagram';
export default function LessonText({text}:{text:string}){
 return <div className="space-y-3 text-base leading-[1.7] break-words">
 {lessonParts(text).map((part,i)=>part.kind==='diagram'?<LessonDiagram key={i} kind={part.key}/>:<div key={i} className="space-y-3">{parseArticle(part.text).map((block,j)=>{
 if(block.kind==='heading')return <h4 key={j} className="font-heading font-bold text-lg leading-snug pt-2">{block.text}</h4>;
 if(block.kind==='subheading')return <h5 key={j} className="font-semibold text-base pt-1">{block.text}</h5>;
 if(block.kind==='list'){const items=block.items.map((item,k)=><li key={k} className="pl-1">{item}</li>);return block.ordered?<ol key={j} start={block.start} className="list-decimal pl-6 space-y-1">{items}</ol>:<ul key={j} className="list-disc pl-6 space-y-1">{items}</ul>;}
 if(block.kind==='image')return null;
 return <p key={j} className="whitespace-pre-wrap">{block.text}</p>;
 })}</div>)}
 </div>;
}

import {articleExcerpt,parseArticle,safeArticleLink} from './articleFormatting';
const aquaSmartId='933be5ff-3542-4766-93c5-647428c3bc38';
const aquaSmartSummary='AquaSmart is an aquaculture management platform being developed for tilapia and catfish farmers. It combines AI-assisted guidance with digital tools for feeding, pond management, production and financial records. IoT water-quality monitoring and automated feeding integration are still in development. The project plans an initial pilot in Kenya before expanding to Rwanda and other African countries.';
export function shortProjectSummary(text:string,title='',max=420){
 const paragraphs=parseArticle(text,title).filter(b=>b.kind==='paragraph');
 const plain=articleExcerpt(paragraphs.length?paragraphs.map(b=>b.text).join(' '):text,title);
 if(plain.length<=max)return plain;
 const prefix=plain.slice(0,max-1);
 const boundary=Math.max(prefix.lastIndexOf('. '),prefix.lastIndexOf('! '),prefix.lastIndexOf('? '));
 return boundary>=max*.45?prefix.slice(0,boundary+1):prefix.slice(0,prefix.lastIndexOf(' ')>0?prefix.lastIndexOf(' '):prefix.length)+'…';
}
export function stemSummary(item:{id:string;title:string;description:string|null}){
 return item.id===aquaSmartId?aquaSmartSummary:shortProjectSummary(item.description??'',item.title);
}
export function stemImages(item:{title:string;description:string|null;file_type:string;file_url:string;thumbnail_url?:string|null;additional_images?:string[]|null}){
 const inline=parseArticle(item.description??'',item.title).flatMap(b=>b.kind==='image'?[b.url]:[]);
 const urls=[item.file_type==='video'?item.thumbnail_url:item.file_url,...(item.additional_images??[]),...inline];
 return [...new Set(urls.flatMap(value=>{const safe=value?safeArticleLink(value):null;return safe?[safe]:[];}))];
}

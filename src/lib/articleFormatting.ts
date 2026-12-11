export type ArticleBlock =
  | {kind:'paragraph'|'heading'|'subheading';text:string}
  | {kind:'list';ordered:boolean;items:string[];start:number}
  | {kind:'image';url:string;alt:string};

export function safeArticleLink(value:string):string|null {
  try{
    const url=new URL(value);
    return ['https:','http:'].includes(url.protocol)&&!url.username&&!url.password?url.href:null;
  }catch{return null;}
}

const listPattern=/^([-*•]|\d+[.)])\s+(.+)$/;
const legacyHeading=/^(?:[A-Z]\.\s+|(?:\d+\.)+\s+)[^\n]{1,100}$/;
function comparable(text:string){return text.replace(/^#{1,3}\s+/,'').trim().replace(/\s+/g,' ').toLowerCase();}

export function parseArticle(text:string,title=''):ArticleBlock[]{
  const lines=text.replace(/\r\n?/g,'\n').split('\n');
  const blocks:ArticleBlock[]=[];
  let paragraph:string[]=[];
  let list:Extract<ArticleBlock,{kind:'list'}>|null=null;
  let first=true;
  const flush=()=>{if(paragraph.length){blocks.push({kind:'paragraph',text:paragraph.join(' ')});paragraph=[];}if(list){blocks.push(list);list=null;}};
  for(let i=0;i<lines.length;i++){
    const line=lines[i].trim();
    if(!line){flush();continue;}
    if(first){first=false;if(title&&comparable(line)===comparable(title))continue;}
    const image=/^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)$/.exec(line);
    if(image){flush();const url=safeArticleLink(image[2]);if(url)blocks.push({kind:'image',url,alt:image[1]});else blocks.push({kind:'paragraph',text:line});continue;}
    const heading=/^(#{1,3})\s+(.+)$/.exec(line);
    const standalone=(i===0||!lines[i-1].trim())&&(i===lines.length-1||!lines[i+1].trim());
    if(heading||(standalone&&line.length<=100&&(legacyHeading.test(line)||/^(?:What|Why|How|Who|Where|When)\b[^?]{1,90}\?$/.test(line)))){
      flush();blocks.push({kind:heading&&heading[1].length===3?'subheading':'heading',text:heading?heading[2]:line});continue;
    }
    const m=listPattern.exec(line);
    if(m){
      if(paragraph.length)flush();
      const ordered=/^\d/.test(m[1]);
      if(list&&list.ordered!==ordered)flush();
      if(!list)list={kind:'list',ordered,items:[],start:ordered?parseInt(m[1],10):1};
      list.items.push(m[2]);continue;
    }
    if(list)flush();
    paragraph.push(line);
  }
  flush();return blocks;
}

export function articleExcerpt(text:string,title=''):string {
  return parseArticle(text,title).flatMap(b=>b.kind==='image'?[]:b.kind==='list'?b.items:[b.text]).join(' ').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*\*([^*]+)\*\*/g,'$1').replace(/\*([^*]+)\*/g,'$1').replace(/\s+/g,' ').trim();
}

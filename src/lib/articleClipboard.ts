// Convert supported rich clipboard formatting to the existing article format.
// Never store clipboard HTML or execute embedded content.
export function clipboardArticleText(html:string,plain:string,force=false):string {
 if(!html.trim())return plain;
 const doc=new DOMParser().parseFromString(html,'text/html');
 if(!force&&!doc.body.querySelector('h1,h2,h3,h4,h5,h6,strong,b,em,i,ul,ol,a'))return plain;
 const render=(node:Node):string=>{
  if(node.nodeType===Node.TEXT_NODE)return node.textContent??'';
  if(node.nodeType!==Node.ELEMENT_NODE)return '';
  const el=node as HTMLElement,tag=el.tagName.toLowerCase();
  if(['script','style','iframe','object','svg','img'].includes(tag))return '';
  const text=Array.from(el.childNodes).map(render).join('');
  const image=el.dataset.articleImage;if(image&&/^https?:\/\/[^\s)]+$/.test(image))return '\n\n!['+text.replace(/[\[\]]/g,'')+']('+image+')\n\n';
  if(tag==='a'){const href=el.getAttribute('href')??'';return /^https?:\/\/[^\s)]+$/.test(href)?'['+text+']('+href+')':text;}
  if(tag==='br')return '\n';
  if(/^h[1-6]$/.test(tag))return '\n\n'+(tag==='h1'||tag==='h2'?'## ':'### ')+text.trim()+'\n\n';
  if(tag==='strong'||tag==='b')return text.trim()?'**'+text.trim()+'**':text;
  if(tag==='em'||tag==='i')return text.trim()?'*'+text.trim()+'*':text;
  if(tag==='li'){const ordered=el.parentElement?.tagName==='OL';const index=el.parentElement?Array.from(el.parentElement.children).indexOf(el)+1:1;return '\n'+(ordered?index+'. ':'- ')+text.trim();}
  if(['p','div','section','article','ul','ol','blockquote'].includes(tag))return '\n\n'+text.trim()+'\n\n';
  return text;
 };
 const converted=Array.from(doc.body.childNodes).map(render).join('').replace(/\n{3,}/g,'\n\n').trim();
 return force?converted:converted||plain;
}

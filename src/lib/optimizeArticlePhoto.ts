// Optimize large still photographs before uploading; never alter the selected local file.
export function photoDimensions(width:number,height:number,max=1920){
 const scale=Math.min(1,max/Math.max(width,height));
 return {width:Math.max(1,Math.round(width*scale)),height:Math.max(1,Math.round(height*scale))};
}
export async function optimizeArticlePhoto(file:File):Promise<File>{
 if(file.type!=='image/jpeg'||file.size<512*1024)return file;
 let bitmap:ImageBitmap|undefined;
 try{
  bitmap=await createImageBitmap(file);
  const {width,height}=photoDimensions(bitmap.width,bitmap.height);
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d');if(!ctx)return file;
  ctx.drawImage(bitmap,0,0,width,height);
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',0.86));
  if(!blob||blob.type!=='image/webp'||blob.size>=file.size)return file;
  return new File([blob],file.name.replace(/\.[^.]+$/,'')+'.webp',{type:blob.type,lastModified:file.lastModified});
 }catch{return file;}finally{bitmap?.close();}
}

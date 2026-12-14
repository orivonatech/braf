import {describe,it,expect} from 'vitest';
import {photoDimensions,optimizeArticlePhoto} from '@/lib/optimizeArticlePhoto';
describe('article photo optimization',()=>{
 it('preserves proportions without upscaling',()=>{
  expect(photoDimensions(4000,3000)).toEqual({width:1920,height:1440});
  expect(photoDimensions(3000,4000)).toEqual({width:1440,height:1920});
  expect(photoDimensions(640,480)).toEqual({width:640,height:480});
 });
 it('leaves PNG graphics and animated files unchanged',async()=>{
  for(const type of ['image/png','image/gif','image/webp','video/mp4']){
   const file=new File([new Uint8Array(600000)],'original',{type});
   expect(await optimizeArticlePhoto(file)).toBe(file);
  }
 });
});

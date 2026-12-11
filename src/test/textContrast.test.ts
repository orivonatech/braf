import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const stylesheet=readFileSync(resolve(process.cwd(),'src/index.css'),'utf8');
function token(name:string,scope:string){const match=scope.match(new RegExp('--'+name+':\\s*([\\d.]+)\\s+([\\d.]+)%\\s+([\\d.]+)%'));if(!match)throw new Error('Missing token '+name);return match.slice(1).map(Number);}
function lum([h,s,l]:number[]){s/=100;l/=100;const a=s*Math.min(l,1-l);const channel=(n:number)=>{const k=(n+h/30)%12;const c=l-a*Math.max(-1,Math.min(k-3,9-k,1));return c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4;};return .2126*channel(0)+.7152*channel(8)+.0722*channel(4);}
function contrast(a:number[],b:number[]){const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
describe('shared BRAF text contrast',()=>{
 const light=stylesheet.split('  .dark {')[0];
 const dark=stylesheet.split('  .dark {')[1].split('  }')[0];
 for(const [label,scope] of [['light',light],['dark',dark]] as const){
  it(label+' text remains readable on standard surfaces',()=>{
   for(const foreground of ['foreground','body-foreground','muted-foreground'])for(const background of ['background','card','muted'])expect(contrast(token(foreground,scope),token(background,scope))).toBeGreaterThanOrEqual(4.5);
  });
 }
 it('keeps bright brand buttons readable',()=>{expect(contrast(token('accent',light),token('accent-foreground',light))).toBeGreaterThanOrEqual(4.5);});
});

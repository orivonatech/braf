import {mkdirSync,statSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
const images=[['braf-logo.png',192,90],['hero-bg.jpg',1440,80],['photo-classroom.jpg',1440,80],['photo-presentation.jpg',1440,80],['photo-students.jpg',1440,80],['photo-award.jpg',1200,78]];
const out=resolve('src/assets/.generated');
mkdirSync(out,{recursive:true});
for(const [name,width,quality] of images){
 const input=resolve('src/assets',name),output=resolve(out,name+'.webp');
 rmSync(output,{force:true});
 const result=spawnSync('npm',['exec','--yes','--package=sharp-cli@5.2.0','--','sharp','-i',input,'-o',output,'-f','webp','-q',String(quality),'resize',String(width)],{stdio:'inherit',shell:process.platform==='win32'});
 if(result.error||result.status!==0){rmSync(output,{force:true});throw result.error??new Error('Image optimization failed: '+name);}
 const before=statSync(input).size,after=statSync(output).size;
 if(!after||after>=before)throw new Error('Image did not shrink: '+name);
 console.log('Optimized '+name+': '+before+' -> '+after+' bytes');
}

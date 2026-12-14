import {readdirSync,readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const files=readdirSync('dist/assets');
const size=name=>readFileSync('dist/assets/'+name).length;
const gzip=name=>gzipSync(readFileSync('dist/assets/'+name)).length;
function requireOne(prefix,extension){
 const matches=files.filter(name=>name.startsWith(prefix+'-')&&name.endsWith(extension));
 if(matches.length!==1)throw Error('Expected exactly one '+prefix+extension+' asset');
 return matches[0];
}
function budget(label,actual,max){
 console.log(label+': '+Math.round(actual/1024)+' KiB / '+Math.round(max/1024)+' KiB');
 if(actual>max)throw Error(label+' exceeds build budget');
}
for(const [prefix,max] of [['index',90],['react-runtime',65],['supabase-client',65],['motion',48],['AdminDashboard',25],['Dashboard',130],['StudyPlayer',55]])budget(prefix+' (gzip)',gzip(requireOne(prefix,'.js')),max*1024);
for(const [prefix,max] of [['braf-logo.png',20],['hero-bg.jpg',220],['photo-classroom.jpg',150],['photo-presentation.jpg',150],['photo-students.jpg',150],['photo-award.jpg',120]])budget(prefix,size(requireOne(prefix,'.webp')),max*1024);
console.log('Production asset budgets passed.');

import {PROGRAM_CATEGORIES,programLink,type ProgramCategory} from './programLinks';
import {categoryDescriptions} from './programPresentation';
export const siteOrigin='https://braf.vercel.app';
export const homeSeo={title:'BRAF Ltd | Youth Talent Development and Digital Skills in Rwanda',description:'Discover youth talent development programs, practical Digital Skills training, talent assessment and STEM projects in Rwanda.',path:'/'};
export const directorySeo={title:'Youth Training Programs in Rwanda | BRAF Ltd',description:'Explore ten BRAF talent development programs, practical learning objectives and future pathways in Rwanda.',path:'/programs'};
export function programSeo(category:ProgramCategory){
 return {title:category+' Training in Rwanda | BRAF Ltd',description:category==='Digital Skills'?'Learn computer fundamentals, Word, Excel, PowerPoint, Google Workspace, internet skills, AI, digital marketing, cybersecurity and freelancing with BRAF.':categoryDescriptions[category].body.slice(0,158),path:programLink(category)};
}
export const programPages=PROGRAM_CATEGORIES.map(category=>({...programSeo(category),category,body:categoryDescriptions[category].body}));

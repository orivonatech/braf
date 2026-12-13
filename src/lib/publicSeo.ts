import {PROGRAM_CATEGORIES,programLink,isTalentCategory,type ProgramCategory} from './programLinks';
import {categoryDescriptions} from './programPresentation';
export {siteOrigin} from './siteOrigin';
export const homeSeo={title:'BRAF Ltd | Youth Talent Development and Digital Skills in Rwanda',description:'Discover youth talent development programs, practical Digital Skills training, talent assessment and STEM projects in Rwanda.',path:'/'};
export const talentsSeo={title:'Talents in Rwanda | BRAF Ltd',description:'Explore Arts, Sports and Martial Arts talent development and activities in Rwanda. No enrollment required.',path:'/talents'};
export const directorySeo={title:'Academic Programs in Rwanda | BRAF Ltd',description:'Explore BRAF academic and skills development programs, practical learning objectives and future pathways in Rwanda.',path:'/programs'};
export function programSeo(category:ProgramCategory){
 return {title:category+(isTalentCategory(category)?' Talent Development in Rwanda | BRAF Ltd':' Training in Rwanda | BRAF Ltd'),description:category==='Digital Skills'?'Learn computer fundamentals, Word, Excel, PowerPoint, Google Workspace, internet skills, AI, digital marketing, cybersecurity and freelancing with BRAF.':categoryDescriptions[category].body.slice(0,158),path:programLink(category)};
}
export const programPages=PROGRAM_CATEGORIES.filter(category=>!isTalentCategory(category)).map(category=>({...programSeo(category),category,body:categoryDescriptions[category].body}));

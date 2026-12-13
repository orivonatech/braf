import {Link} from 'react-router-dom';
import {ArrowRight,Palette,Volleyball,Shield} from 'lucide-react';
import {useProgramSettings} from '@/hooks/useProgramSettings';
import {TALENT_CATEGORIES,programLink} from '@/lib/programLinks';
import {categoryDescriptions} from '@/lib/programPresentation';
export const talentInfo={
 'Arts':{name:'Arts',icon:Palette,areas:[['Drawing and painting','Creative expression, visual storytelling and artistic exploration.'],['Sculpture and mixed media','Explore materials, shapes, culture and creative ideas.']]},
 'Sports (Volleyball & Basketball)':{name:'Sports',icon:Volleyball,areas:[['Volleyball','Teamwork, coordination, ball skills and sportsmanship.'],['Basketball','Movement, teamwork, ball handling and shooting.']]},
 'Martial Arts (KungFu & Karate)':{name:'Martial Arts',icon:Shield,areas:[['Kung Fu','Discipline, balance, traditional forms and supervised physical practice.'],['Karate','Coordination, respect, fitness and controlled practice under supervision.']]}
} as const;
export default function TalentDirectory(){
 const settings=useProgramSettings();
 return <div className="grid sm:grid-cols-3 gap-3">{TALENT_CATEGORIES.map(category=>{const info=talentInfo[category],Icon=info.icon;return <Link key={category} to={programLink(category)} className="min-w-0 rounded-xl border bg-card p-4 space-y-2 hover:border-primary focus-visible:ring-2 focus-visible:ring-primary"><Icon size={25} className="text-primary" aria-hidden="true"/><h3 className="font-heading font-bold text-lg">{info.name}</h3><p className="text-sm text-muted-foreground">{info.areas.map(a=>a[0]).join(' · ')}</p><p className="text-sm line-clamp-3">{settings.find(category)?.headline??categoryDescriptions[category].headline}</p><span className="inline-flex items-center gap-1 text-sm font-semibold text-primary">Explore {info.name} <ArrowRight size={15} aria-hidden="true"/></span></Link>;})}</div>;
}

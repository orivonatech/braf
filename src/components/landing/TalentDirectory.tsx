import {Link} from 'react-router-dom';
import ProgramIcon from '@/components/landing/ProgramIcon';
import {useProgramSettings} from '@/hooks/useProgramSettings';
import {TALENT_CATEGORIES,programLink} from '@/lib/programLinks';
import {categoryDescriptions} from '@/lib/programPresentation';
export const talentInfo={
 'Arts':{name:'Arts',areas:[['Drawing and painting','Creative expression, visual storytelling and artistic exploration.'],['Sculpture and mixed media','Explore materials, shapes, culture and creative ideas.']]},
 'Sports (Volleyball & Basketball)':{name:'Sports',areas:[['Volleyball','Teamwork, coordination, ball skills and sportsmanship.'],['Basketball','Movement, teamwork, ball handling and shooting.']]},
 'Martial Arts (KungFu & Karate)':{name:'Martial Arts',areas:[['Kung Fu','Discipline, balance, traditional forms and supervised physical practice.'],['Karate','Coordination, respect, fitness and controlled practice under supervision.']]}
} as const;
export default function TalentDirectory(){
 const settings=useProgramSettings();
 return <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{TALENT_CATEGORIES.map(category=>{const info=talentInfo[category];return <Link key={category} to={programLink(category)} className="group min-w-0 rounded-[8px] border bg-card p-4 space-y-2 hover:border-primary focus-visible:ring-2 focus-visible:ring-primary"><div className="flex items-center gap-3"><ProgramIcon category={category} size="section"/><h3 className="font-heading font-semibold text-base group-hover:text-primary">{info.name}</h3></div><p className="text-sm text-muted-foreground">{info.areas.map(a=>a[0]).join(' · ')}</p><p className="text-sm line-clamp-3">{settings.find(category)?.headline??categoryDescriptions[category].headline}</p></Link>;})}</div>;
}

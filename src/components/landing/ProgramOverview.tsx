import {Calendar,Clock,BookOpen} from 'lucide-react';
import {useProgramSettings} from '@/hooks/useProgramSettings';
import {categoryDescriptions,categoryTimelines} from '@/lib/programPresentation';
import {useCourseAvailability} from '@/hooks/useCourseAvailability';
import {isLearningCourse} from '@/lib/enrollmentPricing';
import EnrollNow from '@/components/landing/EnrollNow';
export default function ProgramOverview({category,settings}:{category:string;settings:ReturnType<typeof useProgramSettings>}){
 const configured=settings.find(category),availability=useCourseAvailability(category);
 const info=configured?{headline:configured.headline,body:configured.description}:categoryDescriptions[category];
 const timeline=configured?(configured.duration&&configured.frequency&&configured.total_sessions?{duration:configured.duration,frequency:configured.frequency,totalSessions:configured.total_sessions}:null):categoryTimelines[category];
 if(!info)return null;
 return <section className="border-b border-border pb-4 space-y-3 min-w-0" aria-label={settings.name(category)+' overview'}>
  <header className="space-y-1"><h2 className="font-heading font-bold text-lg sm:text-xl text-foreground break-words">{settings.name(category)}</h2>{category!=='Digital Skills'&&info.headline!==settings.name(category)&&<p className="text-sm font-semibold text-foreground break-words">{info.headline}</p>}</header>
  <p className="text-sm leading-relaxed text-black dark:text-foreground max-w-3xl whitespace-pre-line break-words public-prose">{info.body}</p>
  {timeline?<div className="flex flex-wrap gap-x-3 gap-y-2 border-t border-border pt-2.5 text-sm text-muted-foreground">
   <span className="inline-flex items-center gap-1.5"><Calendar size={15} className="shrink-0" aria-hidden="true"/>{timeline.duration}</span>
   <span className="inline-flex items-center gap-1.5"><Clock size={15} className="shrink-0" aria-hidden="true"/>{timeline.frequency}</span>
   <span className="inline-flex items-center gap-1.5"><BookOpen size={15} className="shrink-0" aria-hidden="true"/>{timeline.totalSessions}</span>
  </div>:<p className="text-sm text-muted-foreground">Training schedule to be announced.</p>}
  {isLearningCourse(category)&&availability.available?<EnrollNow category={category}/>:<p className="text-sm text-muted-foreground italic">Online enrollment is not currently available for this program.</p>}
 </section>;
}

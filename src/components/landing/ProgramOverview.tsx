import {useNavigate} from 'react-router-dom';
import {Calendar,Clock,BookOpen,ClipboardCheck} from 'lucide-react';
import {useProgramSettings} from '@/hooks/useProgramSettings';
import {categoryDescriptions,categoryTimelines} from '@/lib/programPresentation';
import EnrollNow from '@/components/landing/EnrollNow';
export default function ProgramOverview({category,settings}:{category:string;settings:ReturnType<typeof useProgramSettings>}){
 const navigate=useNavigate(),configured=settings.find(category);
 const info=configured?{headline:configured.headline,body:configured.description}:categoryDescriptions[category];
 const timeline=configured?(configured.duration&&configured.frequency&&configured.total_sessions?{duration:configured.duration,frequency:configured.frequency,totalSessions:configured.total_sessions}:null):categoryTimelines[category];
 if(!info)return null;
 return <section className="rounded-lg border border-border bg-card p-4 space-y-2 min-w-0" aria-label={settings.name(category)+' overview'}>
  <header className="space-y-1"><h2 className="font-heading font-bold text-lg sm:text-xl text-foreground break-words">{settings.name(category)}</h2>{category!=='Digital Skills'&&info.headline!==settings.name(category)&&<p className="text-sm font-semibold text-foreground break-words">{info.headline}</p>}</header>
  <p className="text-sm leading-relaxed text-black dark:text-foreground max-w-3xl whitespace-pre-line break-words public-prose">{info.body}</p>
  {timeline?<div className="flex flex-wrap gap-x-3 gap-y-2 border-t border-border pt-2.5 text-sm text-muted-foreground">
   <span className="inline-flex items-center gap-1.5"><Calendar size={15} className="shrink-0" aria-hidden="true"/>{timeline.duration}</span>
   <span className="inline-flex items-center gap-1.5"><Clock size={15} className="shrink-0" aria-hidden="true"/>{timeline.frequency}</span>
   <span className="inline-flex items-center gap-1.5"><BookOpen size={15} className="shrink-0" aria-hidden="true"/>{timeline.totalSessions}</span>
  </div>:<p className="text-sm text-muted-foreground">Training schedule to be announced.</p>}
  {category==='Digital Skills'?<EnrollNow/>:<button type="button" onClick={()=>{localStorage.setItem('braf_selected_program',category);if(window.location.pathname==='/'&&document.getElementById('assessment'))document.getElementById('assessment')?.scrollIntoView({behavior:'smooth'});else navigate('/#assessment');}} className="inline-flex items-center gap-2 rounded-md bg-accent text-accent-foreground font-semibold text-sm px-3 min-h-11 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-primary"><ClipboardCheck size={16} aria-hidden="true"/>Start assessment</button>}
 </section>;
}

import {useEffect,useState,useId} from 'react';
import {ArrowDown,ChevronLeft,ChevronRight,Play,Pause,RotateCcw,Code2} from 'lucide-react';
import {findWebCourseDemo} from '@/lib/webCourseDemos';
export default function WebCourseDemo({lesson}:{lesson:string}){
 const demo=findWebCourseDemo(lesson);
 return demo?<Demo key={lesson} demo={demo}/>:null;
}
function Demo({demo}:{demo:NonNullable<ReturnType<typeof findWebCourseDemo>>}){
 const uid=useId(),[index,setIndex]=useState(0),[playing,setPlaying]=useState(false),[reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{const media=window.matchMedia('(prefers-reduced-motion: reduce)');const change=()=>{setReduced(media.matches);if(media.matches)setPlaying(false);};media.addEventListener?.('change',change);const hidden=()=>{if(document.hidden)setPlaying(false);};document.addEventListener('visibilitychange',hidden);return()=>{media.removeEventListener?.('change',change);document.removeEventListener('visibilitychange',hidden);};},[]);
 useEffect(()=>{if(!playing||reduced)return;const t=window.setTimeout(()=>{if(index===demo.steps.length-1)setPlaying(false);else setIndex(index+1);},3500);return()=>window.clearTimeout(t);},[playing,reduced,index,demo.steps.length]);
 function seek(i:number){setPlaying(false);setIndex(Math.max(0,Math.min(demo.steps.length-1,i)));}
 const control='inline-flex items-center justify-center gap-1 min-h-11 px-2.5 rounded border text-xs font-semibold hover:bg-muted disabled:opacity-40';
 return <section aria-labelledby={uid} className="rounded-lg border bg-card overflow-hidden min-w-0">
 <header className="px-3 py-2 border-b"><h3 id={uid} className="font-heading font-semibold text-sm">{demo.name}</h3><p className="text-xs text-muted-foreground">Interactive process demonstration</p></header>
 <div className="bg-[#102440] text-white p-3 space-y-2" role="group" aria-label="Process stages">{demo.steps.map((step,i)=><div key={step} className="flex flex-col gap-1 items-center">{i>0&&<ArrowDown size={15} aria-hidden="true" className={i<=index?'text-amber-300':'text-white/40'}/>}<button type="button" aria-pressed={i===index} onClick={()=>seek(i)} className={'w-full max-w-sm min-h-11 text-left px-3 py-2 rounded border text-sm motion-safe:transition-colors '+(i===index?'bg-amber-300 text-slate-900 border-amber-300 font-semibold':'bg-white/10 border-white/25')}><span className="mr-2 tabular-nums">{i+1}.</span>{step}</button></div>)}</div>
 <div className="p-3 space-y-3"><p aria-live={playing?'off':'polite'} className="text-sm font-semibold">{demo.steps[index]}</p><progress className="w-full h-1.5 accent-primary" max={demo.steps.length} value={index+1} aria-label="Demonstration progress"/>
 <div className="flex flex-wrap items-center gap-1.5"><button type="button" className={control} onClick={()=>seek(index-1)} disabled={index===0}><ChevronLeft size={15}/>Previous</button>{!reduced&&<button type="button" className={control} onClick={()=>{if(playing){setPlaying(false);return;}if(index===demo.steps.length-1)setIndex(0);setPlaying(true);}}>{playing?<Pause size={15}/>:<Play size={15}/>} {playing?'Pause':'Play'}</button>}<button type="button" className={control} disabled={index===demo.steps.length-1} onClick={()=>seek(index+1)}>Next<ChevronRight size={15}/></button><button type="button" className={control} aria-label="Restart demonstration" onClick={()=>seek(0)}><RotateCcw size={15}/></button></div>
 <details className="border rounded-md p-2"><summary className="cursor-pointer text-sm font-semibold flex items-center gap-2"><Code2 size={16}/>Worked example</summary><pre className="mt-2 text-xs leading-relaxed bg-muted rounded p-3 whitespace-pre-wrap break-words overflow-x-auto"><code>{demo.example}</code></pre></details><p className="text-xs text-muted-foreground">Illustrative process. Run actual code in your own development environment.</p></div></section>;
}

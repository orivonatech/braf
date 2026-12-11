import {useState,useEffect,useRef} from 'react';
import {Link,useParams,useSearchParams} from 'react-router-dom';
import {Helmet} from 'react-helmet-async';
import {useQuery} from '@tanstack/react-query';
import {ArrowLeft,ChevronLeft,ChevronRight,ChevronDown,List,BookOpen,Download,CheckCircle2,Maximize,Minimize,NotebookPen,Target,ClipboardList,Lightbulb,GraduationCap} from 'lucide-react';
import {supabase} from '@/integrations/supabase/client';
import {useLearningAccess} from '@/hooks/useLearningAccess';
import EnrollmentPanel from '@/components/learning/EnrollmentPanel';
import {modulesKey,modulePath,studyPath,useTrainingModules,type TrainingModule} from '@/hooks/useTrainingModules';
import {useTrainingLessons} from '@/hooks/useTrainingLessons';
import {isProgramArticleId} from '@/lib/programLinks';
import WordDiagram from '@/components/learning/WordDiagram';
import WordPracticeResources from '@/components/learning/WordPracticeResources';
import {wordModuleId,wordDiagramFor} from '@/lib/wordPractice';
import LessonText from '@/components/learning/LessonText';
import PracticeQuiz from '@/components/learning/PracticeQuiz';
import {worksheetText} from '@/lib/lessonContent';
import {studyPages,validStep,readCursor,saveCursor,topicKey,studyCompletion} from '@/lib/studyPages';
import {useStudyRecord} from '@/hooks/useStudyRecord';
import {toast} from 'sonner';
import {safeProjectUrl} from '@/lib/projectPortfolio';
function Reader({module,account,admin}:{module:TrainingModule;account:string;admin:boolean}){
 const lessons=useTrainingLessons(module.id),modules=useTrainingModules(module.category);
 const quiz=useQuery({queryKey:['braf-player-quiz-count',account,module.id],queryFn:async()=>{const {count,error}=await supabase.from('training_practice_questions').select('id',{count:'exact',head:true}).eq('module_id',module.id).eq('status','published');if(error)throw error;return count??0;},retry:false,gcTime:0,staleTime:0});
 const record=useStudyRecord(account,module.id,!admin);
 const [params,setParams]=useSearchParams();
 const [resume]=useState(()=>admin?null:readCursor(account,module.id));
 const [focus,setFocus]=useState(false),[notesOpen,setNotesOpen]=useState(false),[note,setNote]=useState<string|null>(null),[marking,setMarking]=useState(false);
 const lastSaved=useRef<string|null>(null),markLock=useRef(false);
 const [menu,setMenu]=useState(false),[expanded,setExpanded]=useState<string|null>(null);
 const resource=safeProjectUrl(module.resource_url);
 const rows=lessons.data??[];
 const steps=rows.flatMap(l=>[
  {id:l.id+'-objective',lesson:l.id,title:'Learning objectives',text:l.objective,kind:'study'},
  ...studyPages(l.lesson_body,'Study notes').map(p=>({id:l.id+'-study-'+p.key,lesson:l.id,title:p.title,text:p.text,kind:'study'})),
  ...studyPages(l.practice,'Practice exercise').map(p=>({id:l.id+'-practice-'+p.key,lesson:l.id,title:p.title,text:p.text,kind:'practice'})),
  {id:l.id+'-review',lesson:l.id,title:'Knowledge review',text:l.check_question,kind:'review'}
 ]);
 if(quiz.data)steps.push({id:'quiz',lesson:'',title:'Practice quiz',text:'',kind:'quiz'});
 if(module.id===wordModuleId)steps.push({id:'word-practice-resources',lesson:'',title:'Word practice templates',text:'',kind:'word-resources'});
 if(resource)steps.push({id:'resource',lesson:'',title:'Learning resource',text:'',kind:'resource'});
 steps.push({id:'assignment',lesson:'',title:'Module assignment',text:module.practical_task,kind:'assignment'});
 const ready=lessons.isSuccess&&quiz.isSuccess&&(admin||(record.position.isSuccess&&record.progress.isSuccess));
 const keys=steps.map(s=>topicKey(s,rows.find(l=>l.id===s.lesson)?.updated_at??module.updated_at));
 const requested=params.get('topic');
 const remote=keys.indexOf(record.position.data?.topic_key??'');
 const index=requested?validStep(requested,steps.length):remote>=0?remote:validStep(resume,steps.length),step=steps[index],key=keys[index];
 const current=rows.find(l=>l.id===step?.lesson);
 const diagram=module.id===wordModuleId&&step?.kind==='study'?wordDiagramFor(step.title):null;
 const completed=new Set((record.progress.data??[]).map(p=>p.topic_key));
 const completion=studyCompletion(keys.filter((_,i)=>!!steps[i].lesson),completed);
 const isComplete=completed.has(key);
 useEffect(()=>{if(ready&&step){if(requested!==String(index+1))setParams({topic:String(index+1)},{replace:true});if(!admin&&lastSaved.current!==key){lastSaved.current=key;saveCursor(account,module.id,String(index+1));void record.writePosition(key);}}},[ready,key,requested,account,module.id,admin,index,setParams]);
 useEffect(()=>{if(ready&&step){setExpanded(step.lesson||null);window.scrollTo(0,0);}},[ready,step?.id]);
 function go(n:number){setParams({topic:String(n+1)});setMenu(false);}
 async function mark(){if(admin||!step?.lesson||markLock.current)return;markLock.current=true;setMarking(true);try{if(!await record.complete(key)){toast.error('Unable to save completion. Please try again.');return;}if(index<steps.length-1)go(index+1);}catch{toast.error('Unable to save completion.');}finally{markLock.current=false;setMarking(false);}}
 if(!ready)return <main className="p-6">{lessons.isError||quiz.isError||record.position.isError||record.progress.isError?<p role="alert">Unable to load learning materials or progress. <button className="underline" onClick={()=>{lessons.refetch();quiz.refetch();if(!admin){record.position.refetch();record.progress.refetch();}}}>Retry</button></p>:<p role="status">Loading topics…</p>}</main>;
 const visual=step.kind==='practice'||step.kind==='assignment'?{icon:ClipboardList,label:'Apply your knowledge',description:'Put what you have learned into practice.'}:step.kind==='review'||step.kind==='quiz'?{icon:Lightbulb,label:'Check your understanding',description:'Review key concepts and test your knowledge.'}:step.kind==='study'?{icon:step.title==='Learning objectives'?Target:BookOpen,label:step.title==='Learning objectives'?'Learning objectives':'Study material',description:'Explore the topic at your own pace.'}:{icon:GraduationCap,label:'Learning resources',description:'Explore supporting materials for this module.'};
 const VisualIcon=visual.icon;
 const nextModule=modules.data?.[(modules.data?.findIndex(m=>m.id===module.id)??-1)+1];
 return <div className={(focus?"":"lg:grid lg:grid-cols-[300px_minmax(0,1fr)] ")+"max-w-screen-2xl mx-auto min-h-[calc(100dvh-64px)]"}>
 <div className={focus?"hidden":"lg:hidden border-b p-3"}><button type="button" aria-expanded={menu} className="flex w-full items-center justify-between font-semibold min-h-10" onClick={()=>setMenu(!menu)}><span className="flex items-center gap-2"><List size={18}/>Course contents</span><ChevronDown size={16}/></button></div>
 <aside className={focus?"hidden":(menu?'block':'hidden')+' lg:block bg-card border-r border-border lg:sticky lg:top-16 lg:max-h-[calc(100dvh-64px)] lg:overflow-y-auto self-start'}>
 <nav className="p-4 space-y-3" aria-label="Course contents"><div className="rounded-xl border bg-primary/5 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-primary">{module.category}</p><h2 className="font-heading font-bold text-lg">{module.title}</h2>{!admin&&<div className="mt-2 space-y-1"><p className="text-xs text-muted-foreground">{completion.count} of {completion.total} topics completed</p><progress max={100} value={completion.percent} aria-label="Topic completion" className="w-full h-2 accent-green-700"/></div>}</div>
 {rows.map((l,i)=><div key={l.id} className="border-b pb-1"><button type="button" aria-expanded={expanded===l.id} onClick={()=>setExpanded(expanded===l.id?null:l.id)} className="flex items-center gap-2 w-full text-left p-2 py-3 text-sm font-semibold hover:bg-muted rounded-lg"><span className="shrink-0 w-7 h-7 rounded-md grid place-items-center bg-primary/10 text-primary tabular-nums">{i+1}</span><span className="flex-1 min-w-0">{l.title}</span><ChevronDown size={14} className={expanded===l.id?"rotate-180 shrink-0":"shrink-0"}/></button>{expanded===l.id&&<div className="pl-3 pb-2 space-y-1">{steps.map((s,n)=>s.lesson===l.id?<button key={s.id} type="button" aria-current={index===n?'step':undefined} className={'w-full rounded-md p-2 text-sm text-left '+(index===n?'bg-primary/10 text-primary font-semibold border-l-2 border-primary':'hover:bg-muted text-muted-foreground border-l-2 border-transparent')} onClick={()=>go(n)}><span className="flex items-start gap-2"><span className="flex-1">{s.title}</span>{completed.has(keys[n])&&<CheckCircle2 size={15} className="shrink-0 text-green-700" aria-label="Completed"/>}</span></button>:null)}</div>}</div>)}
 {steps.map((s,n)=>!s.lesson?<button key={s.id} type="button" aria-current={index===n?'step':undefined} onClick={()=>go(n)} className={'w-full p-2 text-left rounded-md text-sm font-semibold '+(index===n?'bg-accent text-accent-foreground':'hover:bg-muted')}>{s.title}</button>:null)}
 <div className="border-t pt-3 space-y-1"><p className="text-xs text-muted-foreground font-semibold">Other modules</p>{modules.data?.filter(m=>m.id!==module.id).map(m=><Link key={m.id} to={studyPath(m.id)} className="block p-2 rounded-md text-sm hover:bg-muted">{m.position}. {m.title}</Link>)}</div>
 </nav></aside>
 <main className="min-w-0 px-4 sm:px-6 lg:px-10 py-6"><div className="max-w-[900px] mx-auto flex flex-col gap-5 min-h-[calc(100dvh-112px)]">
 <header className="space-y-3"><div className="flex flex-wrap justify-between gap-2 text-sm text-muted-foreground"><span className="font-medium">{current?.title??module.title}</span><span className="rounded-full border bg-card px-3 py-1 text-xs font-semibold">Topic {index+1} of {steps.length}</span></div><progress max={steps.length} value={index+1} aria-label="Current topic position" className="w-full h-1.5 accent-primary"/><div className="flex items-start justify-between gap-2"><h1 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">{step.title}</h1><button type="button" aria-label={focus?"Show course contents":"Focus mode"} title={focus?"Show course contents":"Focus mode"} onClick={()=>setFocus(!focus)} className="rounded-lg border bg-card p-3 shrink-0 hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary">{focus?<Minimize size={18}/>:<Maximize size={18}/>}</button></div>{!admin&&<div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground"><span>{record.saving?"Saving study position…":record.saveError?"Study position not saved":"Study position saved across devices"}</span>{record.saveError&&<button className="underline" onClick={()=>record.writePosition(key)}>Retry save</button>}<button className="inline-flex items-center gap-1 font-medium text-primary rounded-md px-2 min-h-10 hover:bg-primary/5" aria-expanded={notesOpen} onClick={()=>setNotesOpen(!notesOpen)}><NotebookPen size={15}/>{notesOpen?"Hide notes":"My notes"}</button></div>}</header>
 {notesOpen&&!admin&&<section className="rounded-lg border bg-card p-3 space-y-2"><label className="block text-sm font-semibold">Private module notes<textarea rows={4} maxLength={10000} value={note??record.position.data?.notes??""} onChange={e=>setNote(e.target.value)} className="w-full rounded-md border bg-background p-3 mt-1 text-base"/></label><button type="button" disabled={record.saving||note===null} onClick={async()=>{if(note!==null&&await record.writePosition(key,note)){setNote(null);toast.success("Notes saved.");}else toast.error("Unable to save notes.");}} className="border rounded-md px-3 py-2 text-sm font-semibold disabled:opacity-40">Save notes</button></section>}
 <div className="flex-1 min-w-0 space-y-5" key={step.id}>
 <section className="relative isolate overflow-hidden rounded-xl bg-primary text-primary-foreground p-4 sm:p-7 flex items-center gap-3 sm:gap-5" aria-label={visual.label}>
 <div className="absolute inset-0 -z-10 opacity-20" aria-hidden="true"><svg viewBox="0 0 800 180" preserveAspectRatio="xMidYMid slice" className="w-full h-full"><circle cx="730" cy="30" r="105" fill="none" stroke="currentColor" strokeWidth="1.5"/><circle cx="730" cy="30" r="135" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="M530 180L730 0M600 180L800 0" stroke="currentColor" strokeWidth="1.5"/></svg></div>
 <div className="rounded-xl bg-white/15 p-2 sm:p-4 shrink-0"><VisualIcon size={34} aria-hidden="true"/></div><div className="min-w-0"><p className="text-xs uppercase tracking-wider font-semibold opacity-90">Module {module.position} · Topic {index+1}</p><h2 className="font-heading font-bold text-lg sm:text-xl mt-1">{visual.label}</h2><p className="text-sm mt-1 opacity-90">{visual.description}</p></div>
 </section>
 {step.kind==='word-resources'?<WordPracticeResources/>:step.kind==='quiz'?<PracticeQuiz moduleId={module.id}/>:step.kind==='resource'?resource&&<a href={resource} target="_blank" rel="noopener noreferrer" className="underline font-semibold text-primary">Open learning resource</a>:<>{diagram&&<WordDiagram kind={diagram}/>}<div className="rounded-xl border bg-card p-4 sm:p-7 leading-relaxed"><LessonText text={step.text} outline/></div>
 {step.kind==='review'&&current&&<details className="border rounded-lg p-4"><summary className="cursor-pointer font-semibold">Reveal answers</summary><div className="mt-3"><LessonText text={current.check_answer}/></div></details>}
 {step.kind==='practice'&&current&&<a href={"data:text/plain;charset=utf-8,"+encodeURIComponent(worksheetText(current))} download={"BRAF-Lesson-"+current.position+"-worksheet.txt"} className="inline-flex gap-2 items-center border rounded-lg px-3 py-2 text-sm font-semibold"><Download size={16}/>Download worksheet</a>}
 {step.kind==='assignment'&&<><p className="text-sm text-muted-foreground">Completion is based on administrator approval of your practical assignment.</p><Link to={admin?'/dashboard?tab=platform&section=modules':'/dashboard?tab=learning'} className="btn-accent inline-flex">{admin?'Manage module':'Submit assignment in My learning'}</Link></>}</>}
 </div>
 <footer className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3 sm:p-4"><button type="button" disabled={index===0} onClick={()=>go(index-1)} className="inline-flex items-center gap-2 border rounded-lg px-4 min-h-11 text-sm font-semibold disabled:opacity-40"><ChevronLeft size={16}/>Previous</button>{index<steps.length-1?<div className="flex flex-wrap items-center gap-2">{!admin&&step.lesson&&!isComplete&&<button type="button" disabled={marking} onClick={mark} className="btn-accent inline-flex gap-2 items-center"><CheckCircle2 size={16}/>{marking?"Saving…":"Complete & next"}</button>}<button type="button" disabled={marking} onClick={()=>go(index+1)} className="border rounded-lg px-3 min-h-11 inline-flex gap-2 items-center font-semibold text-sm">{isComplete&&<CheckCircle2 size={16} className="text-green-700"/>}Next topic<ChevronRight size={16}/></button></div>:nextModule?<Link to={studyPath(nextModule.id)} className="btn-accent">Next module</Link>:<Link to={admin?'/dashboard?tab=platform&section=modules':'/dashboard?tab=learning'} className="btn-accent">Return to dashboard</Link>}</footer>
 </div></main></div>;
}
function PrivatePlayer({id,category,account,admin}:{id:string;category:string;account:string;admin:boolean}){
 const q=useQuery({queryKey:[...modulesKey,'player',account,id],queryFn:async()=>{const {data,error}=await supabase.from('training_modules').select('*').eq('id',id).eq('category',category).eq('status','published').maybeSingle();if(error)throw error;return data;},retry:false,gcTime:0,staleTime:0});
 return q.isLoading?<p className="p-5" role="status">Loading module…</p>:q.isError?<p className="p-5" role="alert">Unable to load module. <button className="underline" onClick={()=>q.refetch()}>Retry</button></p>:q.data?<Reader key={account+':'+id} module={q.data} account={account} admin={admin}/>:<p className="p-5">Module unavailable or access denied.</p>;
}
export default function StudyPlayer(){
 const {id}=useParams(),valid=isProgramArticleId(id);
 const q=useQuery({queryKey:[...modulesKey,'public-detail',id],enabled:valid,queryFn:async()=>{const {data,error}=await supabase.from('training_module_catalog').select('*').eq('id',id!).maybeSingle();if(error)throw error;return data;},retry:false,staleTime:0});
 const module=q.data,access=useLearningAccess(module?.category??'Digital Skills');
 const exit=access.allowed?(access.isAdmin?'/dashboard?tab=platform&section=modules':'/dashboard?tab=learning'):module?modulePath(module.id):'/programs';
 return <div className="min-h-screen bg-background"><Helmet><title>BRAF Learning</title><meta name="robots" content="noindex,nofollow"/></Helmet><header className="sticky top-0 z-40 brand-chrome min-h-16 flex items-center justify-between gap-3 px-4 sm:px-6"><Link to={exit} className="text-white text-sm inline-flex items-center gap-2 min-h-11"><ArrowLeft size={18}/>Exit learning</Link><span className="text-white font-heading font-semibold flex gap-2 items-center"><BookOpen size={18}/>BRAF Learning</span>{access.isAdmin&&<span className="text-white text-xs hidden sm:inline">Admin preview</span>}</header>
 {!valid?<p className="p-5">Module unavailable.</p>:q.isLoading?<p className="p-5" role="status">Loading…</p>:q.isError?<p className="p-5" role="alert">Unable to load module. <button onClick={()=>q.refetch()} className="underline">Retry</button></p>:!module?<p className="p-5">Module unavailable.</p>:access.allowed&&access.user?<PrivatePlayer key={access.user.id+':'+module.id} id={module.id} category={module.category} account={access.user.id} admin={access.isAdmin}/>:<main className="max-w-xl mx-auto p-5"><EnrollmentPanel category={module.category} access={access}/></main>}
 </div>;
}

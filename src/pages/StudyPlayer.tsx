import {managedQuizActivity,canonicalQuizActivity} from '@/lib/managedQuiz';
import WebCourseDemo from '@/components/learning/WebCourseDemo';
import {findWebCourseDemo} from '@/lib/webCourseDemos';
import {learningPath} from '@/lib/enrollmentPricing';
import {useAuth} from '@/hooks/useAuth';
import {useAdmin} from '@/hooks/useAdmin';
import CourseAnimation,{findCourseDemo} from '@/components/learning/CourseAnimation';
import '@/components/learning/learning-layout.css';
import {learningSubject} from '@/lib/learningSubject';
import {useState,useEffect,useRef,lazy,Suspense} from 'react';
import {Link,Navigate,useParams,useSearchParams} from 'react-router-dom';
import {Helmet} from 'react-helmet-async';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {playerQuery,quizCountQuery,warmStudy,warmActivity} from '@/lib/studyPrefetch';
import {ArrowLeft,ChevronLeft,ChevronRight,ChevronDown,List,BookOpen,Download,CheckCircle2,Maximize,Minimize,NotebookPen,Layers,PanelLeftClose,PanelLeftOpen,Circle,ClipboardCheck,ClipboardList,Target} from 'lucide-react';
import {supabase} from '@/integrations/supabase/client';
import {useLearningAccess} from '@/hooks/useLearningAccess';
import EnrollmentPanel from '@/components/learning/EnrollmentPanel';
import {ModuleAssessment} from '@/components/learning/DigitalSkillsWorkspace';
import {modulesKey,modulePath,studyPath,useTrainingModules,type TrainingModule} from '@/hooks/useTrainingModules';
import {useTrainingLessons} from '@/hooks/useTrainingLessons';
import {isProgramArticleId,isTalentCategory,resolveProgramCategory,programLink} from '@/lib/programLinks';
const PowerPointCourse=lazy(()=>import('@/components/learning/PowerPointCourse'));
const ExcelFullCourse=lazy(()=>import('@/components/learning/ExcelFullCourse'));
const InternetSkillsCourse=lazy(()=>import('@/components/learning/InternetSkillsCourse'));
const WorkspaceAdvancedLab=lazy(()=>import('@/components/learning/WorkspaceAdvancedLab'));
const WorkspaceReferenceLab=lazy(()=>import('@/components/learning/WorkspaceReferenceLab'));
const ComputerReferenceLab=lazy(()=>import('@/components/learning/ComputerReferenceLab'));
import DriveSharingIntro from '@/components/learning/DriveSharingIntro';
import TopicOneWorkshop from '@/components/learning/TopicOneWorkshop';
import WordTopicLab from '@/components/learning/WordTopicLab';
import WordDiagram from '@/components/learning/WordDiagram';
import WordPracticeResources from '@/components/learning/WordPracticeResources';
import {wordModuleId,wordDiagramFor} from '@/lib/wordPractice';
const GuidedTutorial=lazy(()=>import('@/components/learning/GuidedTutorial'));
import LessonText from '@/components/learning/LessonText';
import PracticeQuiz from '@/components/learning/PracticeQuiz';
import {worksheetText} from '@/lib/lessonContent';
import {studyPages,validStep,readCursor,saveCursor,topicKey,studyCompletion,studyDisplayTitle,studyTopicLayout} from '@/lib/studyPages';
import {useStudyRecord} from '@/hooks/useStudyRecord';
import {toast} from 'sonner';
import {safeProjectUrl} from '@/lib/projectPortfolio';
function Reader({module,account,admin,draft=false}:{module:TrainingModule;account:string;admin:boolean;draft?:boolean}){
 const lessons=useTrainingLessons(module.id,draft),modules=useTrainingModules(module.category);
 const quiz=useQuery(quizCountQuery(account,module.id,draft));
 const record=useStudyRecord(account,module.id,!admin);
 const [params,setParams]=useSearchParams();
 const [resume]=useState(()=>admin?null:readCursor(account,module.id));
 const [focus,setFocus]=useState(false),[notesOpen,setNotesOpen]=useState(false),[note,setNote]=useState<string|null>(null),[marking,setMarking]=useState(false);
 const lastSaved=useRef<string|null>(null),markLock=useRef(false),notesPanel=useRef<HTMLElement>(null),toolbar=useRef<HTMLElement>(null);
 const [toolbarHeight,setToolbarHeight]=useState(64);
 const [menu,setMenu]=useState(false),[expanded,setExpanded]=useState<string|null>(null);
 const resource=safeProjectUrl(module.resource_url);
 const rows=lessons.data??[];
 const steps=rows.flatMap(l=>[
  {id:l.id+'-objective',lesson:l.id,title:'Learning objectives',text:l.objective,kind:'study'},
  ...studyPages(l.lesson_body,'Study notes').map(p=>({id:l.id+'-study-'+p.key,lesson:l.id,title:p.title,text:p.text,kind:'study'})),
  ...studyPages(l.practice,'Practice exercise').map(p=>({id:l.id+'-practice-'+p.key,lesson:l.id,title:p.title,text:p.text,kind:'practice'})),
  {id:l.id+'-review',lesson:l.id,title:'Knowledge review',text:l.check_question,kind:'review'}
 ]);
 const primaryQuiz=managedQuizActivity(module.title,module.category);
 if(quiz.data&&primaryQuiz==='quiz')steps.push({id:'quiz',lesson:'',title:'Practice quiz',text:'',kind:'quiz'});
 if(module.id===wordModuleId)steps.push({id:'word-practice-resources',lesson:'',title:'Word practice templates',text:'',kind:'word-resources'});
 if(module.category==='Digital Skills'&&/computer fundamentals|computer basics|introduction to computers|basic computer/i.test(module.title))steps.push({id:'computer-reference-workshop',lesson:'',title:'Computer basics interactive workshop and quiz',text:'',kind:'computer-reference'});
 if(module.category==='Digital Skills'&&/google workspace|google suite|g suite|google productivity/i.test(module.title))steps.push({id:'workspace-reference-workshop',lesson:'',title:'Google Workspace interactive workshop and quiz',text:'',kind:'workspace-reference'});
 if(module.category==='Digital Skills'&&/google workspace|google suite|g suite|google productivity/i.test(module.title))steps.push({id:'workspace-advanced-workshop',lesson:'',title:'Google Workspace application practical labs',text:'',kind:'workspace-advanced'});
 if(module.category==='Digital Skills'&&/internet|web browsing/i.test(module.title))steps.push({id:'internet-skills-course',lesson:'',title:'Basic Internet Skills — full interactive course',text:'',kind:'internet-skills'});
 if(module.category==='Digital Skills'&&/\bexcel\b/i.test(module.title))steps.push({id:'excel-full-course',lesson:'',title:'Microsoft Excel — full interactive course',text:'',kind:'excel-full'});
 if(module.category==='Digital Skills'&&/power\s*point/i.test(module.title))steps.push({id:'powerpoint-full-course',lesson:'',title:'Microsoft PowerPoint — full interactive course',text:'',kind:'powerpoint-full'});
 if(resource)steps.push({id:'resource',lesson:'',title:'Learning resource',text:'',kind:'resource'});
 steps.push({id:'assignment',lesson:'',title:'Module assignment',text:module.practical_task,kind:'assignment'});
 // Append supplemental activities so legacy numeric topic links and completion keys remain valid.
 const quizSources=[['powerpoint-full','powerpoint-quiz','PowerPoint practice quiz'],['excel-full','excel-quiz','Excel practice quiz'],['internet-skills','internet-quiz','Internet skills practice quiz'],['workspace-reference','workspace-quiz','Google Workspace practice quiz'],['computer-reference','computer-quiz','Computer fundamentals practice quiz']];
 for(const [source,id,title] of quizSources)if(steps.some(s=>s.kind===source))steps.push({id,lesson:'',title,text:'',kind:id});
 const isQuiz=(s:{kind:string})=>s.kind==='quiz'||s.kind.endsWith('-quiz');
 const isActivity=(s:{kind:string})=>isQuiz(s)||s.kind==='assignment';
 const trackable=(s:{lesson:string;kind:string})=>!!s.lesson||(!isActivity(s)&&s.kind!=='resource'&&s.kind!=='word-resources');
 const displayTitle=(s:{kind:string;title:string})=>s.kind==='assignment'?'Practical assessment':s.kind==='computer-reference'?'Computer basics interactive workshop':s.kind==='workspace-reference'?'Google Workspace interactive workshop':studyDisplayTitle(s.title);
 const order=[...steps.map((_,i)=>i).filter(i=>!isActivity(steps[i])),...steps.map((_,i)=>i).filter(i=>!!quiz.data&&isQuiz(steps[i])&&steps[i].id===primaryQuiz),...steps.map((_,i)=>i).filter(i=>steps[i].kind==='assignment')];
 const ready=lessons.isSuccess&&quiz.isSuccess&&(admin||(record.position.isSuccess&&record.progress.isSuccess));
 const keys=steps.map(s=>topicKey(s,rows.find(l=>l.id===s.lesson)?.updated_at??module.updated_at));
 const requested=params.get('topic'),activity=params.get('activity');
 const activityIndex=activity?steps.findIndex(s=>isActivity(s)&&s.id===canonicalQuizActivity(activity,primaryQuiz)):-1;
 const remote=keys.indexOf(record.position.data?.topic_key??'');
 const rawIndex=activityIndex>=0?activityIndex:requested?validStep(requested,steps.length):remote>=0?remote:validStep(resume,steps.length);
 const primaryIndex=steps.findIndex(s=>s.id===primaryQuiz);
 const index=isQuiz(steps[rawIndex])?(quiz.data&&primaryIndex>=0?primaryIndex:steps.findIndex(s=>s.kind==='assignment')):rawIndex,step=steps[index],key=keys[index];
 const orderPosition=order.indexOf(index),previousIndex=order[orderPosition-1],nextIndex=order[orderPosition+1];
 const activeActivity=step&&isActivity(step)?step.id:null;
 // Download the upcoming activity while reading. Keep the main bundle small.
 useEffect(()=>{if(!ready||!step)return;const timer=window.setTimeout(()=>{void warmActivity('practice').catch(()=>{});if(nextIndex!==undefined)void warmActivity(steps[nextIndex].kind).catch(()=>{});},100);return()=>window.clearTimeout(timer);},[ready,step?.id,nextIndex]);
 const goQuiz=(id:string)=>{const target=canonicalQuizActivity(id,primaryQuiz);if(target!=='assignment'&&!quiz.data){toast.info('No published practice questions yet.');return;}const n=steps.findIndex(s=>s.id===target);if(n>=0)go(n);};
 const current=rows.find(l=>l.id===step?.lesson);
 const diagram=module.id===wordModuleId&&step?.kind==='study'?wordDiagramFor(step.title):null;
 const objective=step?.title==='Learning objectives';
 // Each web simulation belongs to a single objective page. Digital demonstrations
 // are assigned once to the earliest matching study page; no unrelated fallback.
 const webDemo=module.category==='Website Development'&&current&&objective&&findWebCourseDemo(current.title);
 const digitalDemoFor=(candidate:typeof step)=>{
  if(module.category!=='Digital Skills'||candidate?.kind!=='study'||candidate.text.includes('[diagram:')||module.id===wordModuleId&&wordDiagramFor(candidate.title))return null;
  const lesson=rows.find(l=>l.id===candidate.lesson);
  return lesson?findCourseDemo(module.title,candidate.title==='Learning objectives'?lesson.title:candidate.title,candidate.title==='Learning objectives'?lesson.title:''):null;
 };
 const digitalDemo=step&&digitalDemoFor(step);
 const uniqueDigital=!!digitalDemo&&steps.findIndex(candidate=>digitalDemoFor(candidate)?.demo[0]===digitalDemo.demo[0])===index;
 const hasAnimation=!!webDemo||uniqueDigital;
 const topicLayout=studyTopicLayout(step?.text??'',!!diagram||hasAnimation,objective);
 const completed=new Set((record.progress.data??[]).map(p=>p.topic_key));
 const reviewStore=admin?undefined:{completed,complete:record.complete};
 const completion=studyCompletion(keys.filter((_,i)=>trackable(steps[i])),completed);
 const isComplete=completed.has(key);
 useEffect(()=>{if(ready&&step){if(requested!==String(index+1)||activity!==activeActivity)setParams({...draft?{preview:'draft'}:{},topic:String(index+1),...activeActivity?{activity:activeActivity}:{}},{replace:true});if(!admin&&lastSaved.current!==key){lastSaved.current=key;saveCursor(account,module.id,String(index+1));void record.writePosition(key);}}},[ready,key,requested,activity,activeActivity,account,module.id,admin,draft,index,setParams]);
 useEffect(()=>{if(ready&&step){setExpanded(step.lesson||null);window.scrollTo(0,0);}},[ready,step?.id]);
 useEffect(()=>{if(!ready||!toolbar.current)return;const element=toolbar.current;const observer=new ResizeObserver(()=>setToolbarHeight(element.getBoundingClientRect().height));observer.observe(element);return()=>observer.disconnect();},[ready]);
 useEffect(()=>{if(notesOpen)notesPanel.current?.scrollIntoView({block:'nearest'});},[notesOpen]);
 function go(n:number){const target=steps[n];if(!target)return;setParams({...draft?{preview:'draft'}:{},topic:String(n+1),...isActivity(target)?{activity:target.id}:{}});setMenu(false);}
 async function mark(){if(admin||!step||!trackable(step)||markLock.current)return;markLock.current=true;setMarking(true);try{if(!await record.complete(key)){toast.error('Unable to save completion. Please try again.');return;}if(nextIndex!==undefined)go(nextIndex);}catch{toast.error('Unable to save completion.');}finally{markLock.current=false;setMarking(false);}}
 if(!ready)return <main className="p-6">{lessons.isError||quiz.isError||record.position.isError||record.progress.isError?<p role="alert">Unable to load learning materials or progress. <button className="underline" onClick={()=>{lessons.refetch();quiz.refetch();if(!admin){record.position.refetch();record.progress.refetch();}}}>Retry</button></p>:<p role="status">Loading topics…</p>}</main>;
 const nextModule=draft?undefined:modules.data?.[(modules.data?.findIndex(m=>m.id===module.id)??-1)+1];
 return <div data-testid="learning-workspace" data-subject={learningSubject(module.title)} style={{paddingBottom:toolbarHeight+10}} className={"braf-learning "+(focus?"lg:grid lg:grid-cols-[52px_minmax(0,1fr)] ":"lg:grid lg:grid-cols-[248px_minmax(0,1fr)] ")+"w-full min-h-[calc(100dvh-56px)]"}>
 <div className="lg:hidden border-b bg-card px-3 py-1.5"><button type="button" aria-expanded={menu} className="flex w-full items-center justify-between font-semibold min-h-10" onClick={()=>{setFocus(false);setMenu(!menu);}}><span className="flex items-center gap-2"><List size={18}/>Course contents</span><ChevronDown size={16}/></button></div>
 <aside className={(menu&&!focus?'block':'hidden')+' learning-sidebar lg:block bg-card border-r border-border lg:sticky lg:top-14 self-start overflow-y-auto overscroll-contain'} style={{maxHeight:'max(160px, calc(100dvh - 56px - '+toolbarHeight+'px))'}}>
 <div className="hidden lg:flex items-center justify-between gap-2 bg-[#102440] text-white px-2.5 py-1 min-h-11 sticky top-0 z-10">{!focus&&<span className="flex items-center gap-2 text-[13px] font-semibold"><Layers size={17}/>Course contents</span>}<button type="button" aria-label={focus?'Expand course modules':'Collapse course modules'} aria-expanded={!focus} onClick={()=>setFocus(!focus)} className="p-2 rounded-md hover:bg-white/10 min-h-10">{focus?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}</button></div>
 {focus?<nav aria-label="Compact course navigation" className="hidden lg:flex flex-col">{rows.map((l,i)=>{const first=steps.findIndex(s=>s.lesson===l.id);const done=steps.every((s,n)=>s.lesson!==l.id||completed.has(keys[n]));return <button key={l.id} type="button" title={l.title} aria-label={l.title} aria-current={step.lesson===l.id?'step':undefined} onClick={()=>go(first)} className={'min-h-12 flex flex-col items-center justify-center gap-1 border-b '+(step.lesson===l.id?'bg-amber-100 text-slate-900':'hover:bg-muted')}>{done?<CheckCircle2 size={18} className="text-green-700"/>:<Layers size={18} className="text-primary"/>}<span className="text-xs">{i+1}</span></button>})}{order.map(n=>{const s=steps[n];return !s.lesson?<button key={s.id} type="button" title={displayTitle(s)} aria-label={displayTitle(s)} aria-current={index===n?'step':undefined} onClick={()=>go(n)} className={'min-h-11 grid place-items-center border-b '+(index===n?'bg-amber-100 text-slate-900':'hover:bg-muted')}>{isQuiz(s)?<ClipboardCheck size={16} aria-hidden="true"/>:s.kind==='assignment'?<ClipboardList size={16} aria-hidden="true"/>:<BookOpen size={16} aria-hidden="true"/>}</button>:null})}</nav>:
 <nav className="p-2 space-y-1.5" aria-label="Course contents"><div className="rounded-md border border-amber-200 bg-amber-50 text-slate-900 p-2.5"><p className="text-xs font-semibold uppercase tracking-wider text-primary">{module.category}</p><h2 className="font-heading font-semibold text-sm leading-snug">{module.title}</h2>{!admin&&<div className="mt-2 space-y-1"><p className="text-xs text-muted-foreground">{completion.count} of {completion.total} study topics and workshops reviewed</p><progress max={100} value={completion.percent} aria-label="Topic completion" className="w-full h-2 accent-green-700"/></div>}</div>
 {rows.map((l,i)=><div key={l.id} className="border-b pb-1"><button type="button" aria-expanded={expanded===l.id} onClick={()=>setExpanded(expanded===l.id?null:l.id)} className="flex items-center gap-2 w-full text-left px-1.5 py-1.5 min-h-10 text-[13px] leading-snug font-semibold hover:bg-muted rounded-md"><span className="shrink-0 w-6 h-6 rounded-md grid place-items-center bg-primary/10 text-primary tabular-nums">{i+1}</span><span className="flex-1 min-w-0">{l.title}</span><ChevronDown size={14} className={expanded===l.id?"rotate-180 shrink-0":"shrink-0"}/></button>{expanded===l.id&&<div className="pl-1 pb-1 space-y-0.5">{steps.map((s,n)=>s.lesson===l.id?<button key={s.id} type="button" aria-current={index===n?'step':undefined} className={'w-full rounded-md px-2 py-1.5 min-h-9 text-[12px] leading-snug text-left '+(index===n?'bg-amber-100 text-slate-900 font-semibold border-l-2 border-amber-500':'hover:bg-muted text-muted-foreground border-l-2 border-transparent')} onClick={()=>go(n)}><span className="flex items-start gap-2">{completed.has(keys[n])?<CheckCircle2 size={16} className="shrink-0 text-green-700 mt-0.5" aria-label="Completed"/>:<Circle size={14} className="shrink-0 text-muted-foreground mt-0.5" aria-hidden="true"/>}<span className="flex-1 min-w-0 break-words">{displayTitle(s)}</span></span></button>:null)}</div>}</div>)}
 {order.map(n=>{const s=steps[n];return !s.lesson&&!isActivity(s)?<button key={s.id} type="button" aria-current={index===n?'step':undefined} onClick={()=>go(n)} className={'w-full p-2 text-left rounded-md text-[13px] font-semibold '+(index===n?'bg-accent text-accent-foreground':'hover:bg-muted')}>{completed.has(keys[n])&&<CheckCircle2 size={14} className="inline mr-1 text-green-700" aria-label="Reviewed"/>}{displayTitle(s)}</button>:null})}
 <div className="border-t pt-2 space-y-0.5"><p className="text-xs text-muted-foreground font-semibold">Quizzes</p>{order.filter(n=>isQuiz(steps[n])).map(n=><button key={steps[n].id} type="button" aria-current={index===n?'page':undefined} onClick={()=>go(n)} className={'w-full p-2 min-h-10 text-left rounded-md text-[13px] font-semibold flex items-center gap-2 '+(index===n?'bg-accent text-accent-foreground':'hover:bg-muted')}><ClipboardCheck size={16} className="shrink-0"/>{displayTitle(steps[n])}</button>)}{!quiz.data&&<p className="text-xs px-2 text-muted-foreground">No quiz available.</p>}</div>
 <div className="border-t pt-2 space-y-0.5"><p className="text-xs text-muted-foreground font-semibold">Assessments</p><button type="button" aria-current={step.kind==='assignment'?'page':undefined} onClick={()=>goQuiz('assignment')} className={'w-full p-2 min-h-10 text-left rounded-md text-[13px] font-semibold flex gap-2 items-center '+(step.kind==='assignment'?'bg-accent text-accent-foreground':'hover:bg-muted')}><ClipboardList size={16} className="shrink-0"/>Practical assessment</button></div>
 <div className="border-t pt-2 space-y-0.5"><p className="text-xs text-muted-foreground font-semibold">Other modules</p>{modules.data?.filter(m=>m.id!==module.id).map(m=><Link key={m.id} to={studyPath(m.id)} className="block p-2 rounded-md text-[13px] hover:bg-muted">{m.position}. {m.title}</Link>)}</div>
 </nav>}</aside>
 <main className="min-w-0 px-3 sm:px-4 lg:px-4 py-2.5 text-[14px] leading-relaxed"><div className="max-w-[1100px] mx-auto flex flex-col gap-2.5 learning-context">
 <header data-testid="study-topic-header" className="learning-header study-topic-header space-y-1.5"><div className="flex flex-wrap justify-between gap-2 text-[12px] text-muted-foreground"><span className="font-medium">{current?`Module ${module.position} · Lesson ${current.position}`:module.title}</span><span className="text-xs font-medium tabular-nums">{isActivity(step)?(isQuiz(step)?'Quiz':'Assessment'):'Topic '+(orderPosition+1)+' of '+order.filter(n=>!isActivity(steps[n])).length}</span></div><progress max={order.length} value={orderPosition+1} aria-label="Current topic position" className="learning-topic-progress block w-full h-1"/><div className="flex items-start justify-between gap-2"><div className="min-w-0"><h1 className="font-heading text-base sm:text-lg font-bold leading-tight">{objective&&current?current.title:displayTitle(step)}</h1>{current&&!objective&&<p className="mt-0.5 text-xs text-muted-foreground">{current.title}</p>}</div><button type="button" aria-label={focus?"Show course contents":"Focus mode"} title={focus?"Show course contents":"Focus mode"} onClick={()=>setFocus(!focus)} className="rounded-md border bg-card p-1.5 min-h-10 min-w-10 shrink-0 hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary">{focus?<Minimize size={18}/>:<Maximize size={18}/>}</button></div>{!admin&&<div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground"><span>{record.saving?"Saving study position…":record.saveError?"Study position not saved":"Study position saved across devices"}</span>{record.saveError&&<button className="underline" onClick={()=>record.writePosition(key)}>Retry save</button>}<button className="inline-flex items-center gap-1 font-medium text-primary rounded-md px-2 min-h-10 hover:bg-primary/5" aria-expanded={notesOpen} onClick={()=>setNotesOpen(!notesOpen)}><NotebookPen size={15}/>{notesOpen?"Hide notes":"My notes"}</button></div>}</header>
 {notesOpen&&!admin&&<section ref={notesPanel} className="rounded-lg border bg-card p-3 space-y-2"><label className="block text-sm font-semibold">Private module notes<textarea rows={4} maxLength={10000} value={note??record.position.data?.notes??""} onChange={e=>setNote(e.target.value)} className="w-full rounded-md border bg-background p-3 mt-1 text-base"/></label><button type="button" disabled={record.saving||note===null} onClick={async()=>{if(note!==null&&await record.writePosition(key,note)){setNote(null);toast.success("Notes saved.");}else toast.error("Unable to save notes.");}} className="border rounded-md px-3 py-2 text-sm font-semibold disabled:opacity-40">Save notes</button></section>}
 <div className="flex-1 min-w-0 space-y-3" data-testid="learning-activity" key={step.id}><Suspense fallback={<p role="status">Loading learning activity…</p>}>
 {isQuiz(step)?<PracticeQuiz moduleId={module.id} preview={admin} draft={draft} review={reviewStore}/>:step.kind==='powerpoint-full'||step.kind==='powerpoint-quiz'?<PowerPointCourse account={admin?undefined:account} moduleId={module.id} review={reviewStore} quizOnly={step.kind==='powerpoint-quiz'} onOpenQuiz={()=>goQuiz('powerpoint-quiz')}/>:step.kind==='excel-full'||step.kind==='excel-quiz'?<ExcelFullCourse account={admin?undefined:account} moduleId={module.id} review={reviewStore} quizOnly={step.kind==='excel-quiz'} onOpenQuiz={()=>goQuiz('excel-quiz')}/>:step.kind==='internet-skills'||step.kind==='internet-quiz'?<InternetSkillsCourse account={admin?undefined:account} moduleId={module.id} review={reviewStore} quizOnly={step.kind==='internet-quiz'} onOpenQuiz={()=>goQuiz('internet-quiz')}/>:step.kind==='workspace-advanced'?<WorkspaceAdvancedLab review={reviewStore}/>:step.kind==='workspace-reference'||step.kind==='workspace-quiz'?<WorkspaceReferenceLab account={admin?undefined:account} moduleId={module.id} review={reviewStore} quizOnly={step.kind==='workspace-quiz'} onOpenQuiz={()=>goQuiz('workspace-quiz')}/>:step.kind==='computer-reference'||step.kind==='computer-quiz'?<><ComputerReferenceLab account={admin?undefined:account} moduleId={module.id} review={reviewStore} quizOnly={step.kind==='computer-quiz'} onOpenQuiz={()=>goQuiz('computer-quiz')}/>{step.kind==='computer-reference'&&<Link to="/labs/bcd-decoder" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline">Explore binary signals in the virtual electronics lab</Link>}</>:step.kind==='word-resources'?<WordPracticeResources/>:step.kind==='quiz'?<PracticeQuiz moduleId={module.id} preview={admin} draft={draft}/>:step.kind==='resource'?resource&&<a href={resource} target="_blank" rel="noopener noreferrer" className="underline font-semibold text-primary">Open learning resource</a>:<>{step.kind==='assignment'?<div data-testid="learning-assignment-layout" className="learning-pair learning-assignment"><section className="learning-card"><h2 className="learning-bar"><ClipboardList size={17} aria-hidden="true"/>Assessment instructions</h2><div className="learning-card-body"><LessonText text={step.text} outline/></div></section><div className="space-y-2 min-w-0"><p className="text-sm text-muted-foreground">Completion is based on administrator approval of your practical assignment.</p>{admin?<Link to='/dashboard?tab=platform&section=modules' className="btn-accent inline-flex">Manage module</Link>:<ModuleAssessment module={module} account={account}/>}</div></div>:<div data-testid="learning-topic-layout" data-layout={topicLayout} className={'learning-topic '+(topicLayout==='paired'?'learning-pair':'space-y-2.5 min-w-0')}>
 <section className={objective?'learning-objective rounded-md border p-3 space-y-1':'learning-card'}>
  <h2 className={objective?'learning-objective-label flex items-center gap-2 text-sm font-semibold':'learning-bar'}>{objective?<Target size={17} aria-hidden="true"/>:<BookOpen size={17} aria-hidden="true"/>}{objective?'Learning objectives':step.kind==='practice'?'Practical instructions':step.kind==='review'?'Knowledge review':'Study notes'}</h2>
  <div className={objective?'leading-relaxed':'learning-card-body leading-relaxed'}>{module.category==='Website Development'&&step.title.startsWith('Worked example / visual flow')?<pre className="max-w-full overflow-x-auto whitespace-pre-wrap break-words rounded-md bg-muted p-3 text-[13px] leading-relaxed"><code>{step.text}</code></pre>:<LessonText text={step.text} outline={!objective}/>}</div>
 </section>
 {diagram?<div className="learning-demo space-y-2.5"><WordDiagram kind={diagram}/><WordTopicLab key={step.id} kind={diagram}/></div>:webDemo&&current?<div className="learning-demo"><WebCourseDemo lesson={current.title}/></div>:hasAnimation&&current?<div className="learning-demo"><CourseAnimation module={module.title} topic={objective?current.title:step.title} lesson={objective?current.title:''} compact/></div>:null}
 </div>}{index===steps.findIndex(s=>s.lesson===rows[0]?.id&&s.kind==='practice')&&current&&(module.id===wordModuleId||/computer fundamentals|computer basics|introduction to computers/i.test(module.title))&&<TopicOneWorkshop key={module.id} word={module.id===wordModuleId} computer={/computer fundamentals|computer basics|introduction to computers/i.test(module.title)} lessonTitle={current.title}/>}{step.title==='Learning objectives'&&current&&/google workspace|google suite|g suite/i.test(module.title)&&/drive|safe sharing/i.test(current.title)&&<DriveSharingIntro/>}
 {step.kind==='review'&&current&&<details className="border rounded-lg p-4"><summary className="cursor-pointer font-semibold">Reveal answers</summary><div className="mt-3"><LessonText text={current.check_answer}/></div></details>}
 {step.kind==='practice'&&current&&index===steps.findIndex(s=>s.lesson===current.id&&s.kind==='practice')&&<Suspense fallback={<p className="text-xs text-muted-foreground" role="status">Preparing guided example…</p>}><GuidedTutorial category={module.category} title={current.title}/></Suspense>}
 {step.kind==='practice'&&current&&<a href={"data:text/plain;charset=utf-8,"+encodeURIComponent(worksheetText(current,module.category))} download={"BRAF-Lesson-"+current.position+"-worksheet.txt"} className="inline-flex gap-2 items-center border rounded-lg px-3 py-2 text-sm font-semibold"><Download size={16}/>Download worksheet</a>}
 </>}
 </Suspense></div>
 </div></main><footer ref={toolbar} data-testid="study-toolbar" className="learning-toolbar fixed bottom-0 inset-x-0 z-50 bg-[#102440] text-white flex flex-wrap items-center justify-between gap-1 sm:gap-2 px-3 sm:px-4 pt-1 pb-[max(4px,env(safe-area-inset-bottom))] border-t border-white/20"><div className={(admin?"hidden sm:block sm:flex-1":"w-full sm:w-auto sm:flex-1")+" sm:max-w-xs space-y-1"}>{!admin?<><p className="text-xs font-medium">Module {module.position} study progress <strong>{completion.percent}%</strong></p><progress max={100} value={completion.percent} aria-label="Module topic progress" className="w-full h-1 accent-amber-400"/></>:<p className="text-xs">Administrator preview</p>}</div>{!admin&&<button type="button" aria-label="My notes" aria-expanded={notesOpen} onClick={()=>setNotesOpen(!notesOpen)} className="rounded-md border border-white/30 p-2 min-h-11 hover:bg-white/10"><NotebookPen size={19}/></button>}<button type="button" disabled={previousIndex===undefined} onClick={()=>go(previousIndex)} className="inline-flex items-center gap-1 rounded-lg px-2 sm:px-4 min-h-11 text-[13px] font-semibold disabled:opacity-40 hover:bg-white/10"><ChevronLeft size={16}/>Previous</button>{nextIndex!==undefined?<div className="flex flex-wrap items-center gap-2">{!admin&&trackable(step)&&!isComplete&&<button type="button" disabled={marking} onClick={mark} className="btn-accent inline-flex gap-1.5 items-center min-h-11 text-[13px]"><CheckCircle2 size={16}/>{marking?"Saving…":"Complete & next"}</button>}<button type="button" disabled={marking} onClick={()=>go(nextIndex)} className="border border-white/30 rounded-md px-2.5 min-h-11 inline-flex gap-1.5 items-center font-semibold text-[12px] hover:bg-white/10">{isComplete&&<CheckCircle2 size={16} className="text-green-700"/>}{isActivity(steps[nextIndex])?(isQuiz(steps[nextIndex])?'Next quiz':'Practical assessment'):'Next topic'}<ChevronRight size={16}/></button></div>:nextModule?<Link to={studyPath(nextModule.id)} className="btn-accent">Next module</Link>:<Link to={admin?'/dashboard?tab=platform&section=modules':learningPath(module.category)} className="btn-accent">Return to dashboard</Link>}</footer>
 </div>;
}
function PrivatePlayer({id,category,account,admin}:{id:string;category:string;account:string;admin:boolean}){
 const client=useQueryClient();
 const q=useQuery(playerQuery(account,id,category));
 // All dependent queries start together, after the fresh enrollment check.
 useEffect(()=>{warmStudy(client,account,id,category,admin);},[client,account,id,category,admin]);
 return q.isLoading?<p className="p-5" role="status">Loading module…</p>:q.isError?<p className="p-5" role="alert">Unable to load module. <button className="underline" onClick={()=>q.refetch()}>Retry</button></p>:q.data?<Reader key={account+':'+id} module={q.data} account={account} admin={admin}/>:<p className="p-5">Module unavailable or access denied.</p>;
}
export default function StudyPlayer(){
 const {id}=useParams(),valid=isProgramArticleId(id);
 const [search]=useSearchParams();const wantsDraft=search.get('preview')==='draft';
 const {user:previewUser,loading:previewAuthLoading}=useAuth();
 const {isAdmin,loading:adminLoading}=useAdmin();
 const draft=wantsDraft&&isAdmin&&!adminLoading&&!previewAuthLoading&&!!previewUser;
 const draftQuery=useQuery({queryKey:[...modulesKey,'admin-draft-preview',previewUser?.id,id],enabled:valid&&draft,queryFn:async()=>{const {data,error}=await supabase.from('training_modules').select('*').eq('id',id!).eq('category','Website Development').eq('status','draft').maybeSingle();if(error)throw error;return data;},retry:false,staleTime:0,gcTime:0});
 const q=useQuery({queryKey:[...modulesKey,'public-detail',id],enabled:valid&&!wantsDraft,queryFn:async()=>{const {data,error}=await supabase.from('training_module_catalog').select('*').eq('id',id!).maybeSingle();if(error)throw error;return data;},retry:false,staleTime:0});
 const module=q.data,access=useLearningAccess(module?.category??'Digital Skills');
 if(wantsDraft){return <div className="min-h-screen bg-background"><Helmet><title>BRAF draft preview</title><meta name="robots" content="noindex,nofollow"/></Helmet><header className="brand-chrome min-h-14 flex items-center justify-between gap-2 px-4"><Link className="text-white text-sm" to="/admin?section=modules">Exit preview</Link><span className="text-white text-sm font-semibold">Administrator · Draft preview</span></header>{(adminLoading||previewAuthLoading)?<p role="status" className="p-5">Checking access…</p>:!draft||!valid?<p role="alert" className="p-5">Draft preview unavailable.</p>:draftQuery.isLoading?<p role="status" className="p-5">Loading draft…</p>:draftQuery.isError||!draftQuery.data||!access.user?<p role="alert" className="p-5">Draft preview unavailable.</p>:<Reader key={access.user.id+':'+id+':draft'} module={draftQuery.data} account={access.user.id} admin draft/>}</div>;}
 const category=resolveProgramCategory(module?.category??null);
 if(isTalentCategory(category))return <Navigate replace to={programLink(category)}/>;
 const exit=access.allowed?(access.isAdmin?'/dashboard?tab=platform&section=modules':learningPath(module?.category??'Digital Skills')):module?modulePath(module.id):'/programs';
 return <div className="min-h-screen bg-background"><Helmet><title>BRAF Learning</title><meta name="robots" content="noindex,nofollow"/></Helmet><header className="sticky top-0 z-40 brand-chrome min-h-14 flex items-center justify-between gap-3 px-4 sm:px-6"><Link to={exit} className="text-white text-sm inline-flex items-center gap-2 min-h-11"><ArrowLeft size={18}/>Exit learning</Link><span className="text-white font-heading text-sm font-semibold flex gap-2 items-center min-w-0"><BookOpen size={18} className="shrink-0"/><span className="truncate">{module?.title??"BRAF Learning"}</span></span>{access.isAdmin&&<span className="text-white text-xs hidden sm:inline">Admin preview</span>}</header>
 {!valid?<p className="p-5">Module unavailable.</p>:q.isLoading?<p className="p-5" role="status">Loading…</p>:q.isError?<p className="p-5" role="alert">Unable to load module. <button onClick={()=>q.refetch()} className="underline">Retry</button></p>:!module?<p className="p-5">Module unavailable.</p>:access.allowed&&access.user?<PrivatePlayer key={access.user.id+':'+module.id} id={module.id} category={module.category} account={access.user.id} admin={access.isAdmin}/>:<main className="max-w-xl mx-auto p-5"><EnrollmentPanel category={module.category} access={access}/></main>}
 </div>;
}

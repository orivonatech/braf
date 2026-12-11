import {useEffect} from 'react';
import PracticeQuiz from '@/components/learning/PracticeQuiz';
import LessonReader from '@/components/learning/LessonReader';
import {useAuth} from '@/hooks/useAuth';
import {useParams,Link} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {Helmet} from 'react-helmet-async';
import {ArrowLeft,BookOpen,Target,ClipboardCheck,ExternalLink} from 'lucide-react';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import {supabase} from '@/integrations/supabase/client';
import {isProgramArticleId,programLink,resolveProgramCategory} from '@/lib/programLinks';
import {modulesKey,modulePath} from '@/hooks/useTrainingModules';
import {safeProjectUrl} from '@/lib/projectPortfolio';
export default function TrainingModule(){
 const {id}=useParams();
 const {user}=useAuth();
 const valid=isProgramArticleId(id);
 const query=useQuery({queryKey:[...modulesKey,'detail',id],enabled:valid,queryFn:async()=>{
  const {data,error}=await supabase.from('training_modules').select('*').eq('id',id!).eq('status','published').maybeSingle();
  if(error)throw error;return data;
 },staleTime:0,retry:false});
 const module=query.data;
 const category=resolveProgramCategory(module?.category??null);
 const back=category==='all'?'/programs':programLink(category);
 const resource=safeProjectUrl(module?.resource_url);
 useEffect(()=>{window.scrollTo(0,0);},[id]);
 return <div className="min-h-screen flex flex-col bg-background"><Navbar/><Helmet><title>{module?module.title+' | BRAF Ltd':'Training module | BRAF Ltd'}</title>{module&&<link rel="canonical" href={'https://braf.vercel.app'+modulePath(module.id)}/>}</Helmet>
 <main className="flex-1 w-full max-w-[800px] mx-auto px-4 sm:px-6 pt-20 pb-10">
  <Link to={back} className="inline-flex items-center gap-2 text-sm text-primary font-medium mb-5"><ArrowLeft size={16}/>Back to {module?.category??'programs'}</Link>
  {!valid?<p>Module unavailable.</p>:query.isLoading?<p role="status">Loading module…</p>:query.isError?<p role="alert">Unable to load module. <button type="button" onClick={()=>query.refetch()} className="underline">Retry</button></p>:!module?<p>This module is unavailable or unpublished.</p>:<article className="space-y-5">
   <div className="border-b border-border pb-4"><p className="text-sm font-semibold text-primary mb-2">{module.category} · Module {module.position}</p><h1 className="text-2xl sm:text-3xl font-heading font-bold">{module.title}</h1><p className="mt-2 text-sm text-muted-foreground">{module.sessions} training {module.sessions===1?'session':'sessions'}</p></div>
   {[{title:'Learning topics',icon:BookOpen,text:module.topics},{title:'Learning outcomes',icon:Target,text:module.outcomes},{title:'Practical assignment',icon:ClipboardCheck,text:module.practical_task}].map(section=><section key={section.title} className="space-y-2"><h2 className="font-heading text-lg font-semibold flex items-center gap-2"><section.icon size={18}/>{section.title}</h2><p className="text-base leading-[1.6] text-justify whitespace-pre-wrap break-words">{section.text}</p></section>)}
   <LessonReader key={module.id} moduleId={module.id}/>
   <PracticeQuiz key={module.id} moduleId={module.id}/>
   {resource&&<section><h2 className="font-heading text-lg font-semibold mb-2">Learning resource</h2><a className="inline-flex items-center gap-2 font-semibold text-primary underline" href={resource} target="_blank" rel="noopener noreferrer">Open resource <ExternalLink size={16}/></a></section>}
   {module.category==='Digital Skills'&&<Link to={user?'/dashboard?tab=learning':'/login'} className="btn-accent inline-flex items-center gap-2"><ClipboardCheck size={16}/>{user?'Go to my learning':'Sign in to submit assignments'}</Link>}
  </article>}
 </main><Footer/></div>;
}

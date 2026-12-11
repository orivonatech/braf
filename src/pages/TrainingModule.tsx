import {useEffect} from 'react';
import PracticeQuiz from '@/components/learning/PracticeQuiz';
import LessonReader from '@/components/learning/LessonReader';
import EnrollmentPanel from '@/components/learning/EnrollmentPanel';
import {useLearningAccess} from '@/hooks/useLearningAccess';
import {useParams,Link} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {Helmet} from 'react-helmet-async';
import {ArrowLeft,Target,ClipboardCheck,ExternalLink} from 'lucide-react';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import {supabase} from '@/integrations/supabase/client';
import {isProgramArticleId,programLink,resolveProgramCategory} from '@/lib/programLinks';
import {modulesKey,modulePath} from '@/hooks/useTrainingModules';
import {safeProjectUrl} from '@/lib/projectPortfolio';
function PrivateModule({id,category,isAdmin,userId}:{id:string;category:string;isAdmin:boolean;userId:string}){
 const query=useQuery({queryKey:[...modulesKey,'detail',userId,id],queryFn:async()=>{
  const {data,error}=await supabase.from('training_modules').select('*').eq('id',id).eq('category',category).eq('status','published').maybeSingle();
  if(error)throw error;return data;
 },staleTime:0,gcTime:0,retry:false});
 if(query.isLoading)return <p role="status" className="text-sm">Loading your module…</p>;
 if(query.isError)return <p role="alert" className="text-sm">Unable to load module. <button onClick={()=>query.refetch()} className="underline">Retry</button></p>;
 const module=query.data;
 if(!module)return <p role="alert">Your learning access could not be verified, or this module is unavailable.</p>;
 const resource=safeProjectUrl(module.resource_url);
 return <div className="space-y-5">
  {isAdmin&&<p className="text-xs text-muted-foreground">Administrator preview</p>}
  <LessonReader moduleId={module.id}/>
  <PracticeQuiz moduleId={module.id}/>
  {resource&&<section><h2 className="font-heading text-lg font-semibold mb-2">Learning resource</h2><a className="inline-flex items-center gap-2 font-semibold text-primary underline" href={resource} target="_blank" rel="noopener noreferrer">Open resource <ExternalLink size={16}/></a></section>}
  <section className="rounded-lg border border-border bg-card p-4 space-y-3"><h2 className="font-heading text-lg font-semibold flex items-center gap-2"><ClipboardCheck size={18}/>Module assignment</h2><p className="text-base leading-relaxed whitespace-pre-wrap break-words">{module.practical_task}</p><Link to={isAdmin?'/dashboard?tab=platform&section=modules':'/dashboard?tab=learning'} className="btn-accent inline-flex items-center gap-2">{isAdmin?'Manage training modules':'Go to my learning'}</Link></section>
 </div>;
}
export default function TrainingModule(){
 const {id}=useParams(),valid=isProgramArticleId(id);
 const query=useQuery({queryKey:[...modulesKey,'public-detail',id],enabled:valid,queryFn:async()=>{
  const {data,error}=await supabase.from('training_module_catalog').select('*').eq('id',id!).maybeSingle();if(error)throw error;return data;
 },staleTime:0,retry:false});
 const module=query.data,category=resolveProgramCategory(module?.category??null),access=useLearningAccess(module?.category??'Digital Skills');
 const back=category==='all'?'/programs':programLink(category);
 useEffect(()=>{window.scrollTo(0,0);},[id]);
 return <div className="min-h-screen flex flex-col bg-background"><Navbar/><Helmet><title>{module?module.title+' | BRAF Ltd':'Training module | BRAF Ltd'}</title>{module&&<link rel="canonical" href={'https://braf.vercel.app'+modulePath(module.id)}/>}</Helmet>
 <main className="flex-1 w-full max-w-[900px] mx-auto px-4 sm:px-6 pt-20 pb-10">
  <Link to={back} className="inline-flex items-center gap-2 text-sm text-primary font-medium mb-4"><ArrowLeft size={16}/>Back to {module?.category??'programs'}</Link>
  {!valid?<p>Module unavailable.</p>:query.isLoading?<p role="status">Loading module…</p>:query.isError?<p role="alert">Unable to load module. <button onClick={()=>query.refetch()} className="underline">Retry</button></p>:!module?<p>This module is unavailable or unpublished.</p>:<article className="space-y-5">
   <header className="border-b border-border pb-4"><p className="text-sm font-semibold text-primary mb-2">{module.category} · Module {module.position}</p><h1 className="text-2xl sm:text-3xl font-heading font-bold">{module.title}</h1><p className="mt-2 text-sm text-muted-foreground">{module.sessions} training {module.sessions===1?'session':'sessions'}</p></header>
   <section className="space-y-2"><h2 className="font-heading text-lg font-semibold flex items-center gap-2"><Target size={18}/>What you will learn</h2><p className="text-base leading-relaxed break-words">{module.outcomes}</p></section>
   {access.allowed&&access.user?<PrivateModule key={access.user.id+':'+module.id} id={module.id} category={module.category} isAdmin={access.isAdmin} userId={access.user.id}/>:<EnrollmentPanel key={module.category+':'+(access.user?.id??'guest')} category={module.category} access={access}/>}
  </article>}
 </main><Footer/></div>;
}

import PublicSeo from '@/components/landing/PublicSeo';
import SharePage from '@/components/landing/SharePage';
import {useEffect} from 'react';
import EnrollmentPanel from '@/components/learning/EnrollmentPanel';
import {useLearningAccess} from '@/hooks/useLearningAccess';
import {useParams,Link,Navigate} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {ArrowLeft,Target,BookOpen} from 'lucide-react';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import {supabase} from '@/integrations/supabase/client';
import {isProgramArticleId,programLink,resolveProgramCategory,isTalentCategory} from '@/lib/programLinks';
import {modulesKey,modulePath,studyPath} from '@/hooks/useTrainingModules';
export default function TrainingModule(){
 const {id}=useParams(),valid=isProgramArticleId(id);
 const query=useQuery({queryKey:[...modulesKey,'public-detail',id],enabled:valid,queryFn:async()=>{
  const {data,error}=await supabase.from('training_module_catalog').select('*').eq('id',id!).maybeSingle();if(error)throw error;return data;
 },staleTime:0,retry:false});
 const module=query.data,category=resolveProgramCategory(module?.category??null),access=useLearningAccess(module?.category??'Digital Skills');
 const back=category==='all'?'/programs':programLink(category);
 useEffect(()=>{window.scrollTo(0,0);},[id]);
 if(isTalentCategory(category))return <Navigate to={programLink(category)} replace/>;
 return <div className="min-h-screen flex flex-col bg-background"><Navbar/><PublicSeo title={module?module.title+' Training in Rwanda | BRAF Ltd':'Training module | BRAF Ltd'} description={module?.outcomes?.slice(0,160)??'Explore BRAF training modules.'} path={modulePath(id??'')} noindex={!module||query.isError}/>
 <main className="public-motion public-page-entry flex-1 public-reading-shell public-inner-page pb-6 sm:pb-8">
  <Link to={back} className="inline-flex items-center gap-2 text-sm text-primary font-medium mb-3"><ArrowLeft size={16}/>Back to {module?.category??'programs'}</Link>
  {!valid?<p>Module unavailable.</p>:query.isLoading?<p role="status">Loading module…</p>:query.isError?<p role="alert">Unable to load module. <button onClick={()=>query.refetch()} className="underline">Retry</button></p>:!module?<p>This module is unavailable or unpublished.</p>:<article className="space-y-4">
   <header className="rounded-xl bg-primary text-primary-foreground p-5 sm:p-8"><div className="rounded-lg bg-white/15 p-3 w-fit mb-4"><BookOpen size={28}/></div><p className="text-sm font-semibold mb-2">{module.category} · Module {module.position}</p><h1 className="text-2xl sm:text-3xl font-heading font-bold break-words">{module.title}</h1><p className="mt-3 text-sm opacity-90">{module.sessions} training {module.sessions===1?'session':'sessions'}</p></header>
   <section className="rounded-xl border bg-card p-5 sm:p-6 space-y-3"><h2 className="font-heading text-lg font-semibold flex items-center gap-2"><Target size={18}/>What you will learn</h2><p className="text-base leading-relaxed break-words public-prose">{module.outcomes}</p></section>
   <SharePage title={module.title+' | BRAF Ltd'} path={modulePath(module.id)}/>{access.allowed&&access.user?<section className="rounded-lg border border-border bg-card p-4 space-y-3"><h2 className="font-heading font-semibold text-lg">{access.isAdmin?'Administrator preview':'Your enrollment is active'}</h2><p className="text-sm text-muted-foreground">Study in the dedicated learning workspace.</p><Link to={studyPath(module.id)} className="btn-accent inline-flex items-center gap-2"><BookOpen size={18}/>{access.isAdmin?'Preview learning':'Continue learning'}</Link></section>:<EnrollmentPanel key={module.category+':'+(access.user?.id??'guest')} category={module.category} access={access}/>}
  </article>}
 </main><Footer/></div>;
}

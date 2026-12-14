import {lazy,Suspense} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {useAuth} from '@/hooks/useAuth';
import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import {Helmet} from 'react-helmet-async';
import {LayoutDashboard,Globe,GraduationCap,Users,Wallet,Award,ClipboardCheck,LogOut,ExternalLink} from 'lucide-react';
import {adminGroups,adminSection,adminPath} from '@/lib/workspaceRoutes';
import WebsiteVisitCounter from '@/components/landing/WebsiteVisitCounter';
const TrafficAnalytics=lazy(()=>import('@/components/admin/TrafficAnalytics'));
const ContentManager=lazy(()=>import('@/components/admin/ContentManager'));
const UserManager=lazy(()=>import('@/components/admin/UserManager'));
const ProgramManager=lazy(()=>import('@/components/admin/ProgramManager'));
const TrainingModuleManager=lazy(()=>import('@/components/admin/TrainingModuleManager'));
const TrainingSubmissionManager=lazy(()=>import('@/components/admin/TrainingSubmissionManager'));
const EnrollmentManager=lazy(()=>import('@/components/admin/EnrollmentManager'));
const FinanceRegister=lazy(()=>import('@/components/admin/FinanceRegister'));
const CertificateRegister=lazy(()=>import('@/components/admin/CertificateRegister'));
const WebsiteEditor=lazy(()=>import('@/components/admin/PlatformManager').then(m=>({default:m.WebsiteEditor})));
const ProjectManager=lazy(()=>import('@/components/admin/PlatformManager').then(m=>({default:m.ProjectManager})));
const AssessmentManager=lazy(()=>import('@/components/admin/PlatformManager').then(m=>({default:m.AssessmentManager})));
const icons=[LayoutDashboard,Globe,GraduationCap,Users,Wallet,Award,ClipboardCheck];
function Overview(){
 const {user}=useAuth();
 const q=useQuery({queryKey:['braf-admin-overview',user?.id],enabled:!!user?.id,queryFn:async()=>{
  const rows=await Promise.all([
   supabase.from('profiles').select('user_id',{head:true,count:'exact'}).eq('status','pending'),
   supabase.from('training_enrollments').select('user_id',{head:true,count:'exact'}).eq('status','pending'),
   supabase.from('training_submissions').select('id',{head:true,count:'exact'}).eq('status','submitted'),
   supabase.from('training_certificates').select('id',{head:true,count:'exact'}).is('revoked_at',null)
  ]);
  for(const row of rows)if(row.error)throw row.error;
  return rows.map(row=>row.count??0);
 },retry:false,staleTime:0,gcTime:0});
 const items=[{label:'Accounts awaiting approval',section:'users',icon:Users},{label:'Enrollment requests',section:'enrollments',icon:GraduationCap},{label:'Assignments awaiting review',section:'submissions',icon:ClipboardCheck},{label:'Active certificates',section:'certificates',icon:Award}];
 return <section className="space-y-4"><h2 className="text-xl font-heading font-bold">Administration overview</h2>{q.isError&&<p role="alert" className="text-sm">Unable to load overview counts. <button onClick={()=>q.refetch()} className="underline">Retry</button></p>}<div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">{items.map((item,i)=><Link to={adminPath(item.section)} key={item.section} className="rounded-lg border bg-card p-4 space-y-2 hover:border-primary focus-visible:ring-2 focus-visible:ring-primary"><span className="inline-flex size-9 rounded-md bg-primary/10 text-primary items-center justify-center"><item.icon size={20} aria-hidden="true"/></span><p className="text-2xl font-bold tabular-nums">{q.isSuccess?q.data[i]:'—'}</p><p className="text-sm text-muted-foreground">{item.label}</p></Link>)}</div><WebsiteVisitCounter admin/><TrafficAnalytics/><div className="rounded-lg border bg-card p-4"><h3 className="font-semibold mb-2">Manage BRAF</h3><p className="text-sm text-muted-foreground">Use the sections above to update the public website, manage training, review members and payments, and issue completion certificates.</p></div></section>;
}
export default function AdminDashboard(){
 const {signOut}=useAuth(),[params]=useSearchParams();
 const section=adminSection(params.get('section')),group=adminGroups.find(g=>g.sections.some(s=>s.id===section))??adminGroups[0];
 const label=group.sections.find(s=>s.id===section)?.label??group.label;
 const content=section==='overview'?<Overview/>:section==='website'?<WebsiteEditor/>:section==='articles'?<ContentManager/>:section==='projects'?<ProjectManager/>:section==='programs'?<ProgramManager key="programs"/>:section==='modules'?<TrainingModuleManager/>:section==='submissions'?<TrainingSubmissionManager/>:section==='users'?<UserManager/>:section==='enrollments'?<EnrollmentManager/>:section==='pricing'?<ProgramManager key="pricing" pricingOnly/>:section==='payments'?<FinanceRegister/>:section==='certificates'?<CertificateRegister/>:<AssessmentManager/>;
 return <div className="min-h-screen bg-background workspace-compact braf-admin"><Helmet><title>Administrator | BRAF Ltd</title><meta name="robots" content="noindex,nofollow"/></Helmet>
 <header className="brand-chrome sticky top-0 z-40 border-b border-white/15"><div className="max-w-screen-2xl mx-auto px-3 sm:px-4 py-2 flex flex-wrap gap-2 items-center justify-between"><Link to="/admin" className="font-heading font-bold text-white"><span className="text-accent">B</span>RAF Admin</Link><div className="flex items-center gap-3"><Link to="/" className="text-xs sm:text-sm text-white inline-flex gap-1 items-center">Public website <ExternalLink size={14}/></Link><button onClick={signOut} title="Sign out" aria-label="Sign out" className="text-white p-2"><LogOut size={18}/></button></div><nav aria-label="Administrator workspaces" className="w-full overflow-x-auto flex gap-1 pb-1">{adminGroups.map((g,i)=>{const Icon=icons[i];return <Link key={g.id} to={adminPath(g.sections[0].id)} aria-current={group.id===g.id?'page':undefined} className={'shrink-0 inline-flex gap-1.5 items-center px-3 py-2 rounded-md text-sm font-semibold '+(g.id===group.id?'bg-accent text-accent-foreground':'text-white hover:bg-white/10')}><Icon size={16}/>{g.label}</Link>})}</nav></div></header>
 <main className="max-w-screen-2xl mx-auto px-3 sm:px-4 py-4 space-y-3 min-w-0"><div className="flex flex-wrap items-center justify-between gap-2 border-l-[3px] border-accent pl-3 py-1"><h1 className="font-heading text-xl font-bold">{group.label}{group.sections.length>1?' / '+label:''}</h1><span className="text-xs text-muted-foreground">Administrator</span></div>{group.sections.length>1&&<nav aria-label={group.label+' sections'} className="flex flex-wrap gap-2 border-b border-border pb-3">{group.sections.map(s=><Link key={s.id} to={adminPath(s.id)} aria-current={s.id===section?'page':undefined} className={'rounded-md px-3 py-2 text-sm font-medium border '+(s.id===section?'bg-accent text-accent-foreground border-accent':'bg-card border-border hover:bg-muted')}>{s.label}</Link>)}</nav>}<div key={section} className="min-w-0"><Suspense fallback={<p role="status" className="text-sm text-muted-foreground py-3">Opening section…</p>}>{content}</Suspense></div></main>
 </div>;
}

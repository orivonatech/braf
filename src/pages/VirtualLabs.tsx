import {useEffect,useState} from 'react';
import '@/components/learning/learning-layout.css';
import {Link,useParams} from 'react-router-dom';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import PublicSeo from '@/components/landing/PublicSeo';
import VirtualExperiment from '@/components/learning/VirtualExperiments';
import {findLab,type VirtualLab} from '@/lib/virtualLabs';
import {ArrowLeft,Atom,CheckCircle2} from 'lucide-react';

import LabDirectory from '@/components/learning/LabDirectory';

function Assessment({lab}:{lab:VirtualLab}){
 const [answers,setAnswers]=useState<Record<number,number>>({}),[submitted,setSubmitted]=useState(false);
 const score=lab.questions.filter((q,i)=>answers[i]===q[2]).length;
 return <section className="space-y-3"><p className="text-sm text-muted-foreground">Practice assessment only. Results are not saved or added to your course grade.</p>{lab.questions.map(([question,options,correct,why],i)=><fieldset key={question} className="rounded-lg border bg-card p-4 space-y-2"><legend className="font-semibold text-sm px-1">{i+1}. {question}</legend>{options.map((option,j)=><label key={option} className="flex items-center gap-2 min-h-11 rounded-md border px-3 py-2 text-sm"><input type="radio" name={'question-'+i} checked={answers[i]===j} disabled={submitted} onChange={()=>setAnswers(a=>({...a,[i]:j}))}/>{option}</label>)}{submitted&&<p className="text-sm" role="status">{answers[i]===correct?'Correct. ':'Correct answer: '+options[correct]+'. '}{why}</p>}</fieldset>)}{submitted?<><div className="rounded-lg border p-4 font-semibold" role="status">Score: {score} / {lab.questions.length}</div><button type="button" className="btn-accent min-h-11" onClick={()=>{setAnswers({});setSubmitted(false);}}>Try again</button></>:<button type="button" disabled={Object.keys(answers).length!==lab.questions.length} className="btn-accent min-h-11 disabled:opacity-50" onClick={()=>setSubmitted(true)}>Check answers</button>}</section>;
}
export default function VirtualLabs({assessment=false}:{assessment?:boolean}){
 const {slug}=useParams(),lab=findLab(slug);
 useEffect(()=>{window.scrollTo(0,0);},[slug,assessment]);
 const title=lab?lab.title+(assessment?' — practice assessment':''):'Interactive learning laboratories';
 return <div className="min-h-screen flex flex-col bg-background"><PublicSeo title={title+' | BRAF Ltd'} description={lab?.description??'Explore BRAF interactive STEM and digital skills laboratories.'} path={slug?'/labs/'+slug+(assessment?'/assessment':''):'/labs'} noindex/><Navbar/><main id="main-content" tabIndex={-1} data-subject="computer" className={"braf-learning public-inner-page flex-1 w-full mx-auto px-4 sm:px-6 pb-6 space-y-3 "+(assessment?"max-w-[800px]":"max-w-6xl")}><Link to={lab?assessment?'/labs/'+lab.slug:'/labs':'/#stem-projects'} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft size={16} aria-hidden="true"/>{lab?assessment?'Back to experiment':'All laboratories':'STEM projects'}</Link>{slug&&!lab?<p role="alert">Laboratory not found.</p>:<><header className={lab?"learning-header space-y-2":"space-y-1.5 pb-2"}><p className="text-xs uppercase tracking-wider font-semibold text-primary">{lab?.category??'STEM · Digital Skills'}</p><h1 className="font-heading text-xl sm:text-2xl font-bold">{title}</h1><p className="text-sm text-muted-foreground">{lab?.description??'Learn by experimenting. Choose a laboratory to explore a working model and complete a separate practice assessment.'}</p></header>{lab?assessment?<Assessment key={lab.slug} lab={lab}/>:<><div className="learning-context"><div data-testid="virtual-lab-layout" className="learning-pair"><section className="learning-card"><h2 className="learning-bar"><Atom size={17} aria-hidden="true"/>Working principle</h2><div className="learning-card-body space-y-2"><p className="text-sm leading-relaxed">{lab.theory}</p><h3 className="font-heading font-semibold text-sm">Practical activity</h3><p className="text-sm leading-relaxed">{lab.task}</p></div></section><section className="learning-card"><h2 className="learning-bar">Interactive experiment</h2><div className="learning-card-body"><VirtualExperiment key={lab.slug} slug={lab.slug}/></div></section></div></div><Link className="btn-accent inline-flex min-h-11 items-center gap-2" to={'/labs/'+lab.slug+'/assessment'}><CheckCircle2 size={18} aria-hidden="true"/>Open practice assessment</Link></>:<LabDirectory/>}</>}</main><Footer/></div>;
}

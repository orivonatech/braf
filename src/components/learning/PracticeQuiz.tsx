import {useWorkshopReview,type ReviewStore} from '@/hooks/useWorkshopReview';
import {draftKey,useQuizDraft} from '@/hooks/useLearningDraft';
import type {Tables} from '@/integrations/supabase/types';
import {useAuth} from '@/hooks/useAuth';
import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import {quizResults} from '@/lib/practiceQuiz';
import {ClipboardCheck,ChevronLeft,ChevronRight,RotateCcw} from 'lucide-react';
export const practiceQuestionsKey=['braf-practice-questions'] as const;
export default function PracticeQuiz({moduleId,preview=false,review}:{moduleId:string;preview?:boolean;review?:ReviewStore}){
 const {user}=useAuth();
 const query=useQuery({queryKey:[...practiceQuestionsKey,user?.id,moduleId],enabled:!!user?.id,queryFn:async()=>{const {data,error}=await supabase.from('training_practice_questions').select('*').eq('module_id',moduleId).eq('status','published').order('position');if(error)throw error;return data??[];},staleTime:0,gcTime:0,retry:false});
 if(query.isLoading)return <p role="status" className="text-sm text-muted-foreground">Loading practice quiz…</p>;
 if(query.isError)return <p role="alert" className="text-sm">Unable to load practice quiz. <button onClick={()=>query.refetch()} className="underline">Retry</button></p>;
 const questions=query.data??[];
 if(!questions.length)return <p>No published practice questions yet.</p>;
 const key=draftKey(preview?undefined:user?.id,moduleId,'published-quiz',questions.map(q=>[q.id,q.question,q.options,q.correct_index,q.explanation]));
 return <QuizAttempt key={key??'preview'} questions={questions} storageKey={key} review={preview?undefined:review}/>;
}
function QuizAttempt({questions,storageKey,review}:{questions:Tables<'training_practice_questions'>[];storageKey:string|null;review?:ReviewStore}){
 const {started,setStarted,index,setIndex,answers,setAnswers,finished,setFinished,storageFailed,canSave}=useQuizDraft(storageKey,Object.fromEntries(questions.map(q=>[q.id,q.options.length])));
 const {reviewed,mark,saving}=useWorkshopReview(review,'managed-quiz',[questions.map(q=>[q.id,q.question,q.options,q.correct_index,q.explanation])]);
 const result=quizResults(questions,answers),i=Math.min(index,questions.length-1),q=questions[i];
 function reset(){setAnswers({});setIndex(0);setFinished(false);setStarted(true);}
 return <section id="practice-quiz" className="rounded-xl border border-border bg-card p-4 sm:p-7 space-y-5 scroll-mt-24" aria-label="Module practice quiz">
  <div className="flex items-center gap-2"><span className="rounded-lg bg-primary/10 text-primary p-3"><ClipboardCheck size={24}/></span><h2 className="font-heading font-bold text-xl">Practice quiz</h2></div>
  <p className="text-sm text-muted-foreground">{questions.length} multiple-choice questions. Each has one correct answer. This is a self-study quiz: results are not saved as official grades and do not change module completion. Your practice completion can be saved to your account.</p>
  <p role="status" className="text-xs text-muted-foreground">{storageFailed?'Unable to keep answers on this device. Keep this page open.':canSave?'Practice answers are kept in this browser tab, including after refresh.':'Practice answers are temporary in preview.'}</p>
  {!started?<button type="button" className="btn-accent" onClick={reset}>Start practice quiz</button>:finished?<div className="space-y-4">
   <div role="status" className="rounded-xl border border-primary/20 bg-primary/5 p-5 flex flex-wrap items-center gap-5"><div className="relative w-28 h-28 shrink-0"><svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8" className="text-primary/10"/><circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" pathLength="100" strokeDasharray={result.percent+' 100'} className="text-primary"/></svg><span className="absolute inset-0 grid place-items-center font-heading font-bold text-2xl tabular-nums">{result.percent}%</span></div><div><p className="font-heading font-semibold text-lg">Practice result</p><p className="text-sm">{result.correct} of {result.total} correct · {result.total-result.answered} unanswered</p></div></div>
   <div><h3 className="font-semibold mb-2">Results by topic</h3><div className="grid sm:grid-cols-2 gap-2">{Object.entries(result.topics).map(([topic,r])=><div className="border rounded-lg p-3 text-sm space-y-2" key={topic}><div className="flex justify-between gap-2"><span>{topic}</span><strong>{r.correct}/{r.total}</strong></div><progress className="w-full h-2 accent-primary" max={r.total} value={r.correct} aria-label={topic+' correct answers'}/></div>)}</div></div>
   <h3 className="font-semibold">Review answers</h3><div className="space-y-2">{questions.map((row,n)=><details key={row.id} className="border rounded-lg p-3"><summary className="cursor-pointer text-sm font-medium">{n+1}. {row.question} · {answers[row.id]===row.correct_index?'Correct':answers[row.id]===undefined?'Unanswered':'Incorrect'}</summary><div className="mt-3 space-y-2 text-sm"><p>Your answer: {row.options[answers[row.id]]??'Not answered'}</p><p className="font-semibold">Correct answer: {row.options[row.correct_index]}</p><p>{row.explanation}</p></div></details>)}</div>
   {review&&<div className="flex items-center gap-2">{reviewed[0]?<p className="text-sm text-green-700">Practice completion saved.</p>:<button type="button" disabled={saving} onClick={()=>void mark(0)} className="border rounded-lg px-3 min-h-11 text-sm font-semibold">{saving?'Saving…':'Save practice completion'}</button>}</div>}<button onClick={reset} className="btn-accent inline-flex gap-2 items-center"><RotateCcw size={16}/>Try again</button>
  </div>:<>
   <div className="space-y-1"><div className="flex justify-between text-sm gap-2"><span>Question {i+1} of {questions.length}</span><span>{result.answered} answered</span></div><progress max={questions.length} value={result.answered} aria-label="Questions answered" className="w-full h-2 accent-primary"/></div>
   <fieldset key={q.id} className="space-y-2 min-w-0"><legend className="text-base font-semibold mb-3 break-words">{q.question}</legend><p className="text-xs text-muted-foreground">{q.topic}</p>{q.options.map((option,n)=><label key={n} className={'flex items-start gap-3 border rounded-lg p-4 min-h-12 text-sm cursor-pointer focus-within:ring-2 focus-within:ring-primary '+(answers[q.id]===n?'border-primary bg-primary/5 ring-1 ring-primary':'border-border')}><input type="radio" name={'question-'+q.id} checked={answers[q.id]===n} onChange={()=>setAnswers(old=>({...old,[q.id]:n}))} className="mt-1 accent-primary"/><span className="min-w-0 break-words">{String.fromCharCode(65+n)}. {option}</span></label>)}</fieldset>
   <div className="flex flex-wrap items-center justify-between gap-2"><button type="button" onClick={()=>setIndex(i-1)} disabled={i===0} className="border rounded-lg px-3 min-h-10 flex items-center gap-1 text-sm disabled:opacity-40"><ChevronLeft size={16}/>Previous</button><button type="button" onClick={()=>setIndex(i+1)} disabled={i===questions.length-1} className="border rounded-lg px-3 min-h-10 flex items-center gap-1 text-sm disabled:opacity-40">Next<ChevronRight size={16}/></button></div>
   <div aria-label="Jump to question" className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">{questions.map((row,n)=><button key={row.id} type="button" title={'Question '+(n+1)+(answers[row.id]!==undefined?' answered':' unanswered')} aria-current={i===n?'step':undefined} aria-label={'Question '+(n+1)+(answers[row.id]!==undefined?' answered':' unanswered')} onClick={()=>setIndex(n)} className={'rounded-lg border min-h-11 text-xs tabular-nums '+(i===n?'border-primary ring-1 ring-primary font-bold':'border-border')+(answers[row.id]!==undefined?' bg-primary/10 text-primary':' bg-background')}>{n+1}</button>)}</div>
   <button className="btn-accent" type="button" onClick={()=>{if(result.answered===questions.length||window.confirm('Finish with '+(questions.length-result.answered)+' unanswered questions?')){setFinished(true);if(review)void mark(0);}}}>Finish and review answers</button>
  </>}
 </section>;
}

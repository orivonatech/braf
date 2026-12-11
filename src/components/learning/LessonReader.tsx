import {useState} from 'react';
import LessonText from '@/components/learning/LessonText';
import {worksheetText} from '@/lib/lessonContent';
import {BookOpen,ChevronLeft,ChevronRight,Target,ClipboardCheck,Lightbulb,Download} from 'lucide-react';
import {useTrainingLessons} from '@/hooks/useTrainingLessons';
export default function LessonReader({moduleId}:{moduleId:string}){
 const query=useTrainingLessons(moduleId);
 const [selected,setSelected]=useState<string|null>(null);
 if(query.isLoading)return <p role="status" className="text-sm py-4">Loading lessons…</p>;
 if(query.isError)return <p role="alert" className="text-sm py-4">Unable to load lessons. <button type="button" className="underline" onClick={()=>query.refetch()}>Retry</button></p>;
 const lessons=query.data??[];
 if(!lessons.length)return <p className="text-sm text-muted-foreground">Lessons have not been published for this module yet.</p>;
 const index=Math.max(0,lessons.findIndex(l=>l.id===selected)),lesson=lessons[index];
 function go(i:number){if(i>=0&&i<lessons.length){setSelected(lessons[i].id);document.getElementById('lesson-content')?.scrollIntoView({block:'start'});}}
 return <section id="learning-lessons" aria-label="Learning lessons" className="space-y-4 scroll-mt-24">
  <div className="flex flex-wrap justify-between items-center gap-2"><h2 className="font-heading font-bold text-xl flex items-center gap-2"><BookOpen size={20}/>Learning lessons</h2><span className="text-sm text-muted-foreground">{lessons.length} {lessons.length===1?'lesson':'lessons'}</span></div>
  <div role="group" aria-label="Choose a lesson" className="rounded-lg border border-border bg-card divide-y divide-border">
   {lessons.map((l,i)=><button type="button" key={l.id} aria-current={index===i?'step':undefined} onClick={()=>go(i)} className={'flex w-full items-center gap-3 p-3 text-left text-sm first:rounded-t-lg last:rounded-b-lg hover:bg-muted/20 '+(index===i?'bg-muted/50 font-semibold':'')}>
    <span className="w-7 h-7 rounded-md grid place-items-center bg-background border border-border shrink-0 tabular-nums">{l.position}</span><span className="flex-1 min-w-0 break-words">{l.title}</span><ChevronRight size={16}/>
   </button>)}
  </div>
  <article id="lesson-content" key={lesson.id} className="rounded-lg border border-border bg-card p-4 sm:p-5 space-y-4 scroll-mt-24">
   <header className="border-b border-border pb-3"><p className="text-xs font-semibold text-muted-foreground mb-1">Lesson {index+1} of {lessons.length}</p><h3 className="font-heading font-bold text-xl break-words">{lesson.title}</h3></header>
   <section><h4 className="text-sm font-semibold flex items-center gap-2 mb-2"><Target size={16}/>Learning objective</h4><p className="leading-[1.6] text-sm break-words">{lesson.objective}</p></section>
   <section><h4 className="font-semibold text-base mb-2">Study notes</h4><LessonText text={lesson.lesson_body}/></section>
   <section className="border-t border-border pt-4"><h4 className="font-semibold flex gap-2 items-center mb-2"><ClipboardCheck size={18}/>Practice exercise</h4><LessonText text={lesson.practice}/><a href={"data:text/plain;charset=utf-8,"+encodeURIComponent(worksheetText(lesson))} download={"BRAF-Lesson-"+lesson.position+"-"+lesson.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").slice(0,80)+".txt"} className="mt-4 inline-flex gap-2 items-center text-sm font-semibold text-primary border border-border rounded-md px-3 min-h-11"><Download size={16}/>Download practice worksheet</a></section>
   <section className="rounded-lg border border-border bg-background p-3 space-y-2"><h4 className="font-semibold flex items-center gap-2 text-sm"><Lightbulb size={16}/>Check your understanding</h4><LessonText text={lesson.check_question}/><details><summary className="cursor-pointer text-sm font-semibold text-primary">Reveal answer</summary><div className="mt-2"><LessonText text={lesson.check_answer}/></div></details></section>
   <nav aria-label="Lesson navigation" className="flex items-center justify-between gap-2 border-t border-border pt-3"><button type="button" disabled={index===0} onClick={()=>go(index-1)} className="flex items-center gap-1 border rounded-md min-h-10 px-3 text-sm font-semibold disabled:opacity-40"><ChevronLeft size={16}/>Previous</button><button type="button" disabled={index===lessons.length-1} onClick={()=>go(index+1)} className="flex items-center gap-1 border rounded-md min-h-10 px-3 text-sm font-semibold disabled:opacity-40">Next lesson<ChevronRight size={16}/></button></nav>
  </article>
  <p className="text-xs text-muted-foreground">Self-check questions are for practice, not graded tests. Complete the module assignment in My learning for formal review.</p>
 </section>;
}

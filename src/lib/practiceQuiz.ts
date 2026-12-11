export type QuizQuestion={id:string;topic:string;correct_index:number;options:string[]};
export function quizResults(questions:QuizQuestion[],answers:Record<string,number>){
 const topics:Record<string,{total:number;correct:number}>=Object.create(null);
 let correct=0,answered=0;
 for(const q of questions){
  const result=topics[q.topic]??(topics[q.topic]={total:0,correct:0});result.total++;
  const answer=answers[q.id];
  if(Number.isInteger(answer)&&answer>=0&&answer<q.options.length){answered++;if(answer===q.correct_index){correct++;result.correct++;}}
 }
 return {total:questions.length,correct,answered,percent:questions.length?Math.round(correct/questions.length*100):0,topics};
}

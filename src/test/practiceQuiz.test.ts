import {describe,it,expect} from 'vitest';
import {quizResults} from '@/lib/practiceQuiz';
const questions=[{id:'a',topic:'Memory',correct_index:1,options:['ROM','RAM','SSD','DVD']},{id:'b',topic:'Devices',correct_index:0,options:['Mouse','Screen','Printer','Speaker']},{id:'c',topic:'Memory',correct_index:2,options:['a','b','c','d']}];
describe('practice quiz scoring',()=>{
 it('counts correct and unanswered without treating unanswered as correct',()=>{const r=quizResults(questions,{a:1,b:3});expect(r.correct).toBe(1);expect(r.answered).toBe(2);expect(r.percent).toBe(33);expect(r.topics.Memory).toEqual({total:2,correct:1});});
 it('rejects invalid answer indices and handles empty question lists',()=>{expect(quizResults(questions,{a:9,b:-1,c:NaN}).answered).toBe(0);expect(quizResults([],{}).percent).toBe(0);});
 it('returns full marks for all correct answers',()=>expect(quizResults(questions,{a:1,b:0,c:2}).percent).toBe(100));
});

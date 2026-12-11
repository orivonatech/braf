import {describe,it,expect} from 'vitest';
import {topicKey,studyCompletion} from '@/lib/studyPages';
describe('persistent topic keys',()=>{
 it('does not credit modified content',()=>{const step={id:'one',title:'Title',text:'Body'};expect(topicKey(step,'v1')).not.toBe(topicKey(step,'v2'));expect(topicKey(step)).toBe(topicKey({...step}));});
 it('counts only current topics',()=>expect(studyCompletion(['a','b','c'],new Set(['a','c','old']))).toEqual({total:3,count:2,percent:67}));
 it('does not divide by zero',()=>expect(studyCompletion([],new Set(['old'])).percent).toBe(0));
});

// @vitest-environment jsdom
import {describe,it,expect,beforeEach} from 'vitest';
import {act,renderHook} from '@testing-library/react';
import {draftKey,readDraft,writeDraft,clearDraft,boundedText,boundedInt,validAnswers,useQuizDraft,useLearningDraft} from './useLearningDraft';
beforeEach(()=>sessionStorage.clear());
describe('learning draft recovery',()=>{
 it('isolates account, module, activity and question revision',()=>{
  const a=draftKey('learner-a','m1','quiz',[1]);expect(a).not.toBeNull();
  for(const key of [draftKey('learner-b','m1','quiz',[1]),draftKey('learner-a','m2','quiz',[1]),draftKey('learner-a','m1','assignment',[1]),draftKey('learner-a','m1','quiz',[2])])expect(key).not.toBe(a);
  expect(draftKey(undefined,'m1','quiz',[1])).toBeNull();
 });
 it('rejects corrupt or stale answer data',()=>{
  const key='quiz';sessionStorage.setItem(key,'invalid json');expect(readDraft(key,{},validAnswers({'0':3}))).toEqual({});
  writeDraft(key,{'0':3});expect(readDraft(key,{},validAnswers({'0':3}))).toEqual({});
  writeDraft(key,{'old-question':0});expect(readDraft(key,{},validAnswers({'0':3}))).toEqual({});
  writeDraft(key,{'0':2});expect(readDraft(key,{},validAnswers({'0':3}))).toEqual({'0':2});
  expect(boundedInt(4)(-1)).toBe(false);
 });
 it('restores a quiz attempt after unmount and remount',()=>{
  const key=draftKey('a','m','quiz',[1,2]);const limits={'0':3,'1':3};
  const first=renderHook(()=>useQuizDraft(key,limits));
  act(()=>{first.result.current.setStarted(true);first.result.current.setAnswers(old=>({...old,0:2}));first.result.current.setAnswers(old=>({...old,1:1}));first.result.current.setIndex(1);first.result.current.setFinished(true);});
  first.unmount();
  const second=renderHook(()=>useQuizDraft(key,limits));expect(second.result.current.answers).toEqual({'0':2,'1':1});expect(second.result.current.index).toBe(1);expect(second.result.current.finished).toBe(true);
  act(()=>{second.result.current.setAnswers({});second.result.current.setIndex(0);second.result.current.setFinished(false);});second.unmount();
  const third=renderHook(()=>useQuizDraft(key,limits));expect(third.result.current.answers).toEqual({});expect(third.result.current.finished).toBe(false);
 });
 it('keeps assignment text until explicitly cleared',()=>{
  const key=draftKey('a','m','assignment','v1');const first=renderHook(()=>useLearningDraft(key,'',boundedText(20000)));
  act(()=>first.result.current[1]('My unfinished response'));first.unmount();
  const second=renderHook(()=>useLearningDraft(key,'',boundedText(20000)));expect(second.result.current[0]).toBe('My unfinished response');
  act(()=>second.result.current[3]());expect(sessionStorage.getItem(key!)).toBeNull();expect(second.result.current[0]).toBe('');
  expect(readDraft(key,'',boundedText(20000))).toBe('');clearDraft(key);
 });
 it('does not persist administrator preview',()=>{const first=renderHook(()=>useQuizDraft(null,{'0':3}));act(()=>first.result.current.setAnswers({'0':2}));expect(sessionStorage.length).toBe(0);expect(first.result.current.answers).toEqual({'0':2});});
});

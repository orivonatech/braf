import {describe,it,expect} from 'vitest';
import {managedQuizActivity,canonicalQuizActivity} from '@/lib/managedQuiz';
import {workshopReviewKey} from '@/hooks/useWorkshopReview';
describe('unified learning activities',()=>{
 it('uses existing quiz routes for the four migrated banks',()=>{
  for(const [module,id] of [['Microsoft Excel','excel-quiz'],['Microsoft PowerPoint','powerpoint-quiz'],['Google Workspace','workspace-quiz'],['Internet Skills','internet-quiz']])expect(managedQuizActivity(module,'Digital Skills')).toBe(id);
  expect(managedQuizActivity('Computer Fundamentals','Digital Skills')).toBe('quiz');
  expect(canonicalQuizActivity('computer-quiz','quiz')).toBe('quiz');
  expect(canonicalQuizActivity('quiz','excel-quiz')).toBe('excel-quiz');
  expect(canonicalQuizActivity('assignment','quiz')).toBe('assignment');
 });
 it('preserves stable review identities but distinguishes changed content',()=>{
  const k=workshopReviewKey('excel',1,['A']);
  expect(k).toBe(workshopReviewKey('excel',1,['A']));
  expect(k).not.toBe(workshopReviewKey('excel',1,['B']));
  expect(k).not.toBe(workshopReviewKey('excel',2,['A']));
  expect(k).not.toBe(workshopReviewKey('internet',1,['A']));
 });
});

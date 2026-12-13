import {describe,it,expect} from 'vitest';
import {enrollmentCourse,enrollmentPath,enrollmentParam,learningPath,courseAvailable} from '@/lib/enrollmentPricing';
describe('course-aware enrollment',()=>{
 it('preserves Digital Skills paths and Website Development destinations',()=>{
  expect(enrollmentPath('Digital Skills')).toBe('/enroll/digital-skills');
  expect(enrollmentPath('Website Development')).toBe('/enroll/website-development');
  expect(enrollmentParam('Website Development')).toBe('enroll=website-development');
  expect(learningPath('Website Development')).toBe('/dashboard?tab=learning&course=website-development');
  expect(learningPath('Digital Skills')).toBe('/dashboard?tab=learning');
 });
 it('rejects unknown course slugs and arbitrary redirects',()=>{
  expect(enrollmentCourse('website-development')).toBe('Website Development');
  expect(enrollmentCourse('https://example.com')).toBeNull();
  expect(enrollmentCourse('languages')).toBeNull();
 });
 it('requires all five published Website Development modules',()=>{
  expect(courseAvailable('Digital Skills',undefined)).toBe(true);
  expect(courseAvailable('Website Development',undefined)).toBe(false);
  expect(courseAvailable('Website Development',Array(5).fill({category:'Digital Skills'}))).toBe(false);
  expect(courseAvailable('Website Development',Array(4).fill({category:'Website Development'}))).toBe(false);
  expect(courseAvailable('Website Development',Array(5).fill({category:'Website Development'}))).toBe(true);
  expect(courseAvailable('Languages',Array(5).fill({category:'Languages'}))).toBe(false);
 });
});

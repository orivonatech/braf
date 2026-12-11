import {describe,it,expect,beforeEach} from 'vitest';
import {dailyToken,isPublicVisit,kigaliDay,trackingAllowed,visitorOptOutKey} from '@/lib/websiteVisits';
beforeEach(()=>localStorage.clear());
describe('privacy-aware website visit measurement',()=>{
 it('uses Rwanda calendar days',()=>expect(kigaliDay(new Date('2026-12-11T22:00:00Z'))).toBe('2026-12-12'));
 it('reuses a daily token and rotates the next day',()=>{
 const a=dailyToken(localStorage,'2026-12-11',()=> '11111111-1111-4111-8111-111111111111');
 expect(dailyToken(localStorage,'2026-12-11',()=> 'unused')).toEqual(a);
 expect(dailyToken(localStorage,'2026-12-12',()=> '22222222-2222-4222-8222-222222222222').token).not.toBe(a.token);
 });
 it('excludes private pages and honors opt-out and browser signals',()=>{
 expect(isPublicVisit('/')).toBe(true);expect(isPublicVisit('/programs/articles/123')).toBe(true);expect(isPublicVisit('/admin')).toBe(false);expect(isPublicVisit('/learn/123')).toBe(false);
 expect(trackingAllowed(localStorage,{doNotTrack:'1'})).toBe(false);
 expect(trackingAllowed(localStorage,{globalPrivacyControl:true})).toBe(false);
 localStorage.setItem(visitorOptOutKey,'1');expect(trackingAllowed(localStorage,{})).toBe(false);
 });
});

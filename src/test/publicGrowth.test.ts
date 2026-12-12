import {describe,it,expect} from 'vitest';
import {programPages} from '@/lib/publicSeo';
import {landingGroup,trafficSource,isPublicVisit} from '@/lib/websiteVisits';
describe('organic growth',()=>{
 it('has ten distinct canonical program pages',()=>{expect(programPages).toHaveLength(10);expect(new Set(programPages.map(p=>p.path)).size).toBe(10);});
 it('classifies public landings without saving arbitrary URLs',()=>{expect(landingGroup('/programs/digital-skills')).toBe('Digital Skills');expect(landingGroup('/programs','?category=Digital+Skills')).toBe('Digital Skills');expect(isPublicVisit('/resources/excel-budget')).toBe(true);expect(isPublicVisit('/learn/secret')).toBe(false);});
 it('whitelists referral categories',()=>{expect(trafficSource('?utm_source=whatsapp','')).toBe('WhatsApp');expect(trafficSource('','https://www.google.com/search?q=private')).toBe('Google');expect(trafficSource('?utm_source=private','https://google.com.evil.invalid/')).toBe('Other referral');});
});

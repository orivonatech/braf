import {describe,it,expect} from 'vitest';
import {configuredSiteOrigin,authRedirect} from '@/lib/siteOrigin';
import {signInMessage,emailRequestMessage} from '@/lib/authMessages';
describe('domain and account recovery',()=>{
 it('keeps the temporary origin and validates a future HTTPS origin',()=>{expect(configuredSiteOrigin()).toBe('https://braf.vercel.app');expect(authRedirect('/reset-password','https://example.org/')).toBe('https://example.org/reset-password');for(const url of ['http://example.org','https://example.org/path','https://name@example.org','https://example.org?x=y'])expect(()=>configuredSiteOrigin(url)).toThrow();});
 it('distinguishes email confirmation from wrong credentials and throttling',()=>{expect(signInMessage({code:'email_not_confirmed'})).toContain('not ready for sign-in');expect(signInMessage({code:'invalid_credentials'})).toContain('Invalid email or password');expect(signInMessage({status:429})).toContain('Too many attempts');expect(emailRequestMessage({status:429})).toContain('Too many email requests');expect(emailRequestMessage({status:400,code:'user_not_found'})).toBeNull();});
});

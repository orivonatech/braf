import {describe,it,expect} from 'vitest';
import {adminSection,adminPath,legacyAdminPath} from '@/lib/workspaceRoutes';
describe('workspace navigation',()=>{
 it('keeps existing admin bookmarks working',()=>{expect(legacyAdminPath('?tab=platform&section=modules')).toBe('/admin?section=modules');expect(legacyAdminPath('?tab=users')).toBe('/admin?section=users');expect(legacyAdminPath('?tab=content')).toBe('/admin?section=articles');});
 it('rejects unknown sections and external redirect targets',()=>{expect(adminSection('https://example.com')).toBe('overview');expect(adminPath('invalid')).toBe('/admin');});
 it('supports separate finance and certificate registries',()=>{expect(adminPath('payments')).toBe('/admin?section=payments');expect(adminPath('certificates')).toBe('/admin?section=certificates');});
});

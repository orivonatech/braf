// Vercel-only build: never inherit the old Lovable database from .env.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const config = JSON.parse(readFileSync(new URL('../config/braftalents-public.json',import.meta.url),'utf8'));
const expectedRef = 'ksxedubdqaitkfrsyjzn';
const expectedUrl = 'https://' + expectedRef + '.supabase.co';
const fail = (message) => { throw new Error(message); };
if (config.projectId !== expectedRef || config.url !== expectedUrl) fail('Unexpected BRAF production project');
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || config.publishableKey;
if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) fail('Use a Supabase publishable key, never a secret or service-role key');
if (process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_URL !== expectedUrl) fail('Vercel Supabase URL does not match Braftalents');
if (process.env.VITE_SUPABASE_PROJECT_ID && process.env.VITE_SUPABASE_PROJECT_ID !== expectedRef) fail('Vercel Supabase project ID does not match Braftalents');

async function readPublic(path) {
  const response = await fetch(expectedUrl + '/rest/v1/' + path, {
    headers: { apikey: key, Accept: 'application/json' },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) fail('Braftalents API preflight failed: HTTP ' + response.status);
  return response.json();
}
const settings = await readPublic('site_settings?select=id&id=eq.1&limit=1');
if (!Array.isArray(settings) || settings.length !== 1 || settings[0].id !== 1) fail('Website settings not initialized');
const projects = await readPublic('projects?select=id&status=eq.published&limit=0');
if (!Array.isArray(projects)) fail('Projects API unavailable');
const privateCheck = await fetch(expectedUrl + '/rest/v1/profiles?select=id&limit=0', {
  headers: { apikey: key, Accept: 'application/json' },
  signal: AbortSignal.timeout(15000),
});
if (![401,403].includes(privateCheck.status)) fail('Anonymous access to private profiles was not denied');
console.log('Braftalents API preflight passed (public endpoints and anonymous profile denial).');
const optimized=spawnSync(process.execPath,['scripts/optimize-assets.mjs'],{stdio:'inherit'});
if(optimized.error||optimized.status!==0)fail('Production image optimization failed');
const result = spawnSync('bun',['run','build'],{
  stdio:'inherit',
  shell:process.platform==='win32',
  env:{...process.env,VITE_SUPABASE_URL:expectedUrl,VITE_SUPABASE_PROJECT_ID:expectedRef,VITE_SUPABASE_PUBLISHABLE_KEY:key},
});
if (result.error) throw result.error;
if(result.status!==0)process.exit(result.status??1);
const seo=spawnSync('bun',['scripts/generate-public-seo.ts'],{stdio:'inherit',env:{...process.env,VITE_SUPABASE_PUBLISHABLE_KEY:key},shell:process.platform==='win32'});
if(seo.error)throw seo.error;
process.exit(seo.status??1);

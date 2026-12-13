// Read-only acceptance check of public Auth configuration; creates no users.
import {readFileSync} from 'node:fs';
const config=JSON.parse(readFileSync(new URL('../config/braftalents-public.json',import.meta.url),'utf8'));
if(config.projectId!=='ksxedubdqaitkfrsyjzn'||config.url!=='https://ksxedubdqaitkfrsyjzn.supabase.co')throw new Error('Unexpected production project');
const response=await fetch(config.url+'/auth/v1/settings',{headers:{apikey:config.publishableKey,Accept:'application/json'},signal:AbortSignal.timeout(15000)});
if(!response.ok)throw new Error('Auth settings check failed: HTTP '+response.status);
const settings=await response.json();
console.log('Production signup enabled:',settings.disable_signup===false);
console.log('Production email auto-confirmation enabled:',settings.mailer_autoconfirm===true);
if(settings.disable_signup!==false||settings.mailer_autoconfirm!==true||settings.external?.email!==true)throw new Error('Braftalents owner must enable email signup and disable Confirm email in Authentication > Providers > Email.');

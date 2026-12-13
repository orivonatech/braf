# Independent BRAF production deployment

Repository: orivonatech/braf, main only. Destination: dedicated Vercel project braf-independent (team orivonatech-2636). Never deploy BRAF into Green Boda.

The Vercel build command is node scripts/build-independent.mjs. It checks the new Braftalents API, confirms anonymous profile access is denied, and builds with the exact Braftalents URL. The committed config/braftalents-public.json contains only the intentionally browser-public publishable key, not a service-role key or database password. Vercel environment overrides are optional; an incorrect URL or non-publishable key fails the build. Ordinary Lovable builds are not redirected by this script.

## Owner steps if the connected Vercel app cannot create projects

1. In https://vercel.com/new, import orivonatech/braf in the intended team, name the project braf-independent, select Vite and main, and use the repository's vercel.json settings (install: bun install --frozen-lockfile; build: node scripts/build-independent.mjs; output: dist). Do not attach the existing public domain yet.
2. Alternatively use the authenticated local CLI from a clean checkout: npx vercel login; npx vercel link --scope orivonatech-2636 --project braf-independent. Confirm the exact team and project before deploying. If the project does not exist, create it in the dashboard. Then use npx vercel --prod --scope orivonatech-2636. Never link green-boda.
3. Verify the resulting Vercel URL, then configure Supabase Authentication URL Configuration with the exact HTTPS origin as Site URL and its /dashboard route as an allowed redirect. Do not add broad wildcard redirects.
4. Register or create the verified owner's account using Supabase Auth. An authorized database administrator must assign the admin role to that exact confirmed account; do not self-promote the first public signup. Disable Confirm email in Braftalents Authentication > Providers > Email; keep password recovery available and configure production SMTP if required. Do not use unverified email addresses to grant privileged roles.
5. Test login, admin approval, projects, assessments, site settings and mobile pages with dedicated test accounts. Confirm private drafts and member data are not accessible by other users.
6. Before any existing-domain cutover, export and verify source records, Auth users and media from the original Lovable project. Migrate them with an explicit reconciliation and backup plan. Do not run the archived migrations again on Braftalents or execute them on the original Lovable database. The new database starts without old accounts and records.

Only switch the existing public domain after data reconciliation and production business acceptance.

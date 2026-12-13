# BRAF Ltd — educational platform

Production: https://braf.vercel.app. Source: orivonatech/braf (main). BRAF supports youth talent development, public program information, free learning resources, Digital Skills training and interactive laboratories.

## Architecture

React 18, TypeScript, Vite, Tailwind, React Router, TanStack Query and Supabase. Public routes are separate from learner and administrator workspaces. The application uses the Braftalents database in production; never point a production build at Green Boda or a legacy preview database. Browser authorization is backed by database row-level security.

- Public: /, /programs, /programs/:slug, /talents, /resources, /resources/:slug, published articles and module catalog, /privacy, /terms.
- Account: /register, /login, /reset-password.
- Learner: /dashboard, /learn/:id, /enroll/digital-skills, authenticated laboratories and individual assessments, authorized certificate views.
- Admin: /admin and its section query parameter. Legacy administrator dashboard URLs are redirected by WorkspaceRoute.

## Development and verification

Use Node 22 and Bun 1.3.10, matching CI. Install with `bun install --frozen-lockfile`. Run `bun run dev`, `bun run test`, `bun run lint`, `bunx tsc --noEmit -p tsconfig.app.json`, and `bun run build`. Configure a dedicated test database when doing authenticated development. Never put a service-role key or database password into VITE_ variables.

Production build: `node scripts/build-independent.mjs`. This validates the intended public database configuration, checks anonymous profile denial, optimizes images, builds the app and generates SEO files. Run `node scripts/check-build-budget.mjs` after the production build. Install Chromium with `bunx playwright install chromium` and run `bunx playwright test`. Browser tests use a local production build and intercepted authentication fixtures; they do not create real learners. See [acceptance verification](docs/acceptance-verification.md).

## Source organization

- src/pages: routes and page composition.
- src/components/landing: public design and content.
- src/components/learning: study player components, simulations, quizzes and assessments.
- src/components/admin: management workspaces.
- src/hooks, src/lib: data access, state, pure helpers and curriculum data.
- src/test and e2e: automated tests.
- docs/independent-supabase: production migration and deployment history. Historical supabase/migrations do not by themselves establish the complete production schema; review the independent database documentation before rebuilding.

## Business rules

Digital Skills is the only currently enrollable online program. Other programs provide information. Talents do not require enrollment. Account approval and training enrollment approval are distinct. Official practical grades and certificates are enforced by the database; practice quiz scores are not official grades. Prices and payment instructions are managed by authorized administrators.

## Release acceptance

Check the exact commit, build, tests, database API and deployment status. Do not treat an automatic Vercel deployment as final acceptance before verification succeeds. Real authenticated learner acceptance, physical-device accessibility and performance testing, final legal documents and the official domain remain separate launch requirements. See [domain launch](docs/domain-launch.md).

Do not commit credentials, private learner data, browser sessions or test traces containing sensitive information.

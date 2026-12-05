# BRAF LTD WEBSITE

Here's your Lovable.dev-optimized prompt — written in the direct, imperative style that works best with Lovable's AI builder:

BRAF Ltd — Lovable.dev Build Prompt

Build a full-stack EdTech web application called BRAF Ltd — a youth talent detection, development, and deployment platform based in Kigali, Rwanda. The app must work as a marketing landing page, an interactive talent assessment tool, a user registration system, and an authenticated personal dashboard — all in one product.

TECH STACK
Use React + TypeScript for the frontend, Tailwind CSS for styling, Supabase for the database and authentication, React Router for navigation, Recharts for data visualizations, and Framer Motion for animations. Use Lucide React for icons and import Sora and DM Sans from Google Fonts.

DESIGN SYSTEM
Apply these CSS variables globally:
--primary: #1E3A8A
--secondary: #2563EB
--accent: #F59E0B
--bg: #F8FAFC
--surface: #FFFFFF
--text: #0F172A
--muted: #64748B
Use Sora for all headings and DM Sans for body text. Cards must have 16px border radius, box-shadow 0 4px 24px rgba(0,0,0,0.07), and 300ms hover transitions with a subtle lift effect. The UI must be fully responsive at 375px, 768px, and 1280px breakpoints.

SUPABASE SCHEMA
Create these tables:
profiles — id (uuid, FK to auth.users), full_name, age, gender, education_level, location, talent_category, phone, created_at
assessments — id, user_id (FK to profiles), potential_score (int), skill_score (int), consistency_score (int), market_value_score (int), tis_score (numeric), talent_tier (text), created_at
Enable Row Level Security on both tables. Users can only read and write their own rows.

ROUTES

/ — Public landing page (all marketing sections)
/register — Sign up form
/login — Sign in form
/dashboard — Protected route, redirect to /login if not authenticated


PAGE 1: LANDING PAGE (/)
Build a single long-scroll page with a sticky navbar and these sections in order:
Navbar: BRAF Ltd logo (wordmark with a gold accent dot on the "B"), nav links (Home, How It Works, Assessment, About, Contact), and a gold "Get Started" CTA button that routes to /register. Sticky on scroll with backdrop-filter: blur(12px) and a subtle border-bottom. Hamburger menu collapses nav on mobile.
Hero Section: Full-viewport-height section with an animated dark blue-to-secondary-blue mesh gradient background and floating abstract geometric shapes (circles and hexagons) animating slowly with CSS keyframes. Left side: headline "Discover and Develop Youth Talent Early" in Sora 56px bold white, subheadline "BRAF Ltd identifies, measures, and transforms raw potential into real-world skills and income opportunities." in DM Sans 18px muted white, then two buttons: "Start Talent Assessment" (gold, solid) and "Learn How It Works" (white, outlined ghost). Right side (desktop only): a floating mock talent score card showing a circular gauge at 78%, a "Emerging Talent" badge, and three mini stat rows — animate it floating up and down with a 4s ease-in-out loop. Fade all hero content in on load with staggered delays.
Problem Section: Dark background panel. Section heading: "The Talent Gap is Real". Three columns, each with a large emoji icon, a bold gold statistic, and a two-line description: (1) 72% — "of youth leave school without marketable skills"; (2) 53% — "youth unemployment rate in Sub-Saharan Africa"; (3) Millions — "of hidden talents go undetected and undeveloped every year." Animate counters counting up when the section scrolls into view using an Intersection Observer.
Solution Section — The BRAF Model: Section heading: "A Systematic Path from Potential to Placement". On desktop, render a horizontal 5-step stepper with connecting lines between steps. On mobile, render a vertical timeline. Steps: (1) Talent Identification, (2) Talent Assessment, (3) Talent Scoring — TIS, (4) Classification, (5) Deployment. Each step has a numbered circle (gold border, white fill), an icon, a bold title, and a one-line description. Hovering a step highlights it in gold.
Talent Assessment Tool: Section heading: "Assess Your Talent in 4 Dimensions". Render four labeled range sliders (0–100) with a live numeric display next to each label. The four dimensions are: Potential (tooltip: "How quickly do you learn and generate new ideas?"), Skill Level (tooltip: "How developed are your core skills in your field?"), Consistency (tooltip: "How regularly and reliably do you practice and show up?"), Market Value (tooltip: "How in-demand are your skills in today's job market?"). Below the sliders, calculate and display the Talent Index Score in real time using this formula: TIS = (Potential × 0.25) + (Skill × 0.30) + (Consistency × 0.20) + (MarketValue × 0.25). Display a large animated circular gauge (Recharts RadialBarChart) showing the TIS. Show a color-coded tier badge that updates live: High Talent 80–100 (gold), Emerging Talent 60–79 (blue), Raw Talent 40–59 (green), Undiscovered below 40 (gray). Below the gauge, show a motivational message that changes per tier. Add a CTA button: "Save My Results & Join BRAF" that stores the four scores and TIS in localStorage and routes to /register.
Registration Section: Section heading: "Join the BRAF Talent Program". This section should be the same form as the /register page — embed it inline here as well for users who reach it by scrolling.
Dashboard Preview Section: Section heading: "Your Personal Talent Dashboard". Render a non-interactive, visually rich mock dashboard panel (dark card with inner layout): left sidebar with a circular avatar placeholder, name "Amara K.", tier badge "Emerging Talent"; main content showing a TIS radial gauge at 74%, a horizontal bar chart of the 4 dimensions, a 3-stage roadmap progress bar (Onboarded → In Training → Deployed, second stage active), and three recommendation cards (Suggested Course, Freelance Opportunity, Mentor Match). Label this entire panel: "Preview — Log in to see your live data." Animate each card element in with staggered scroll-triggered fade-ins.
Features Section: Section heading: "Everything You Need to Grow". 6-card grid (3×2 desktop, 2×3 tablet, 1-col mobile). Cards: (1) Talent Detection, (2) Skill Tracking & Analytics, (3) Personalized Roadmaps, (4) Internship & Job Matching, (5) Freelance Deployment Network, (6) Performance Reporting. Each card: Lucide icon in a gold-tinted icon box, bold title, two-line description. Hover state: lift effect + thin gold left border.
Impact Section: Full-width dark blue background. Section heading: "Building Rwanda's Talent Economy" in white. Four large animated counters in a row: 2,400+ Youth Assessed, 870 Freelancers Deployed, RWF 48M Income Generated, 34 Partner Organizations. Numbers in gold, labels in muted white. Count up from zero when scrolled into view.
Testimonials Section: Section heading: "Voices from Our Community". Three cards side by side (horizontal scroll on mobile). Card 1 — Student: initials avatar "AK", name "Amara Kalisa", location "Kigali", tier badge, quote about discovering their design skills. Card 2 — Coach: initials avatar "JN", name "Jean Niyonzima", role "Talent Coach", quote about measurable progress. Card 3 — Partner: logo placeholder box, org "TechKigali Hub", spokesperson "Director Uwase", quote about workforce readiness. All cards have a gold top border on hover.
Closing CTA Section: Full-width dark blue panel. Large centered headline: "Join the Future of Talent Development in Rwanda." Two buttons: "Start Your Assessment" (gold, solid) and "Partner with BRAF" (white ghost outlined).
Footer: 4-column layout (collapses to 2-col on tablet, 1-col on mobile). Col 1: BRAF logo + tagline + social icon links (Twitter/X, LinkedIn, Instagram, YouTube). Col 2: Quick Links. Col 3: Programs (Digital Skills, Arts, Sports, Business, STEM). Col 4: Contact (Kigali, Rwanda | info@brafltd.rw | +250 700 000 000). Bottom bar: copyright + Privacy Policy + Terms of Service links.

PAGE 2: REGISTER (/register)
Form fields: Full Name, Age (number 15–35), Gender (optional select), Education Level (select), Location (text), Talent Category Interest (multi-select: Digital Skills, Arts & Design, Sports & Athletics, Business & Entrepreneurship, Agriculture, STEM, Media), Email, Phone (optional), Password (min 8 chars). If assessment scores exist in localStorage, display them above the form as a pre-filled summary card and include them in the submission. On submit, create a Supabase Auth user, then insert a row into profiles and a row into assessments with the stored scores. Show field-level validation errors inline. On success, redirect to /dashboard.

PAGE 3: LOGIN (/login)
Email and password fields. Supabase Auth signInWithPassword. On success redirect to /dashboard. Link to /register. Show error message on failed login.

PAGE 4: DASHBOARD (/dashboard)
Protect this route — redirect unauthenticated users to /login. Fetch the current user's profile from profiles and their latest assessment from assessments via Supabase. Layout: sticky top navbar with user's name, tier badge, and a logout button. Main content in a 2-column grid (sidebar + main on desktop, stacked on mobile).
Sidebar: Avatar (initials-based, gold background), full name, tier badge, location, talent category, "Re-take Assessment" button (opens a modal with the same 4-slider tool from the landing page — on submit, insert a new row into assessments and update the displayed score).
Main content cards:

TIS Score card: large Recharts RadialBarChart showing live score, tier label, and date of last assessment
Dimension Breakdown: Recharts BarChart with 4 bars (Potential, Skill, Consistency, Market Value) in the brand color palette
Roadmap card: 3-stage horizontal stepper showing current stage based on TIS tier (Undiscovered/Raw = Stage 1, Emerging = Stage 2, High = Stage 3)
Recommendations card: 3 sub-cards generated based on tier — if Raw Talent show beginner course links; if Emerging show intermediate + freelance; if High show advanced + job placement
Assessment History: a simple table listing all past assessments with date, TIS score, and tier


ANIMATIONS & INTERACTIONS
Use Framer Motion for: page load staggered fade-ins on the hero and all major sections, card hover lift effects, the floating hero card, and the dashboard cards animating in on mount. Use CSS keyframes for the background geometric shapes. Use Intersection Observer (or a Framer Motion viewport trigger) to fire the counter animations and section fade-ins on scroll.

FINAL REQUIREMENTS

The app must look investor-ready and production-grade — not like a template or demo
All forms must have real validation with inline error states
The Supabase integration must be real and functional — not mocked
The talent assessment tool must calculate TIS live on every slider change
The dashboard must display real data fetched from Supabase for the logged-in user
Mobile responsiveness is non-negotiable at all breakpoints
Use Sora and DM Sans — do not substitute with Inter, Roboto, or system fonts.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://braf.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d94e63d1-072d-4559-b609-b86d5f202c73).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

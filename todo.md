# Q-Empire FundingPilot — TODO

## Phase 2: Database Schema + AI Service Layer
- [x] Extend drizzle/schema.ts with all required tables
- [x] Run migration and apply SQL
- [x] Create server/ai.ts with all AI functions
- [x] Create server/db.ts funding query helpers

## Phase 3: tRPC Routers
- [x] business.ts router (profile, credentials upload)
- [x] funding.ts router (discover, match, apply)
- [x] applications.ts router (bulk submit, status)
- [x] outreach.ts router (email gen, follow-ups)
- [x] admin.ts router (admin-only procedures)
- [x] Register all routers in server/routers.ts

## Phase 4: Global CSS + Layout + Landing Page
- [x] Apply Q-Empire dark cyberpunk CSS to index.css
- [x] Add Inter + Space Grotesk fonts to index.html
- [x] Build FundingLayout sidebar with Q-Bot mascot
- [x] Build landing page (Home.tsx) with Michelle mermaid hero

## Phase 5: Core Feature Pages
- [x] Onboarding portal page (/onboarding)
- [x] Funding discovery page (/discover)
- [x] Funding pipeline dashboard (/dashboard)

## Phase 6: Automation Pages
- [x] Bulk application engine page (/applications)
- [x] Email outreach page (/outreach)
- [x] Follow-up scheduler page (/followups)

## Phase 7: Admin Panel
- [x] Admin panel at /admin (RBAC — Michelle McBean only)
- [x] Admin leads table with pipeline status management
- [x] Admin lead detail drawer

## Phase 8: Wiring + Tests + Checkpoint
- [x] Wire all routes in App.tsx
- [x] Write vitest tests (15 passing)
- [x] Save checkpoint

## Phase 9: GitHub
- [x] Push to GitHub repository — https://github.com/michellemcbean5-droid/qempire-funding-pilot

## Phase 10: Client-Facing SaaS Rebuild

### Public Marketing Site
- [x] Rebuild Home.tsx as a SaaS marketing landing page for Q-Empire clients
- [x] Add pricing section with 3 tiers (Starter, Growth, Empire) with Stripe + PayPal CTAs
- [x] Add testimonials/social proof section
- [x] Add FAQ section
- [x] Add footer with Q-Empire contact info and links

### Client Self-Service
- [x] Add subscription/plan gating — upgrade prompt shown on dashboard
- [x] Add plan upgrade panel on dashboard with Stripe checkout links
- [x] Each client only sees their own data (enforced by userId scoping in all queries)
- [x] Owner notification sent to Michelle on every new client onboarding

### Admin CRM Overhaul
- [x] Rebuild /admin as a full Q-Empire client CRM
- [x] Show all client accounts with funding pipeline status and expandable detail
- [x] Add client detail view with full funding history (expandable rows)
- [x] Add ability to update client roles from admin panel
- [x] Owner notification on every new client onboarding (Michelle notified)

### Stripe Integration
- [x] Add Stripe subscription tiers to the platform (Starter $97, Growth $297, Empire $597)
- [x] Pricing section on landing page with PayPal + Stripe checkout

### GitHub + Delivery
- [x] Push updated code to GitHub
- [x] Deliver final SaaS product to user

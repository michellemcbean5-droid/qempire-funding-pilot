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

## Phase 11: Q-Empire Website Integration and FundingPilot Enhancements
- [x] Create and validate a reusable Q-Empire FundingPilot implementation skill
- [x] Add an embedded Calendly consultation CTA to FundingPilot pricing and conversion sections
- [x] Build a detailed real-time application and outreach progress tracker in the client dashboard
- [x] Add secure AI-assisted PDF credential extraction to the onboarding document flow
- [x] Create consent and delivery-status controls for external application and outreach automation
- [x] Document a staged integration map for authorized Q-Empire connectors and open-source components
- [ ] Integrate the FundingPilot product page into the qempireai.com source project once its production codebase is available
- [ ] Test enhancements, checkpoint the app, push GitHub changes, and provide deployment handoff
- [x] Remove placeholder testimonials and revise public claims to reflect verified workflow states
- [x] Wire per-draft/per-batch authorization controls into the Applications workflow
- [x] Add delivery-evidence and exception controls for application and outreach records
- [x] Add explicit client-visible exception controls for blocked, failed, and bounced application or outreach workflows
- [x] Add tests for exception-state mutations and safeguards (22 tests passing)

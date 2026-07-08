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
- [ ] Push to GitHub repository

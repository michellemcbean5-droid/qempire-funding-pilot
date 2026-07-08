# AGENTS.md — Q-Empire FundingPilot

> This file provides context for AI agents (Cursor, Copilot, Claude, etc.) working on this codebase.

---

## Project Identity

**Name:** Q-Empire FundingPilot  
**Type:** Fullstack TypeScript web application (Node.js)  
**Purpose:** AI-powered funding discovery, bulk application automation, and outreach platform for businesses seeking grants, loans, and VC investment.

---

## Architecture Overview

### Frontend (Client)
- **Framework:** React 19 + TypeScript
- **Styling:** Tailwind CSS 4 + Radix UI primitives + custom cyberpunk dark theme
- **Routing:** Wouter (lightweight React router)
- **State:** TanStack Query (React Query) for server state, local React state for UI
- **Build Tool:** Vite 7 with custom plugins (Manus runtime, debug collector)
- **Entry:** `client/index.html` → `client/src/main.tsx` → `client/src/App.tsx`

### Backend (Server)
- **Framework:** Express + tRPC 11
- **Database:** MySQL via Drizzle ORM
- **Auth:** Manus OAuth 2.0 with JWT cookie sessions
- **AI/LLM:** OpenAI-compatible API via `server/_core/llm.ts`
- **Storage:** AWS S3 for document uploads
- **Entry:** `server/_core/index.ts`

### Database Schema (`drizzle/schema.ts`)
| Table | Purpose |
|-------|---------|
| `users` | OAuth users with role (`user`/`admin`) |
| `business_profiles` | Company info, industry, revenue, funding needs |
| `business_documents` | Uploaded files (S3 keys) |
| `funding_opportunities` | AI-discovered grants/loans/VC matches |
| `applications` | Generated application content & cover letters |
| `outreach_emails` | Personalized emails with tracking status |
| `application_batches` | Bulk application job tracking |

---

## Key Conventions

### TypeScript
- **Strict mode enabled** — no implicit any
- Path aliases: `@/` → `client/src/`, `@shared/` → `shared/`
- Types exported from `shared/types.ts`
- Test files co-located: `server/*.test.ts`

### tRPC Router Pattern
All API routes defined in `server/routers.ts`:
- `publicProcedure` — no auth required
- `protectedProcedure` — requires valid session
- `adminProcedure` — extends protected, checks `role === "admin"`

### AI Function Pattern (`server/ai.ts`)
All LLM calls go through `invokeLLM()` with structured JSON prompts:
1. System prompt sets persona (FundingPilot AI)
2. User prompt includes business context
3. Response extracted via `extractContent()`
4. Parsed safely with `safeParseJSON<T>()`

### Database Pattern (`server/db.ts`)
- Lazy singleton: `getDb()` returns cached Drizzle instance
- All queries gracefully handle missing DB (return empty arrays/defaults)
- `upsertUser` uses MySQL `onDuplicateKeyUpdate`

### Error Handling
- tRPC errors: `TRPCError` with codes (`NOT_FOUND`, `FORBIDDEN`, `PRECONDITION_FAILED`)
- DB errors: logged + thrown for upstream handling
- Client: React ErrorBoundary in `App.tsx`

---

## File Reference Map

| File | Purpose |
|------|---------|
| `server/routers.ts` | All tRPC routes (auth, business, funding, applications, outreach, dashboard, admin) |
| `server/ai.ts` | LLM prompt engineering for discovery, applications, emails, summaries |
| `server/db.ts` | All database queries (users, profiles, opportunities, applications, emails, batches) |
| `server/_core/env.ts` | Environment variable validation |
| `server/_core/trpc.ts` | tRPC context builder, middleware, router factory |
| `server/_core/context.ts` | Request context type (user, req, res) |
| `server/_core/llm.ts` | LLM API client |
| `server/_core/notification.ts` | Owner notification system |
| `server/_core/storageProxy.ts` | S3 storage abstraction |
| `drizzle/schema.ts` | MySQL table definitions with Drizzle ORM |
| `shared/const.ts` | Shared constants (cookie names, etc.) |
| `shared/types.ts` | Shared TypeScript types |
| `client/src/App.tsx` | Root component with route definitions |
| `vite.config.ts` | Vite config with custom Manus plugins |
| `vitest.config.ts` | Test configuration (node environment) |

---

## Environment Variables

Critical env vars (see `.env.example` for full list):
- `DATABASE_URL` — MySQL connection
- `JWT_SECRET` — Cookie signing
- `VITE_APP_ID`, `OAUTH_SERVER_URL` — Manus OAuth
- `BUILT_IN_FORGE_API_URL`, `BUILT_IN_FORGE_API_KEY` — LLM API
- `OWNER_OPEN_ID` — Initial admin user

---

## Testing Strategy

- **Framework:** Vitest 2 (node environment)
- **Pattern:** Mock DB (`vi.mock("./db")`), mock AI (`vi.mock("./ai")`), mock notifications/storage
- **Coverage:** All tRPC routers have unit tests in `server/*.test.ts`
- **Run:** `pnpm test`

---

## Common Tasks for Agents

### Adding a New tRPC Route
1. Add router in `server/routers.ts` under appropriate namespace
2. Add DB queries in `server/db.ts` if needed
3. Add tests in `server/*.test.ts`
4. Add frontend page/component in `client/src/pages/` or `client/src/components/`
5. Wire route in `client/src/App.tsx`

### Adding a New Database Table
1. Define schema in `drizzle/schema.ts` with `mysqlTable()`
2. Export `Table`, `InsertTable` types
3. Add queries in `server/db.ts`
4. Generate migration: `pnpm db:push`
5. Add tests

### Adding AI Functionality
1. Add function in `server/ai.ts` with structured JSON prompt
2. Use `extractContent()` + `safeParseJSON<T>()` for response handling
3. Add mock in test files
4. Wire into tRPC router

---

## Styling Guide

- **Theme:** Dark cyberpunk (`#0D0D2B` background, `#4169E1` primary)
- **Fonts:** Inter + Space Grotesk (loaded in `client/index.html`)
- **Components:** Radix UI primitives styled with Tailwind (`@/components/ui/*`)
- **Animations:** Framer Motion for transitions
- **Icons:** Lucide React

---

## Security Notes

- **NEVER** commit `.env` files
- Cookie secrets must be cryptographically random
- S3 uploads validated by MIME type and size
- All file access scoped to `userId`
- Admin routes use `adminProcedure` middleware

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `DATABASE_URL required` | Set env var or drizzle commands fail |
| Type errors in client | Ensure `vite/client` types are in `tsconfig.json` |
| Tests fail with module error | Check `vitest.config.ts` aliases match `vite.config.ts` |
| Build fails | Ensure `NODE_ENV=development` for build, not `production` |
| OAuth redirect loop | Verify `OAUTH_SERVER_URL` and `VITE_APP_ID` |

---

*Last updated: 2025-01-08*

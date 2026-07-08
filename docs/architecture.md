# Architecture Guide

This document describes the high-level architecture of Q-Empire FundingPilot, including the tech stack, data flow, and design patterns.

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT BROWSER                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌─────────────────┐  │
│  │   React 19   │  │ TanStack     │  │   Wouter     │  │  Tailwind CSS   │  │
│  │   (Pages)    │  │   Query      │  │  (Router)    │  │   (Styling)     │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └─────────────────┘  │
│         │                  │                  │                              │
│         └──────────────────┴──────────────────┘                              │
│                            tRPC Client                                       │
└──────────────────────────────────┬───────────────────────────────────────────┘
                                   │ HTTP/WebSocket
                                   ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              EXPRESS SERVER                                  │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                          tRPC Router                                   │  │
│  │  ┌─────────┬───────────┬─────────────┬────────────┬─────────────────┐  │  │
│  │  │  Auth   │  Business │   Funding   │ Applications│    Outreach    │  │  │
│  │  │ Router  │  Router   │   Router    │   Router    │    Router      │  │  │
│  │  └────┬────┴─────┬─────┴──────┬──────┴─────┬───────┴────────┬───────┘  │  │
│  │       │          │            │            │                │          │  │
│  │       └──────────┴────────────┴────────────┴────────────────┘          │  │
│  │                              DB Layer                                  │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│         │              │              │              │                       │
│         ▼              ▼              ▼              ▼                       │
│  ┌────────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐              │
│  │   MySQL    │  │  AWS S3  │  │ LLM API  │  │  Manus OAuth │              │
│  │ (Drizzle)  │  │ (Storage)│  │(AI Gen)  │  │   (Auth)     │              │
│  └────────────┘  └──────────┘  └──────────┘  └──────────────┘              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack Layers

### Presentation Layer
| Technology | Purpose |
|------------|---------|
| React 19 | UI framework with hooks and functional components |
| Tailwind CSS 4 | Utility-first styling |
| Radix UI | Accessible headless UI primitives |
| Framer Motion | Animations and transitions |
| Lucide React | Icon library |
| Recharts | Data visualization (dashboard charts) |

### State Management
| Technology | Purpose |
|------------|---------|
| TanStack Query | Server state caching, syncing, background refetching |
| React Context | Theme, auth token state |
| Local state | Form inputs, UI toggles |

### API Layer
| Technology | Purpose |
|------------|---------|
| tRPC 11 | End-to-end typesafe APIs (no manual API client needed) |
| Zod | Runtime schema validation for all inputs |
| SuperJSON | Serialization for complex types (Dates, Maps, Sets) |

### Business Logic Layer
| Module | Purpose |
|--------|---------|
| `server/routers.ts` | tRPC route definitions with RBAC |
| `server/ai.ts` | LLM prompt engineering and response parsing |
| `server/db.ts` | Database abstraction layer |
| `server/_core/llm.ts` | Low-level LLM API client |
| `server/_core/notification.ts` | Owner notification dispatch |
| `server/_core/storageProxy.ts` | S3 upload/download abstraction |

### Data Layer
| Technology | Purpose |
|------------|---------|
| MySQL 8 | Relational database |
| Drizzle ORM | Type-safe SQL queries and schema management |
| mysql2 | MySQL driver for Node.js |
| AWS S3 | Document file storage |

---

## Authentication Flow

```
┌────────┐     ┌─────────────┐     ┌─────────────────┐     ┌──────────┐
│ Client │────▶│ Manus OAuth │────▶│  OAuth Callback │────▶│  Server  │
│        │     │   Server    │     │   (/callback)   │     │          │
└────────┘     └─────────────┘     └─────────────────┘     └────┬─────┘
                                                                │
                                                                ▼
                                                         ┌────────────┐
                                                         │  Verify    │
                                                         │  JWT Token │
                                                         └─────┬──────┘
                                                               │
                                                               ▼
                                                         ┌────────────┐
                                                         │ Upsert User│
                                                         │  in MySQL  │
                                                         └─────┬──────┘
                                                               │
                                                               ▼
┌────────┐     ┌─────────────┐     ┌─────────────────┐     ┌──────────┐
│ Client │◀────│  Set Cookie │◀────│  Redirect Home  │◀────│  Server  │
│        │     │  (HttpOnly) │     │                 │     │          │
└────────┘     └─────────────┘     └─────────────────┘     └──────────┘
```

1. User clicks "Login" → redirected to Manus OAuth server
2. Manus authenticates user → redirects to `/callback` with auth code
3. Server exchanges code for JWT → verifies signature
4. Server extracts `openId` → upserts user in database
5. Server sets HTTP-only cookie with signed JWT
6. All subsequent requests include cookie → tRPC context resolves user

---

## Data Flow: Funding Discovery

```
User completes onboarding
        │
        ▼
┌───────────────┐
│ business.     │  ←── tRPC mutation
│ upsertProfile │
└───────┬───────┘
        │
        ▼
┌───────────────┐     ┌───────────────┐
│  AI Analysis  │────▶│ invokeLLM()   │  ←── generates 20 opportunities
│   (server)    │     │  (LLM call)   │
└───────┬───────┘     └───────────────┘
        │
        ▼
┌───────────────┐     ┌───────────────┐
│  insertMany   │────▶│  MySQL Table  │  ←── funding_opportunities
│FundingOpps    │     │               │
└───────┬───────┘     └───────────────┘
        │
        ▼
┌───────────────┐
│  Client fetch │  ←── TanStack Query refetches
│  (React)      │
└───────────────┘
```

---

## Database Schema Relationships

```
┌─────────────┐       ┌──────────────────┐       ┌─────────────────────┐
│    users    │──────▶│ business_profiles│◀──────│  business_documents │
│  (1 user)   │  1:1  │  (1 profile)     │  1:N  │  (many docs)        │
└──────┬──────┘       └──────────────────┘       └─────────────────────┘
       │
       │ 1:N
       ▼
┌─────────────────────┐       ┌─────────────────┐       ┌──────────────┐
│funding_opportunities│◀──────│  applications   │       │ outreach_    │
│  (many opps)        │  1:N  │  (many apps)    │       │  emails      │
└─────────────────────┘       └─────────────────┘       └──────────────┘
                                     │
                                     │
                              ┌──────┴──────────┐
                              │ application_    │
                              │ batches         │
                              └─────────────────┘
```

---

## Key Design Patterns

### 1. Repository Pattern
All database access is centralized in `server/db.ts`. No raw SQL in routers.

### 2. Procedure Composition
```typescript
publicProcedure      // no auth
  → protectedProcedure  // + session check
    → adminProcedure      // + role check
```

### 3. AI Function Isolation
LLM calls are isolated in `server/ai.ts`. Routers call these functions; they don't invoke the LLM directly.

### 4. Graceful Degradation
Database unavailable? Functions return empty arrays/defaults rather than crashing.

### 5. Notification Side Effects
Owner notifications fire on key events (onboarding complete, discovery done, bulk apps submitted) via `notifyOwner()`.

---

## File Organization Philosophy

```
client/src/          → User-facing code
  pages/             → One file per route
  components/        → Reusable UI (ui/ = Radix primitives)
  hooks/             → Data fetching & side effects
  contexts/          → Global state providers
  lib/               → Pure utility functions

server/              → API & business logic
  _core/             → Framework-level modules
  *.test.ts          → Co-located tests

drizzle/             → Database schema & migrations
shared/              → Cross-boundary types/constants
```

---

## Performance Considerations

- **TanStack Query caching** reduces redundant API calls
- **MySQL connection pooling** via `mysql2` (handled by Drizzle)
- **Vite code splitting** via dynamic imports for pages
- **S3 pre-signed URLs** for direct browser uploads/downloads
- **Lazy DB initialization** — connects only when first query runs

---

## Security Model

| Layer | Protection |
|-------|------------|
| Auth | JWT in HTTP-only cookies, signed with `JWT_SECRET` |
| CSRF | SameSite cookie policy, origin checks |
| RBAC | `adminProcedure` middleware on admin routes |
| Input | Zod schema validation on all tRPC inputs |
| Files | S3 presigned URLs, MIME type validation, size limits |
| SQL | Drizzle ORM (parameterized queries, no injection risk) |

---

*See [Getting Started](getting-started.md) for setup instructions and [Deployment](deployment.md) for production deployment.*

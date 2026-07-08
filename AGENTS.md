# AGENTS.md

## Project Identity

**Name**: Q-Empire FundingPilot
**Purpose**: AI-powered funding discovery, application automation, and outreach platform
**Category**: Fintech / SaaS / Mobile
**Owner**: Q-Empire Automation Division
**License**: MIT

---

## Tech Stack

### Web Platform
| Layer | Technology | Version |
|-------|------------|---------|
| Frontend | React | 19.2.1 |
| Styling | Tailwind CSS | 4.1.14 |
| Build Tool | Vite | 7.1.7 |
| Router | Wouter | 3.7.1 |
| Backend | Express | 4.21.2 |
| API | tRPC | 11.6.0 |
| ORM | Drizzle ORM | 0.44.5 |
| Database | MySQL | 8.0+ |
| Auth | Manus OAuth 2.0 | - |
| Storage | AWS S3 | SDK v3 |

### Mobile Platform
| Layer | Technology | Version |
|-------|------------|---------|
| Framework | React Native | 0.76.0 |
| Expo SDK | Expo | 52.0.0 |
| Navigation | React Navigation | 7.0.0 |
| State | Zustand | 5.0.0 |
| Storage | MMKV | 3.2.0 |
| AI | HuggingFace API | Free tier |
| Monetization | react-native-iap | 12.15.0 |
| Ads | Google Mobile Ads | 14.0.0 |
| Notifications | expo-notifications | 0.29.0 |

---

## Agent Rules

### Code Quality
- **TypeScript**: Strict mode enabled. No `any` types without explicit justification.
- **Testing**: All new features require unit tests. Target 80%+ coverage.
- **Formatting**: Prettier with project config. Run `pnpm format` before commit.
- **Linting**: TypeScript compiler as linter (`pnpm check`). No ESLint (project uses TS strict).

### Architecture
- **Separation of Concerns**: UI components in `components/`, business logic in `hooks/` and `services/`, state in `store/`.
- **No Raw SQL**: All database access through Drizzle ORM or `server/db.ts`.
- **AI Isolation**: LLM calls isolated in `server/ai.ts` and `mobile/src/services/aiService.ts`. Routers don't invoke LLM directly.
- **Mobile-First**: All web features must have mobile equivalents or graceful degradation.

### State Management
- **Web**: TanStack Query for server state, React Context for theme/auth, local state for forms.
- **Mobile**: Zustand with MMKV persistence for all stores. No Context API for global state.
- **Offline**: All mobile stores persist to MMKV. App works fully offline after first load.

### AI Integration
- **Free APIs Only**: HuggingFace Inference API (10K requests/month free tier).
- **Local Fallback**: All AI features have local heuristic implementations for offline use.
- **No API Keys in Code**: Use `EXPO_PUBLIC_HF_API_KEY` env var. Never commit keys.

### Monetization
- **4 Tiers**: Free (ads) → Basic ($9.99) → Pro ($29.99) → Elite ($99.99).
- **Feature Gating**: All premium features check `canUseFeature()` before execution.
- **Upgrade Prompts**: Strategic placement after 3 searches, on AI feature access, at application submission.
- **Master Codes**: Hardcoded in `subscriptionStore.ts` (offline capability). Consider server-side in production.

### Security
- **No Secrets in Repo**: `.env.example` for templates, `.env` in `.gitignore`.
- **JWT**: HTTP-only cookies, signed with `JWT_SECRET` (min 64 chars in production).
- **Mobile Storage**: MMKV encrypted storage. No plain text tokens.
- **Input Validation**: Zod schemas on all tRPC inputs and mobile forms.

### Performance
- **Lazy Loading**: Dynamic imports for web pages. Code splitting via Vite.
- **Caching**: TanStack Query caching on web. MMKV persistence on mobile.
- **Images**: Optimized assets. WebP where supported. Lazy loading for lists.
- **Skeleton Screens**: All async data loading shows skeleton placeholders.

### Error Handling
- **Error Boundaries**: React Error Boundaries on mobile. Try/catch on all async operations.
- **Graceful Degradation**: Database unavailable? Return empty arrays/defaults. AI offline? Use local fallback.
- **User Feedback**: Toast notifications for success/error. Haptic feedback on mobile.

### Documentation
- **Code Comments**: JSDoc for public APIs. Inline comments for complex logic.
- **README Updates**: Update README.md when adding major features.
- **Docs Folder**: Architecture, API reference, deployment guides in `docs/`.

### Git Workflow
- **Branch Naming**: `feature/description`, `fix/description`, `docs/description`.
- **Commit Messages**: Conventional commits (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`).
- **PR Requirements**: Green CI, passing tests, updated docs, reviewed by 1+ person.

### Mobile-Specific Rules
- **Platform Checks**: Always check `Platform.OS` before native-only features.
- **Expo Go Limitations**: Native modules (IAP, AdMob) require development builds. Document this.
- **Deep Linking**: All screens must be reachable via deep link. Test with `qempire-funding://` scheme.
- **Push Notifications**: Request permission on first relevant action, not at launch.
- **Accessibility**: Minimum touch target 44x44. Screen reader labels on all interactive elements.

---

## File Organization

```
client/src/          → User-facing web code
  pages/             → One file per route
  components/        → Reusable UI (ui/ = Radix primitives)
  hooks/             → Data fetching & side effects
  contexts/          → Global state providers
  lib/               → Pure utility functions

server/              → API & business logic
  _core/             → Framework-level modules
  *.test.ts          → Co-located tests

mobile/src/          → Mobile app code
  screens/           → One file per screen (11 screens)
  components/        → Reusable UI components
  hooks/             → Custom React hooks
  store/             → Zustand stores (7 stores)
  services/          → AI + monetization services
  navigation/        → React Navigation setup
  __tests__/         → Jest test files

drizzle/             → Database schema & migrations
shared/              → Cross-boundary types/constants
docs/                → Documentation
```

---

## Communication

- **Issues**: GitHub Issues for bugs and feature requests
- **Discussions**: GitHub Discussions for questions and ideas
- **Security**: Email security@qempire.com for vulnerability reports (do not open public issues)

---

*AGENTS.md Version: 2.0.0*
*Last Updated: July 2024*

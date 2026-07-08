# Q-Empire FundingPilot

> AI-powered funding discovery, application automation, and outreach platform for businesses seeking grants, loans, and VC investment.

[![CI](https://github.com/qempire/qempire-funding-pilot/actions/workflows/ci.yml/badge.svg)](https://github.com/qempire/qempire-funding-pilot/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)
[![pnpm](https://img.shields.io/badge/pnpm-10.4.1-orange.svg)](https://pnpm.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## Overview

**FundingPilot** is the intelligent core of Q-Empire Automation Division. It helps business owners unlock funding opportunities — grants, loans, and VC investment — by:

- **AI-Powered Discovery**: Automatically research and match funding opportunities to business profiles
- **Bulk Application Engine**: Generate and submit tailored applications to multiple funders simultaneously
- **Automated Outreach**: Generate personalized email sequences with follow-up scheduling
- **Admin Dashboard**: Full RBAC admin panel for pipeline management
- **Document Management**: Secure upload and storage of business credentials

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19, TypeScript, Tailwind CSS 4, Vite 7, Wouter |
| **Backend** | Express, tRPC 11, Drizzle ORM, MySQL2 |
| **AI/LLM** | OpenAI-compatible LLM integration via `invokeLLM` |
| **Storage** | AWS S3 (via `@aws-sdk/client-s3`) |
| **Auth** | Manus OAuth 2.0 with JWT cookie sessions |
| **Testing** | Vitest 2 (unit + integration) |
| **Package Manager** | pnpm 10.4.1 |

---

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) 20+ (LTS recommended)
- [pnpm](https://pnpm.io/) 10.4.1+
- MySQL database (local or cloud)
- AWS S3 bucket (for document storage)
- OpenAI-compatible LLM API key

### Installation

```bash
# Clone the repository
git clone https://github.com/qempire/qempire-funding-pilot.git
cd qempire-funding-pilot

# Install dependencies
pnpm install

# Copy environment variables
cp .env.example .env
# Edit .env with your credentials

# Push database schema
pnpm db:push

# Start development server
pnpm dev
```

The dev server runs the Vite frontend + Express backend simultaneously. Open [http://localhost:5173](http://localhost:5173).

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `pnpm dev` | Start development server (Vite + Express) |
| `pnpm build` | Build for production (client + server bundle) |
| `pnpm start` | Start production server |
| `pnpm check` | Type-check with TypeScript (no emit) |
| `pnpm test` | Run all Vitest tests |
| `pnpm format` | Format code with Prettier |
| `pnpm db:push` | Generate and run Drizzle migrations |

---

## Project Structure

```
qempire-funding-pilot/
├── .github/workflows/     # CI/CD pipelines
├── client/                # React frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Route pages (Home, Dashboard, etc.)
│   │   ├── contexts/      # React contexts (Theme, Auth)
│   │   ├── hooks/         # Custom React hooks
│   │   └── lib/           # Utility functions
│   ├── public/            # Static assets
│   └── index.html         # HTML entry point
├── server/                # Express + tRPC backend
│   ├── _core/             # Core modules (auth, db, LLM, storage, etc.)
│   ├── ai.ts              # AI generation functions
│   ├── db.ts              # Database query helpers
│   ├── routers.ts         # tRPC router definitions
│   └── *.test.ts          # Vitest unit tests
├── drizzle/               # Database schema & migrations
│   ├── schema.ts          # Drizzle table definitions
│   └── *.sql              # Migration files
├── shared/                # Shared types & constants
│   ├── types.ts           # TypeScript type exports
│   └── const.ts           # Shared constants
├── tests/                 # Test utilities & fixtures
├── docs/                  # Documentation
├── patches/               # pnpm package patches
└── references/            # External API reference docs
```

---

## Environment Variables

See [`.env.example`](.env.example) for the full list. Key variables:

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | MySQL connection string |
| `JWT_SECRET` | Yes | Cookie signing secret |
| `VITE_APP_ID` | Yes | Application ID for Manus OAuth |
| `OAUTH_SERVER_URL` | Yes | Manus OAuth server URL |
| `OWNER_OPEN_ID` | Yes | Admin user OpenID |
| `BUILT_IN_FORGE_API_URL` | Yes | LLM API endpoint |
| `BUILT_IN_FORGE_API_KEY` | Yes | LLM API key |
| `NODE_ENV` | No | `development` or `production` |

---

## Testing

```bash
# Run all tests
pnpm test

# Run with watch mode
pnpm vitest

# Run specific test file
pnpm vitest server/funding.test.ts
```

Tests use Vitest with `environment: "node"`. All tRPC routers and AI functions are unit-tested with mocked database and LLM dependencies.

---

## Deployment

### Build

```bash
pnpm build
```

This produces:
- `dist/public/` — Vite-built frontend assets
- `dist/index.js` — Bundled server entry point

### Production Start

```bash
NODE_ENV=production pnpm start
```

### Docker (example)

```dockerfile
FROM node:20-slim
RUN npm install -g pnpm@10.4.1
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Please ensure:
- `pnpm check` passes (TypeScript type-checking)
- `pnpm test` passes (all tests green)
- `pnpm format` has been run

---

## License

[MIT](LICENSE) © Q-Empire Automation Division

---

## Support

For issues, feature requests, or questions, please open a [GitHub Issue](https://github.com/qempire/qempire-funding-pilot/issues).

# Getting Started with FundingPilot

This guide will get you up and running with the Q-Empire FundingPilot platform in under 10 minutes.

---

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 20 or higher ([Download](https://nodejs.org/))
- **pnpm** 10.4.1 or higher ([Install](https://pnpm.io/installation))
- **MySQL** 8.0+ (local instance, Docker, or cloud provider)
- An **OpenAI-compatible LLM API key** (or access to the built-in Forge API)
- An **AWS S3 bucket** (for document storage)

---

## Step 1: Clone & Install

```bash
git clone https://github.com/qempire/qempire-funding-pilot.git
cd qempire-funding-pilot
pnpm install
```

---

## Step 2: Configure Environment

Copy the example environment file and fill in your credentials:

```bash
cp .env.example .env
```

Edit `.env` with your specific values:

```bash
# Database (required)
DATABASE_URL=mysql://user:password@localhost:3306/fundingpilot

# Security (required — use a strong random string)
JWT_SECRET=your-super-secret-jwt-key-min-32-chars

# Manus OAuth (required for authentication)
VITE_APP_ID=your-manus-app-id
OAUTH_SERVER_URL=https://auth.manus.computer
OWNER_OPEN_ID=your-admin-openid

# LLM API (required for AI features)
BUILT_IN_FORGE_API_URL=https://api.forge.example.com/v1
BUILT_IN_FORGE_API_KEY=your-forge-api-key

# Optional: Node environment
NODE_ENV=development
```

> **Security Note:** Never commit `.env` to version control. It is already listed in `.gitignore`.

---

## Step 3: Set Up the Database

### Option A: Local MySQL

```bash
# Create the database
mysql -u root -p -e "CREATE DATABASE fundingpilot CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Push schema (generates migrations + applies)
pnpm db:push
```

### Option B: Docker (MySQL)

```bash
docker run -d \
  --name fundingpilot-db \
  -e MYSQL_ROOT_PASSWORD=rootpass \
  -e MYSQL_DATABASE=fundingpilot \
  -p 3306:3306 \
  mysql:8.0

# Wait for MySQL to be ready, then:
DATABASE_URL=mysql://root:rootpass@localhost:3306/fundingpilot pnpm db:push
```

---

## Step 4: Run the Development Server

```bash
pnpm dev
```

This starts:
- **Vite dev server** for the React frontend (with HMR)
- **Express server** for the tRPC API (auto-restart via `tsx watch`)

Open your browser to: [http://localhost:5173](http://localhost:5173)

---

## Step 5: Verify Installation

1. **Homepage loads** — You should see the Q-Empire landing page
2. **OAuth works** — Click login; you should be redirected to Manus OAuth
3. **Database connected** — Complete onboarding; your profile should persist
4. **AI features work** — Try "Discover Funding" to test LLM integration
5. **Tests pass** — Run `pnpm test` to confirm everything is green

---

## Next Steps

- Read the [Architecture Guide](architecture.md) to understand the codebase
- Read the [Deployment Guide](deployment.md) to deploy to production
- Explore the [API Reference](../server/routers.ts) for available tRPC routes
- Check out the [references/](../references/) folder for external API docs

---

## Troubleshooting

### `DATABASE_URL required to run drizzle commands`
- Ensure `.env` is created and `DATABASE_URL` is set
- The `drizzle.config.ts` validates this at import time

### `Module not found` errors
- Make sure you're using **pnpm**, not npm or yarn
- Run `pnpm install` again

### OAuth redirect fails
- Verify `VITE_APP_ID` and `OAUTH_SERVER_URL` match your Manus app settings
- Check that your app redirect URI includes `http://localhost:5173`

### AI generation times out
- Check `BUILT_IN_FORGE_API_URL` and `BUILT_IN_FORGE_API_KEY` are correct
- Verify network connectivity to the LLM endpoint

### Port 5173 is in use
- Vite will automatically try the next available port
- Check the terminal output for the actual URL

---

## Development Tips

- Use **VS Code** with the recommended extensions: ESLint, Prettier, Tailwind CSS IntelliSense
- Enable **Format on Save** in VS Code settings
- Run `pnpm check` before committing to catch TypeScript errors
- Run `pnpm test` to ensure tests pass before pushing

---

*Need help? Open an issue on [GitHub](https://github.com/qempire/qempire-funding-pilot/issues).*

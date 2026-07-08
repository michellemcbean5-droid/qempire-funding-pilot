# Deployment Guide

This guide covers deploying Q-Empire FundingPilot to production environments.

---

## Prerequisites

Before deploying, ensure you have:

- A production MySQL database (AWS RDS, PlanetScale, DigitalOcean, etc.)
- An AWS S3 bucket with appropriate IAM policies
- A Manus OAuth app configured for your production domain
- A server or container platform (VPS, AWS, GCP, Azure, Vercel, Railway, etc.)
- Environment variables configured for production

---

## Environment Variables for Production

Create a production `.env` file with these required variables:

```bash
# Required
NODE_ENV=production
DATABASE_URL=mysql://prod_user:prod_pass@prod-db-host:3306/fundingpilot
JWT_SECRET=<cryptographically-random-string-min-64-chars>
VITE_APP_ID=your-production-manus-app-id
OAUTH_SERVER_URL=https://auth.manus.computer
OWNER_OPEN_ID=your-admin-openid
BUILT_IN_FORGE_API_URL=https://api.forge.example.com/v1
BUILT_IN_FORGE_API_KEY=your-production-forge-api-key

# Optional: S3 configuration (uses AWS SDK defaults if not set)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
```

> **Critical:** Generate `JWT_SECRET` with `openssl rand -base64 64` or similar. Never reuse development secrets.

---

## Build for Production

```bash
# Install dependencies
pnpm install --frozen-lockfile

# Type-check and build
pnpm check
pnpm build
```

This produces:
- `dist/public/` — Static frontend assets (served by Express or CDN)
- `dist/index.js` — Bundled Node.js server entry point

---

## Deployment Options

### Option 1: Traditional VPS (Ubuntu/Debian)

```bash
# On your server
git clone https://github.com/qempire/qempire-funding-pilot.git
cd qempire-funding-pilot

# Install pnpm
npm install -g pnpm@10.4.1

# Install dependencies and build
pnpm install --frozen-lockfile
pnpm build

# Set up environment variables
cp .env.example .env
nano .env  # Edit with production values

# Run database migrations
NODE_ENV=production pnpm db:push

# Start with PM2 (recommended)
npm install -g pm2
pm2 start dist/index.js --name fundingpilot
pm2 save
pm2 startup

# Or use systemd (see below)
```

#### Systemd Service Example

Create `/etc/systemd/system/fundingpilot.service`:

```ini
[Unit]
Description=Q-Empire FundingPilot
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/fundingpilot
ExecStart=/usr/bin/node dist/index.js
Restart=on-failure
RestartSec=10
Environment=NODE_ENV=production
EnvironmentFile=/var/www/fundingpilot/.env

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable fundingpilot
sudo systemctl start fundingpilot
```

---

### Option 2: Docker Deployment

#### Dockerfile

```dockerfile
# Build stage
FROM node:20-slim AS builder
RUN npm install -g pnpm@10.4.1
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

# Production stage
FROM node:20-slim
RUN npm install -g pnpm@10.4.1
WORKDIR /app
ENV NODE_ENV=production

# Copy only necessary files
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod
COPY --from=builder /app/dist ./dist
COPY drizzle ./drizzle
COPY drizzle.config.ts ./

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/api/health || exit 1

CMD ["node", "dist/index.js"]
```

#### Docker Compose

```yaml
version: "3.8"

services:
  app:
    build: .
    ports:
      - "3000:3000"
    env_file:
      - .env
    depends_on:
      - db
    restart: unless-stopped

  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
      MYSQL_DATABASE: fundingpilot
    volumes:
      - mysql_data:/var/lib/mysql
    restart: unless-stopped

volumes:
  mysql_data:
```

Deploy:

```bash
docker-compose up -d --build
```

---

### Option 3: Railway / Render / Fly.io

These platforms support Docker or Node.js natively:

1. Connect your GitHub repository
2. Set environment variables in the platform dashboard
3. Build command: `pnpm install && pnpm build`
4. Start command: `NODE_ENV=production node dist/index.js`

> **Note:** Ensure `pnpm` is available in the build environment. Some platforms require a `packageManager` field in `package.json` (already present in this project).

---

### Option 4: AWS (EC2 + RDS + S3)

1. **RDS**: Create a MySQL 8.0 instance, note the endpoint
2. **S3**: Create a bucket with CORS configured for your domain
3. **EC2**: Launch an Ubuntu instance, install Node.js 20 + pnpm
4. **Deploy**: Follow the VPS instructions above
5. **Nginx** (recommended): Set up reverse proxy with SSL

#### Nginx Configuration

```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## Database Migrations in Production

**Always backup before migrating:**

```bash
# Backup
mysqldump -h prod-db-host -u prod_user -p fundingpilot > backup-$(date +%Y%m%d).sql

# Run migrations
NODE_ENV=production pnpm db:push
```

For zero-downtime deployments:
1. Run migrations on the new code before switching traffic
2. Use a blue-green or rolling deployment strategy
3. Ensure migrations are backward-compatible

---

## Health Checks & Monitoring

The system router (`server/_core/systemRouter.ts`) provides a health endpoint:

```bash
curl https://your-domain.com/api/health
# Expected: {"status":"ok"}
```

### Recommended Monitoring Stack

| Tool | Purpose |
|------|---------|
| PM2 / systemd | Process management & auto-restart |
| UptimeRobot / Pingdom | External health checks |
| Sentry | Error tracking |
| Datadog / Grafana | Metrics & logs |
| AWS CloudWatch | Infrastructure monitoring (if on AWS) |

---

## SSL / HTTPS

**Required for production.** Options:

1. **Let's Encrypt** (free) + Certbot
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

2. **Cloudflare** (free tier) — proxy + SSL termination

3. **AWS ACM** — if using ALB/CloudFront

---

## CI/CD Pipeline

The included GitHub Actions workflow (`.github/workflows/ci.yml`) automatically:

1. **Lint & Type Check** on every PR
2. **Run Tests** to ensure nothing is broken
3. **Build** artifacts on merge to `main`

To add auto-deployment:

```yaml
# Add to .github/workflows/ci.yml (after the build job)
  deploy:
    name: Deploy to Production
    runs-on: ubuntu-latest
    needs: [build]
    if: github.ref == 'refs/heads/main'
    steps:
      - name: Download build artifacts
        uses: actions/download-artifact@v4
        with:
          name: production-build
          path: dist/

      # Add your deployment step here:
      # - SSH + rsync to VPS
      # - Docker push + deploy
      # - Railway/Render webhook
      # - AWS CodeDeploy
```

---

## Scaling Considerations

### Horizontal Scaling

- **Stateless server**: No in-memory sessions (uses JWT cookies)
- **Database**: Use RDS read replicas for read-heavy workloads
- **Static assets**: Serve `dist/public/` from CDN (CloudFront, Cloudflare)
- **File storage**: S3 is already externalized

### Database Optimization

- Add indexes on frequently queried columns:
  ```sql
  CREATE INDEX idx_opportunities_user_id ON funding_opportunities(userId);
  CREATE INDEX idx_applications_user_id ON applications(userId);
  CREATE INDEX idx_emails_user_id ON outreachEmails(userId);
  ```
- Consider connection pooling (AWS RDS Proxy, PgBouncer equivalent)
- Monitor slow query log

### Caching

- TanStack Query already caches client-side
- Consider Redis for server-side caching of expensive AI responses
- Cache LLM-generated content with TTL (funding opportunities don't change often)

---

## Rollback Strategy

If a deployment fails:

```bash
# With PM2
pm2 reload fundingpilot --update-env

# With Docker Compose
docker-compose down
docker-compose up -d --build

# With systemd
sudo systemctl restart fundingpilot

# Database rollback (if migration caused issues)
mysql -h prod-db-host -u prod_user -p fundingpilot < backup-YYYYMMDD.sql
```

---

## Security Checklist

- [ ] `JWT_SECRET` is strong and unique per environment
- [ ] `NODE_ENV=production` in production
- [ ] Database credentials are restricted to app server IP
- [ ] S3 bucket is private; presigned URLs have short expiry
- [ ] Nginx/security group blocks direct port access (only 80/443)
- [ ] OAuth redirect URIs match production domain exactly
- [ ] `.env` is NOT in Docker image or git history
- [ ] Error responses don't leak stack traces to client
- [ ] Rate limiting is configured (consider `express-rate-limit`)

---

*For setup instructions, see [Getting Started](getting-started.md). For architecture details, see [Architecture](architecture.md).*

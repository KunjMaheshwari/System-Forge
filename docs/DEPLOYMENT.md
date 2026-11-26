# SystemForge — Production Deployment Guide

Target production topology:
- **Frontend**: `https://systemforge.example.com` (Vercel — Next.js 15)
- **Backend**: `https://api.systemforge.example.com` (Render — Spring Boot 3.4 / Java 21 Docker container)
- **Database**: Managed PostgreSQL 16 or 18 (Render PostgreSQL / Neon / RDS)

---

## 1. GitHub Repository Preparation
1. Verify `.gitignore` is committed so `.env`, `node_modules/`, `.next/`, `backend/target/`, and `backend/.data/` are never pushed.
2. Ensure no real secrets appear in `application*.yml` or `.env.example`.
3. Push the repository to GitHub (`main` branch protected with required checks: `npm run typecheck`, `npm run build`, `cd backend && mvn test`).

## 2. Required Environment Variables
See [docs/ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md) for the complete reference. Never commit real values.

## 3. Managed PostgreSQL Provisioning
1. Provision a PostgreSQL 16+ (or 18) database named `systemforge`.
2. Require TLS (`?sslmode=require` appended to `DB_URL`).
3. Create a least-privilege application role with permissions on `public` schema for Flyway migrations and runtime CRUD.

## 4. Database Migration Execution
- Flyway runs automatically on Spring Boot startup (`spring.flyway.enabled=true`) in order:
  - `V1__init_schema.sql` — creates `users`, `categories`, `lessons`, `user_progress`, `bookmarks`, `questions`, `question_attempts`, `architecture_projects`, foreign keys, unique constraints, and indexes.
  - `V2__seed_curriculum.sql` — seeds baseline categories, lessons, and questions.
- Hibernate is locked to `ddl-auto: validate` so schema drift fails fast instead of mutating production tables.
- To validate against a staging/test PostgreSQL instance before release:
  ```bash
  cd backend && \
  POSTGRES_TEST_URL=jdbc:postgresql://<host>:5432/systemforge_test?sslmode=require \
  POSTGRES_TEST_USERNAME=<user> \
  POSTGRES_TEST_PASSWORD=<pass> \
  mvn test -Dtest=PostgresIntegrationTest
  ```

## 5. Backend Deployment (Render — Docker)
1. Create a new **Web Service** on Render pointing to the GitHub repo.
2. Set **Root Directory** to `backend` and **Runtime** to `Docker` (uses `backend/Dockerfile`).
3. Configure environment variables:
   - `SPRING_PROFILES_ACTIVE=prod`
   - `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`
   - `JWT_SECRET` (generate with `openssl rand -base64 48`)
   - `JWT_COOKIE_SECURE=true`
   - `JWT_COOKIE_DOMAIN=.systemforge.example.com`
   - `JWT_COOKIE_SAME_SITE=Lax`
   - `CORS_ORIGINS=https://systemforge.example.com`
   - `CODE_EXECUTION_MODE=disabled` (keep disabled on Render unless you attach a dedicated isolated Docker/microVM runner service)
4. Set **Health Check Path** to `/actuator/health`.

## 6. Frontend Deployment (Vercel)
1. Import the GitHub repository into Vercel (Root Directory: `.`).
2. Set environment variable:
   - `NEXT_PUBLIC_API_URL=https://api.systemforge.example.com/api/v1`
3. Build command: `npm run build`.

## 7. CORS, Cookies & Cross-Origin Same-Site Subdomains
- Frontend (`https://systemforge.example.com`) and Backend (`https://api.systemforge.example.com`) are **cross-origin, same-site subdomains**.
- Backend sets `Set-Cookie: systemforge_session=...; HttpOnly; Secure; SameSite=Lax; Domain=.systemforge.example.com; Path=/`.
- Backend enforces:
  - Explicit `CORS_ORIGINS=https://systemforge.example.com` with `Access-Control-Allow-Credentials: true` (wildcard `*` is rejected at startup).
  - `OriginValidationFilter` rejecting state-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) from any untrusted `Origin`/`Referer` with `403 Forbidden`.
  - `RateLimitFilter` throttling `/api/v1/auth/*` (10 req/min/IP in prod) and `/api/v1/code/execute` (10 req/min/IP in prod) with `429 Too Many Requests` + `Retry-After`.

## 8. Custom Domain Setup
1. Point `systemforge.example.com` (`A`/`CNAME`) to Vercel and verify HTTPS certificate.
2. Point `api.systemforge.example.com` (`CNAME`) to Render and verify HTTPS certificate.
3. Confirm both domains share the exact registrable root domain (`systemforge.example.com`) so `SameSite=Lax` + `Domain=.systemforge.example.com` cookies transmit reliably.

## 9. Health Checks & Observability
- Liveness/Readiness probe: `GET https://api.systemforge.example.com/actuator/health` → `{"status":"UP"}` (details hidden in prod via `show-details: never`).
- Graceful shutdown (`server.shutdown: graceful`, 20s drain) ensures in-flight requests finish cleanly during rolling deploys.

## 10. Database Backup & Restore
- Enable automated daily PITR backups on your managed PostgreSQL provider.
- Manual logical backup & restore:
  ```bash
  pg_dump "$DATABASE_URL" --format=custom --file=systemforge-$(date +%F).dump
  pg_restore --clean --if-exists --dbname="$DATABASE_URL" systemforge-YYYY-MM-DD.dump
  ```

## 11. Rollback Procedure
- **Frontend (Vercel)**: Promote the previous immutable deployment in Vercel Dashboard (instant).
- **Backend (Render)**: Roll back to the previous Docker image/commit in Render Dashboard.
- **Database**: Never roll back destructive schema changes blindly; prefer forward-compatible additive migrations and restore from PITR snapshot if data corruption occurred.

## 12. Troubleshooting Common Deployment Failures
- **Startup fails with `Could not resolve placeholder 'JWT_SECRET'` or `'DB_URL'`**: Required production env vars are intentionally un-defaulted in `application-prod.yml` to prevent insecure startup. Set them in Render.
- **Login succeeds (200) but `/auth/me` returns 401**: Check that `JWT_COOKIE_DOMAIN=.systemforge.example.com`, `JWT_COOKIE_SECURE=true`, and both frontend and backend are served over HTTPS on the same root domain.
- **403 `Untrusted request Origin` on POST/PUT**: Ensure `CORS_ORIGINS` matches the exact frontend origin (including `https://`, no trailing slash).
- **503 `DISABLED` on Java Code Lab**: Expected in `prod` until an isolated container/microVM execution worker is attached.

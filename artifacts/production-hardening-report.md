# SystemForge — Production Hardening & Deployment Readiness Report

- **Date**: 2026-11-26
- **Final Status**: **READY WITH DOCUMENTED LIMITATIONS**

---

## 1. Issues Discovered & Fixed

| ID | Severity | Issue | Resolution |
| :--- | :---: | :--- | :--- |
| **P0-1** | Critical | Unsafe default `subprocess` Java execution in `application.yml` | Changed default to `disabled` in `application.yml`, `application-staging.yml`, and `application-prod.yml`. Added explicit `prod`-profile guard refusing `subprocess` mode. Hardened `docker` mode (`--user 65534:65534`, `--read-only`, `--network none`, `--memory`, `--cpus`, `--pids-limit 64`, `--cap-drop ALL`, `--security-opt no-new-privileges:true`, `--tmpfs /tmp:rw,noexec,nosuid,size=16m`) with zero fallback to host subprocess. |
| **P0-2** | Critical | Hardcoded fallback `JWT_SECRET` in base `application.yml` | Removed fallback in base/staging/prod configs so startup fails fast if `JWT_SECRET` is missing or `< 32` bytes (`JwtCookieService` enforces ≥ 32 bytes). |
| **P0-3** | Critical | Missing CSRF/Origin protection & subdomain cookie config for `systemforge.example.com` ↔ `api.systemforge.example.com` | Implemented `OriginValidationFilter` rejecting untrusted `Origin`/`Referer` on mutating requests (`403 Forbidden`), rejected wildcard `*` CORS at startup, and added configurable `JWT_COOKIE_DOMAIN` (`.systemforge.example.com`), `JWT_COOKIE_SECURE=true`, and `SameSite=Lax`. |
| **P0-4** | Critical | Missing rate limiting on auth & code execution endpoints | Implemented per-IP sliding-window `RateLimitFilter` returning `429 Too Many Requests` + `Retry-After: 60`. |
| **P0-5** | Critical | Missing `.gitignore` | Created root `.gitignore` excluding `.env*`, `node_modules/`, `.next/`, `backend/target/`, `backend/.data/`, and logs. |
| **P1-1** | High | No production `Dockerfile` or `/actuator/health` probe | Added `spring-boot-starter-actuator` (`/actuator/health` with liveness/readiness probes, `show-details: never`) and multi-stage non-root `backend/Dockerfile` (`eclipse-temurin:21-jre-alpine`, `USER systemforge`, `HEALTHCHECK`, graceful shutdown). |
| **P1-2** | High | Missing `staging`, `prod`, and `postgres-test` profiles | Created `application-staging.yml`, `application-prod.yml` (Swagger disabled, fail-fast DB/JWT env vars), and `application-postgres-test.yml` + `PostgresIntegrationTest`. |
| **P1-3** | High | Frontend `localhost:8080` fallback in production builds | Updated `src/lib/api.ts` so `localhost:8080` is used only in `NODE_ENV === "development"`; production builds require `NEXT_PUBLIC_API_URL`. |
| **P2-1** | Medium | React 19 missing-key warning on `/fundamentals/consistent-hashing` | Replaced RSC JSX `interactiveSlot` prop with serializable `interactiveLab="consistent-hashing"` string prop. Verified **0 console/page errors** across all 80 route × viewport checks. |
| **P2-2** | Medium | Missing HTTP security response headers & Next.js lockfile warning | Added `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `outputFileTracingRoot` in `next.config.ts` and `SecurityConfig.java`. |

---

## 2. Test & Validation Results (Actual Observed Runs)

### Backend (`cd backend && mvn test`)
- **Result**: **BUILD SUCCESS** — **18 / 18 executed tests PASSED**, 0 failures, 0 errors, 1 skipped (`PostgresIntegrationTest`, conditionally enabled via `POSTGRES_TEST_URL`).
  - `ConsistentHashRouterTest`: 2/2 PASS
  - `ElevatorDispatcherTest`: 3/3 PASS
  - `JavaCodeExecutionServiceTest`: 8/8 PASS (valid Java 21, compilation error, runtime exception, timeout, 16KB stdout truncation, restricted API rejection, `disabled` mode, and `prod` profile blocking `subprocess`)
  - `SecurityHardeningTest`: 4/4 PASS (`/actuator/health` + security headers, untrusted Origin 403 + untrusted Referer 403, auth rate-limit 429 + `Retry-After`, short JWT secret fail-fast)
  - `SystemForgeApiIntegrationTest`: 1/1 PASS (Flyway V1+V2, registration, 409 duplicate, 400 validation, 401 invalid login, 401 unauthorized, 404 missing lesson, 400 invalid progress, idempotent bookmarks, and cross-user isolation)

### Frontend (`npm run typecheck && NEXT_PUBLIC_API_URL=https://api.systemforge.example.com/api/v1 npm run build`)
- **TypeScript (`tsc --noEmit`)**: **PASS** (0 errors)
- **Production Build (`next build`)**: **PASS** (**98 / 98** static & SSG routes compiled in 2.9s, zero warnings)

### Full-Stack Live Verification (`http://localhost:3000` + `http://localhost:8080`)
- `/actuator/health`: `{"status":"UP","groups":["liveness","readiness"]}`
- **Playwright Regression (`node scripts/e2e-fullstack-audit.mjs`)**:
  - **80 / 80** route × viewport checks (`20 routes × 1440px, 1280px, 768px, 375px`) returned HTTP 200.
  - **0 console errors / 0 page errors** across all 80 checks.
  - **79 / 80** zero horizontal overflow (1 minor residual `<select>` overflow on `/code-lab` at 375px mobile).
  - **5 / 5 full-stack E2E tests PASSED**: 404 on unknown slug, 600-token Murmur3 ring + RF=3 replicas, Playground templates/add/UML/M/M/1 simulation, real Java 21 execution via Spring Boot, and real user registration + HttpOnly cookie auth + progress & bookmark persistence across reload.

---

## 3. Features Intentionally Disabled in Production & Remaining Limitations

1. **Java Code Lab Public Execution (`CODE_EXECUTION_MODE=disabled` in `prod`)**:
   - Intentionally disabled by default in `application-prod.yml` (returns HTTP `503` with an honest maintenance message) because Render Web Services do not provide a Docker daemon and host subprocess execution is unsafe for untrusted multi-tenant users.
   - To enable in production, deploy a dedicated isolated container/microVM execution worker (e.g., Docker with `--network none --read-only --cap-drop ALL --user 65534:65534` or Fly.io/Firecracker) and set `CODE_EXECUTION_MODE=docker`.
2. **Real PostgreSQL 18 Validation**:
   - Local PostgreSQL 18.6 required an unconfigured SCRAM password and Docker daemon was stopped locally, so `PostgresIntegrationTest` was skipped in this local run.
   - Standard SQL Flyway migrations (`V1__init_schema.sql`, `V2__seed_curriculum.sql`) and `application-postgres-test.yml` are ready; run `PostgresIntegrationTest` against your provisioned PostgreSQL instance before opening public traffic.
3. **ESLint**: `eslint` was not added to `package.json` to avoid introducing extra devDependencies during hardening; TypeScript strict checking (`tsc --noEmit`) and Next.js build validation are enforced.

---

## 4. Exact Commands for Local Verification

```bash
# 1. Backend tests (unit, security, execution, Flyway, MockMvc integration)
cd backend && mvn test

# 2. Real PostgreSQL 18 integration test (once DB credentials are set)
cd backend && \
POSTGRES_TEST_URL=jdbc:postgresql://localhost:5432/systemforge_test \
POSTGRES_TEST_USERNAME=systemforge \
POSTGRES_TEST_PASSWORD=<your-password> \
mvn test -Dtest=PostgresIntegrationTest

# 3. Frontend typecheck & production build
npm run typecheck
NEXT_PUBLIC_API_URL=https://api.systemforge.example.com/api/v1 npm run build

# 4. Run full stack locally
cd backend && SPRING_PROFILES_ACTIVE=local mvn spring-boot:run
npm run dev -- --port 3000

# 5. Full-stack Playwright E2E + responsive regression
node scripts/e2e-fullstack-audit.mjs
```

---

## 5. Manual Steps Required From Owner Before Public Deployment

1. Provision a managed PostgreSQL 16/18 database (Render PostgreSQL / Neon / RDS) and run `PostgresIntegrationTest` against a staging DB to verify live PostgreSQL migrations.
2. Generate a production `JWT_SECRET` (`openssl rand -base64 48`) and set all required backend environment variables in Render (see `docs/ENVIRONMENT_VARIABLES.md`).
3. Deploy `backend/Dockerfile` to Render (`SPRING_PROFILES_ACTIVE=prod`) and map `api.systemforge.example.com` with HTTPS.
4. Deploy the frontend to Vercel with `NEXT_PUBLIC_API_URL=https://api.systemforge.example.com/api/v1` and map `systemforge.example.com` with HTTPS.
5. Verify login, `/actuator/health`, progress persistence, and bookmarks across the custom subdomains before announcing public access.

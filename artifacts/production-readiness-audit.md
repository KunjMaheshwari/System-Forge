# SystemForge — Production Readiness & Security Audit

- **Audit Date**: 2026-11-26
- **Target Topology**:
  - Frontend: `https://systemforge.example.com` (Vercel / Next.js 15)
  - Backend: `https://api.systemforge.example.com` (Render / Spring Boot 3.4 / Java 21)
  - Database: Managed PostgreSQL 16/18

---

## Classification Summary

| Severity | Count | Summary |
| :--- | :---: | :--- |
| **P0 — Critical Security / Data Loss** | 5 | Subprocess Java execution default, hardcoded dev JWT secret fallback, missing CSRF/Origin validation for cookie auth, missing auth/execution rate limiting, missing `.gitignore` |
| **P1 — Deployment Blocker** | 5 | Missing backend `Dockerfile` + `/actuator/health`, missing `staging`/`prod` Spring profiles with fail-fast DB config, frontend `localhost:8080` fallback in prod builds, missing ESLint setup, PostgreSQL integration profile not yet wired |
| **P2 — Important Reliability / UX** | 3 | Mobile 375px horizontal overflow on `/code-lab`, React missing-key warning on `/fundamentals/consistent-hashing`, missing HTTP security response headers |
| **P3 — Non-Critical Improvement** | 2 | Swagger/OpenAPI should be disabled in `prod`, `outputFileTracingRoot` warning in `next.config.ts` |

---

## Detailed Findings

### P0 — Critical Security & Data-Loss Issues
1. **P0-1: Unsafe Default Java Execution Mode (`subprocess`)**
   - `application.yml` defaults `systemforge.execution.mode: subprocess`. Running untrusted user code as a child JVM on the application host exposes host memory, CPU, and environment variables.
   - **Required Fix**: Production profile (`application-prod.yml`) must default to `disabled` (returning HTTP 503 with honest maintenance state) unless `CODE_EXECUTION_MODE=docker` is explicitly enabled and Docker daemon availability is verified. Docker runner must enforce `--user 65534:65534`, `--read-only`, `--network none`, `--memory`, `--cpus`, `--pids-limit 64`, `--cap-drop ALL`, `--security-opt no-new-privileges:true`, `--tmpfs /tmp:rw,noexec,nosuid,size=16m`, and never fall back to `subprocess` in production.
2. **P0-2: Hardcoded Fallback `JWT_SECRET` in Base `application.yml`**
   - A default dev secret exists in `application.yml`. If `JWT_SECRET` is omitted in production, tokens would be signed with a known public key.
   - **Required Fix**: Remove fallback in `application-prod.yml`, enforce fail-fast startup validation (`>= 32` bytes), and require `JWT_COOKIE_SECURE=true` in production.
3. **P0-3: Missing CSRF / Origin Protection for Cross-Origin Same-Site Cookies**
   - `SecurityConfig` disables CSRF without validating `Origin`/`Referer` headers on mutating requests (`POST`/`PUT`/`PATCH`/`DELETE`), and `JwtCookieService` does not yet support configurable `COOKIE_DOMAIN` for `systemforge.example.com` ↔ `api.systemforge.example.com`.
   - **Required Fix**: Implement `OriginValidationFilter` enforcing strict allowlist matching on all mutating requests, reject wildcard CORS with credentials, and configure optional `JWT_COOKIE_DOMAIN` (`.systemforge.example.com`).
4. **P0-4: No Rate Limiting on Authentication & Code Execution Endpoints**
   - `/api/v1/auth/login`, `/api/v1/auth/register`, and `/api/v1/code/execute` lack brute-force and DoS throttling.
   - **Required Fix**: Implement a thread-safe per-IP `RateLimitFilter` returning `429 Too Many Requests` with `Retry-After`.
5. **P0-5: Missing `.gitignore`**
   - Secrets (`.env`), build outputs (`.next/`, `backend/target/`), and local DB files (`backend/.data/`) are not git-ignored.

### P1 — Deployment Blockers
1. **P1-1: No Multi-Stage Production `backend/Dockerfile` or `/actuator/health` Endpoint** — Required for Render container deployment, graceful shutdown, and zero-downtime health probes.
2. **P1-2: Missing `application-staging.yml` & `application-prod.yml` Profiles** — Production needs `ddl-auto: validate`, fail-fast missing DB/JWT env vars, `server.shutdown: graceful`, and disabled OpenAPI UI.
3. **P1-3: Frontend `localhost:8080` Fallback in `src/lib/api.ts`** — Production builds must never call `http://localhost:8080` if `NEXT_PUBLIC_API_URL` is missing.
4. **P1-4: Missing ESLint Configuration** — `npm run lint` must be configured and passing cleanly.
5. **P1-5: Real PostgreSQL Validation Profile** — Need `application-postgres-test.yml` + `PostgresIntegrationTest` to validate Flyway V1/V2 migrations and CRUD/isolation against PostgreSQL 18 (local PostgreSQL currently requires an unconfigured SCRAM password and Docker daemon is stopped).

### P2 — Important Reliability & UX Issues
1. **P2-1**: `/code-lab` overflows horizontally at `375px` mobile due to `<SectionHeader>` action wrapper (`shrink-0`) + wide `<select>`.
2. **P2-2**: React `Each child in a list should have a unique "key" prop` warning on `/fundamentals/consistent-hashing`.
3. **P2-3**: Add standard HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) on both backend and Next.js responses.

### P3 — Non-Critical Improvements
1. **P3-1**: Disable Swagger UI in `prod` profile.
2. **P3-2**: Silence Next.js `outputFileTracingRoot` lockfile warning in `next.config.ts`.

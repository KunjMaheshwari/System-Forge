# SystemForge — Environment Variables Reference

Never commit real secrets to Git. Set secrets only in Vercel / Render / CI secret managers or an untracked local `.env` file.

## Frontend (Vercel / Next.js)

| Variable | Visibility | Required in Prod | Purpose | Example |
| :--- | :--- | :---: | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | **Public** (browser) | Yes | Base URL of the Spring Boot `/api/v1` backend. Never set to `localhost` in production. | `https://api.systemforge.example.com/api/v1` |

> **Security rule**: Never put `JWT_SECRET`, `DB_PASSWORD`, or any private key in a `NEXT_PUBLIC_*` variable.

## Backend (Render / Spring Boot)

| Variable | Visibility | Required in Prod | Default (`prod`) | Purpose |
| :--- | :--- | :---: | :--- | :--- |
| `SPRING_PROFILES_ACTIVE` | Config | Yes | `prod` | Selects Spring profile (`local`, `staging`, `prod`). |
| `SERVER_PORT` | Config | No | `8080` | HTTP port bound by Tomcat. |
| `DB_URL` | **Secret / Config** | **Yes** | *(none — fail fast)* | PostgreSQL JDBC URL with TLS (`jdbc:postgresql://host:5432/systemforge?sslmode=require`). |
| `DB_USERNAME` | **Secret** | **Yes** | *(none — fail fast)* | PostgreSQL username. |
| `DB_PASSWORD` | **Secret** | **Yes** | *(none — fail fast)* | PostgreSQL password. |
| `JWT_SECRET` | **Secret** | **Yes** | *(none — fail fast)* | ≥ 32-byte (recommended 64-char random) HMAC-SHA256 signing key. Generate via `openssl rand -base64 48`. |
| `JWT_EXPIRATION_SECONDS` | Config | No | `604800` (7d) | Session JWT & cookie lifetime in seconds. |
| `JWT_COOKIE_SECURE` | Config | Yes | `true` | Marks session cookie `Secure` (HTTPS only). |
| `JWT_COOKIE_DOMAIN` | Config | Yes | `.systemforge.example.com` | Shared parent domain for cross-origin same-site subdomain cookie delivery. Leave empty for `localhost`. |
| `JWT_COOKIE_SAME_SITE` | Config | No | `Lax` | SameSite cookie attribute (`Lax` for same-site subdomains). |
| `CORS_ORIGINS` | Config | Yes | `https://systemforge.example.com` | Comma-separated explicit origin allowlist (wildcard `*` is rejected at startup). |
| `RATELIMIT_AUTH_PER_MIN` | Config | No | `10` | Per-IP login/register requests allowed per minute. |
| `RATELIMIT_CODE_PER_MIN` | Config | No | `10` | Per-IP Java execution requests allowed per minute. |
| `CODE_EXECUTION_MODE` | Config | No | `disabled` | `disabled` (safe default in prod), `docker` (hardened container runner), or `subprocess` (blocked in `prod`). |
| `CODE_TIMEOUT_SECONDS` | Config | No | `5` | Max compile/run duration per submission. |
| `CODE_MAX_MEMORY_MB` | Config | No | `128` | Max heap/container memory per submission. |
| `CODE_DOCKER_IMAGE` | Config | No | `eclipse-temurin:21-jdk-alpine` | Container image used when `CODE_EXECUTION_MODE=docker`. |

## PostgreSQL Integration Test Profile (`postgres-test`)

| Variable | Visibility | Purpose |
| :--- | :--- | :--- |
| `POSTGRES_TEST_URL` | Config | JDBC URL of a dedicated test PostgreSQL 16/18 database (enables `PostgresIntegrationTest`). |
| `POSTGRES_TEST_USERNAME` | **Secret** | Test PostgreSQL username. |
| `POSTGRES_TEST_PASSWORD` | **Secret** | Test PostgreSQL password. |

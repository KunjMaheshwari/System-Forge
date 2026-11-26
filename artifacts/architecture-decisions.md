# SystemForge — Architecture Decision Records (ADRs)

## ADR-001: Modular Monolith Backend (Spring Boot 3.4 + Java 21)
- **Decision**: Implement the backend as a single Spring Boot 3.4 modular monolith (`backend/`) rather than microservices.
- **Rationale**: At this stage, splitting Auth, Curriculum, Progress, Bookmarks, Architectures, and Code Execution into separate networked services adds deployment, tracing, and distributed-transaction overhead with zero scaling benefit. Clear package boundaries (`controller`, `repository`, `entity`, `dto`, `security`, `exception`, `execution`, `algorithms`) allow clean extraction later—especially `JavaCodeExecutionService`, which is the first natural candidate to isolate into a dedicated sandboxed worker service in production.

## ADR-002: HttpOnly SameSite=Lax JWT Cookies Instead of `localStorage` Tokens
- **Decision**: Issue signed HMAC-SHA256 JWTs inside `HttpOnly`, `SameSite=Lax` cookies (`systemforge_session`) and send frontend requests with `credentials: "include"`.
- **Rationale**: Storing bearer tokens in `localStorage` exposes credentials to any XSS vector. HttpOnly cookies are inaccessible to client-side JavaScript while preserving stateless JWT verification on the Spring Boot API. In production over HTTPS, set `JWT_COOKIE_SECURE=true` and provide a ≥ 64-char random `JWT_SECRET`.

## ADR-003: PostgreSQL Primary Schema + Flyway Migrations + Local H2 Dev Profile
- **Decision**: Author normalized SQL migrations (`V1__init_schema.sql`, `V2__seed_curriculum.sql`) using standard SQL (`TIMESTAMP WITH TIME ZONE`, UUID primary keys, foreign keys, unique constraints, indexes) targeting PostgreSQL by default, with an opt-in `local` profile using file-backed H2 in `MODE=PostgreSQL`.
- **Rationale**: Ensures identical Flyway migrations run in production PostgreSQL, Docker Compose, JUnit integration tests, and passwordless local dev environments when a local PostgreSQL password is not configured.

## ADR-004: Reusable `<LessonLayout>` Engine + Structured TypeScript Curriculum Registry
- **Decision**: Replace hardcoded per-lesson pages with a single `<LessonLayout>` component driven by typed curriculum modules (`src/data/lessons/`) and Next.js App Router SSG dynamic routes (`/fundamentals/[slug]`, `/hld/[slug]`, `/lld/[slug]`, `/patterns/[slug]`, `/questions/[slug]`, `/companies/[slug]`).
- **Rationale**: Eliminates code duplication across 62 lessons, guarantees 100% consistent Editorial Engineering typography and 3-column textbook ergonomics, generates static metadata and proper 404s, and mirrors the backend `lessons` table schema for seamless CMS/database migration.

## ADR-005: Isolated Java 21 Execution Service (Docker Preferred, Subprocess Local Fallback)
- **Decision**: Never simulate or fake Java test passes. Compile and execute submitted Java 21 code in a per-request temporary workspace using `javac --release 21` and an isolated child JVM (`-Xmx128m`, 5s timeout, static API blocklist, guaranteed cleanup), with `CODE_EXECUTION_MODE=docker` (`--network none --memory 128m --cpus 0.5`) supported for production container isolation.
- **Trade-off / Security Boundary**: Local `subprocess` mode is safe for single-developer local learning but **not** sufficient for untrusted public multi-tenant traffic; production deployments **must** run `CODE_EXECUTION_MODE=docker` (or gVisor/Firecracker microVMs).

## ADR-006: Deterministic Simulation Models & Truthful Progress
- **Decision**: Compute Consistent Hashing ring metrics (distribution, σ deviation, rebalance delta, rack-aware replicas) from real Murmur3-32 ring tokens, model Architecture Playground utilization/latency with an explicit M/M/1-inspired deterministic formula labeled *"Simulated"*, and start every new user at 0% completed lessons with zero fabricated XP or streaks.
- **Rationale**: Technical learners immediately lose trust in platforms that display hardcoded metrics or fake test passes.

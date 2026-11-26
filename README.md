# SystemForge

**Understand the architecture. Engineer the system. Defend the trade-offs.**

SystemForge is a full-stack system design learning and technical interview preparation platform built for software engineers. It combines a structured engineering textbook (distributed systems fundamentals, 20 high-level design blueprints, 14 Java 21 low-level design systems, and 22 Gang of Four patterns) with deterministic interactive laboratories and a Spring Boot 3.4 / Java 21 backend.

[![Next.js](https://img.shields.io/badge/Next.js-15.5-0A0A0A?style=flat-square&logo=next.js&logoColor=F5F3EE)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-0A0A0A?style=flat-square&logo=react&logoColor=F5F3EE)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-0A0A0A?style=flat-square&logo=typescript&logoColor=F5F3EE)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0A0A0A?style=flat-square&logo=tailwindcss&logoColor=F5F3EE)](https://tailwindcss.com/)
[![Java](https://img.shields.io/badge/Java-21-0A0A0A?style=flat-square&logo=openjdk&logoColor=F97316)](https://openjdk.org/projects/jdk/21/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4.5-0A0A0A?style=flat-square&logo=springboot&logoColor=F5F3EE)](https://spring.io/projects/spring-boot)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16%2F18-0A0A0A?style=flat-square&logo=postgresql&logoColor=F5F3EE)](https://www.postgresql.org/)
[![Playwright](https://img.shields.io/badge/Playwright-E2E-0A0A0A?style=flat-square&logo=playwright&logoColor=F5F3EE)](https://playwright.dev/)

[Repository](https://github.com/KunjMaheshwari/System-Forge) · [Deployment Guide](docs/DEPLOYMENT.md) · [Environment Variables](docs/ENVIRONMENT_VARIABLES.md) · [Architecture Decisions](artifacts/architecture-decisions.md)

<br />

![SystemForge Dashboard](docs/assets/screenshots/dashboard.png)

---

## Table of Contents

- [Why SystemForge Exists](#why-systemforge-exists)
- [Product Showcase](#product-showcase)
- [Engineering Curriculum](#engineering-curriculum)
- [Interactive Engineering Laboratories](#interactive-engineering-laboratories)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [API Overview](#api-overview)
- [Engineering Decisions](#engineering-decisions)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Why SystemForge Exists

System design is not about memorizing box-and-arrow diagrams. It is about reasoning from first principles under concrete constraints: latency budgets, consistency models, partition tolerances, storage amplification, lock contention, and partial failure modes.

Most interview prep resources either stay purely theoretical or reduce complex distributed systems to generic checklists. SystemForge approaches engineering education through five connected layers:

1. **First-Principles Fundamentals** — Storage internals (B+Trees vs. LSM-Trees), transport protocols (HTTP/3 over QUIC, gRPC), caching failure modes, Raft quorums, and transactional outbox patterns.
2. **Structured Architectural Reasoning** — 20 High-Level Design blueprints following a consistent 16-part specification (requirements, capacity math, APIs, schemas, data flow, scaling, bottlenecks, and failure recovery).
3. **Deterministic Interactive Laboratories** — Manipulate a real Murmur3-32 consistent hash ring with virtual nodes and rack-aware replicas, or inject node failures into an M/M/1 queuing model.
4. **Java 21 Low-Level Design & Execution** — Study SOLID boundaries, concurrency primitives (`ReentrantLock`, `ConcurrentSkipListMap`, sealed state machines), and execute real Java 21 code against a Spring Boot compilation service.
5. **Honest Progress & Interview Rubrics** — Zero fabricated streaks, XP, or placeholder test passes. Progress starts at `0 / 63` and reflects actual activity persisted to PostgreSQL (or local browser storage in guest mode).

---

## Product Showcase

### Engineering Fundamentals

Structured modules designed with a calm, three-column reading layout: collapsible category navigation, a 780px optimal reading column, and a sticky table of contents.

![SystemForge Engineering Fundamentals](docs/assets/screenshots/fundamentals.png)

### Distributed Systems Laboratory

A live deterministic Murmur3-32 hash ring where joining/crashing nodes, toggling 150x virtual nodes (600 tokens), and enabling rack-aware replication (`RF=3`) immediately recompute shard allocation, standard deviation (σ), and modulo vs. ring rebalance deltas.

![Consistent Hashing Interactive Laboratory](docs/assets/screenshots/consistent-hashing.png)

### Architecture Playground

Compose topologies from 13 infrastructure components, switch between 5 system templates, inspect class-level LLD/UML diagrams, inject cache/node failures, and observe deterministic queuing utilization and latency.

![SystemForge Architecture Playground](docs/assets/screenshots/architecture-playground.png)

### Java Engineering Lab

Write and run real Java 21 concurrency and LLD implementations—such as a direction-aware, starvation-free LOOK `ElevatorDispatcher`—compiled with `javac --release 21` and executed via `POST /api/v1/code/execute`.

![SystemForge Java Code Lab](docs/assets/screenshots/java-code-lab.png)

### High-Level Design & Low-Level Design Lessons

Every HLD blueprint and Java 21 LLD lesson renders through the shared `<LessonLayout>` engine with ASCII architecture/UML diagrams, annotated code blocks, trade-offs, interview follow-ups, knowledge checks, and bookmark/completion sync.

![High-Level Design Lesson — URL Shortener](docs/assets/screenshots/hld-lesson.png)

![Low-Level Design Lesson — Elevator System](docs/assets/screenshots/lld-lesson.png)

### Design Patterns & Responsive Reading Experience

All 22 Gang of Four patterns are filterable by category and linked to individual Java 21 lessons. Every route is verified across `1440px`, `1280px`, `768px`, and `375px` viewports.

![Gang of Four Design Patterns Catalog](docs/assets/screenshots/design-patterns.png)

| Mobile Dashboard (`375px`) | Mobile Textbook Lesson (`375px`) |
| :---: | :---: |
| ![SystemForge Mobile Dashboard](docs/assets/screenshots/dashboard-mobile.png) | ![SystemForge Mobile Lesson](docs/assets/screenshots/lesson-mobile.png) |

---

## Engineering Curriculum

All curriculum counts in the sidebar are derived directly from the typed content registry in `src/data/lessons/`:

| Domain | Count | Implemented Scope |
| :--- | :---: | :--- |
| **Fundamentals** (`/fundamentals/[slug]`) | 7 modules | **Networking** (DNS, TCP/UDP, TLS 1.3, HTTP/3, gRPC, WebSockets, L4/L7 proxies, connection pooling), **Databases** (B+Trees vs. LSM-Trees, WAL, MVCC, ACID isolation, replication, sharding), **Caching** (Cache-aside, write-through/back, LRU/LFU, TTL jitter, stampede/penetration/avalanche), **Consistent Hashing** (Murmur3-32 ring, virtual nodes, rack-aware replication), **Distributed Systems** (CAP, PACELC, quorums, Raft, fencing tokens, idempotency), **Messaging** (Kafka, RabbitMQ, consumer groups, DLQs, Transactional Outbox, CQRS, Sagas), **Scalability & Reliability** (Token Bucket, Sliding Window, backpressure, SLI/SLO/SLA). |
| **High-Level Design** (`/hld/[slug]`) | 20 blueprints | URL Shortener, WhatsApp, Instagram, Twitter/X, YouTube, Netflix, Uber, Google Drive, Dropbox, Notification Service, Chat Application, E-Commerce Platform, Payment System, News Feed, Search Autocomplete, Rate Limiter, Distributed Cache, File Storage Service, Ticket Booking System, Food Delivery Platform. |
| **Low-Level Design** (`/lld/[slug]`) | 14 Java 21 systems | Elevator System (LOOK), Parking Lot, Token Bucket Rate Limiter, Splitwise, Movie Ticket Booking, Vending Machine (sealed states), Library Management, Chess, Snake & Ladder, ATM (State + Chain of Responsibility), Food Ordering, Hotel Booking, Notification System, Logging Framework. |
| **Design Patterns** (`/patterns/[slug]`) | 22 GoF patterns | **Creational** (Singleton, Factory Method, Abstract Factory, Builder, Prototype), **Structural** (Adapter, Bridge, Composite, Decorator, Facade, Flyweight, Proxy), **Behavioral** (Strategy, Observer, Command, State, Template Method, Chain of Responsibility, Iterator, Mediator, Memento, Visitor). |
| **Interview Questions** (`/questions/[slug]`) | 10 rubrics | Structured prompts across HLD, LLD, Distributed Systems, Databases, Networking, Caching, Java 21, Design Patterns, and Trade-offs—with search, filters, random selector, and a 45-minute mock timer. |
| **Company Guides** (`/companies/[slug]`) | 9 guides | Google, Amazon, Meta, Microsoft, Netflix, Uber, Apple, Adobe, and Oracle—explicitly distinguishing community-reported practice prompts from verified company materials. |

---

## Interactive Engineering Laboratories

### 1. Consistent Hashing Laboratory (`/fundamentals/consistent-hashing`)
- **Algorithm**: Deterministic 32-bit Murmur3 hashing (`murmur3_32`) shared identically between `src/components/ConsistentHashLab.tsx` and `backend/.../ConsistentHashRouter.java`.
- **Why it beats modulo partitioning**: Naive `hash(key) % N` remaps `(N - 1) / N` (~99% in a 100-node cluster) of keys when one node crashes, triggering a cache stampede. Consistent hashing limits movement to `K / N` keys on average.
- **Virtual nodes & rack-aware replicas**: Toggling `Enable vNodes (150x)` inserts 150 tokens per physical host (600 tokens for 4 nodes), computing real standard deviation (σ) from the live shard counts. Setting `RF=2` or `RF=3` runs `routeReplicas` clockwise while skipping duplicate physical hosts and racks.

### 2. Architecture Playground (`/playground`)
- **Capabilities**: 5 pre-built templates (URL Shortener, WhatsApp, Instagram, E-Commerce, Video Streaming), 13 addable component types, inline property editing, node failure injection, class-level `LLD / UML` view, JSON export, and persistence (`POST /api/v1/architectures` when signed in, or `localStorage` in guest mode).
- **Simulation assumptions**: The `Simulation` mode uses an explicit deterministic M/M/1-inspired queuing model (`utilization = effectiveLoad / (replicas * capacityPerReplica)`, `latency = baseLatency / (1 - rho)`). Failing a `Redis Cache` node amplifies downstream `Database` load by `2.5x`. All values are explicitly labeled as simulated and do not represent production benchmarks.

### 3. Java Code Lab (`/code-lab`)
- **Execution flow**: Submits source code to `POST /api/v1/code/execute`. `JavaCodeExecutionService` validates against restricted API patterns, writes to an ephemeral temporary directory, compiles with `javac --release 21`, runs with a 5-second timeout and `-Xmx128m` heap limit, truncates output at 16 KB, and deletes the workspace in a `finally` block.
- **Security boundary & limitations**:
  - `application-prod.yml` sets `CODE_EXECUTION_MODE=disabled` by default (returning HTTP `503`) and explicitly refuses `subprocess` execution when the `prod` profile is active.
  - When `CODE_EXECUTION_MODE=docker` is configured on a Docker-enabled host, execution runs inside an ephemeral non-root container (`--user 65534:65534 --read-only --network none --memory 128m --cpus 0.5 --pids-limit 64 --cap-drop ALL --security-opt no-new-privileges:true`). If Docker is unreachable, the API returns `503` rather than falling back to host subprocess execution.
  - Local development (`SPRING_PROFILES_ACTIVE=local`) uses `subprocess` mode for single-developer convenience.

---

## System Architecture

```mermaid
flowchart TD
    User[Browser / Engineer] --> FE[Next.js 15 App Router Frontend]
    FE -->|Typed API Client + HttpOnly Cookie| RL[RateLimitFilter]
    RL --> OV[OriginValidationFilter / CORS]
    OV --> JWT[JwtAuthFilter + Spring Security]
    JWT --> API[Spring Boot 3.4 REST Controllers]
    API --> JPA[Spring Data JPA + Flyway Migrations]
    JPA --> DB[(PostgreSQL 16/18)]
    API --> EXEC[JavaCodeExecutionService]
    EXEC -->|prod: docker mode| DOCK[Hardened Ephemeral Container]
    EXEC -->|local profile only| SUB[Isolated Temp Subprocess]
```

**Request flow highlights:**
- **Public learning mode**: Curriculum pages (`98` static/SSG routes) and `GET /api/v1/lessons/**` work without authentication.
- **Authenticated state sync**: Registration and login issue an `HttpOnly`, `SameSite=Lax` HMAC-SHA256 JWT cookie (`systemforge_session`). No tokens are stored in `localStorage`.
- **Cross-origin same-site protection**: For `https://systemforge.example.com` → `https://api.systemforge.example.com`, CORS rejects wildcards at startup, `OriginValidationFilter` blocks untrusted `Origin`/`Referer` headers on mutating requests (`403`), and `RateLimitFilter` throttles auth and code execution endpoints (`429` + `Retry-After`).

---

## Technology Stack

Verified directly against `package.json` and `backend/pom.xml`:

- **Frontend**: Next.js `15.5` (App Router, SSG), React `19`, TypeScript `5.8`, Tailwind CSS `4`, Lucide React, `Geist` + `JetBrains Mono` (`next/font/google`).
- **Backend**: Java `21`, Spring Boot `3.4.5`, Spring Web, Spring Security, Spring Data JPA, Jakarta Bean Validation, Spring Boot Actuator, JJWT `0.12.6`, Springdoc OpenAPI `2.8.6`, Apache Maven.
- **Persistence**: PostgreSQL (`postgresql` JDBC driver), Flyway (`flyway-core`, `flyway-database-postgresql`), H2 (`MODE=PostgreSQL` for unit tests and optional `local` dev profile).
- **Testing**: Playwright (E2E & 4-viewport responsive regression), JUnit 5, Spring MockMvc, Spring Security Test, Mockito.
- **Infrastructure & Deployment Targets**: Multi-stage non-root `backend/Dockerfile` (`eclipse-temurin:21-jre-alpine`), `docker-compose.yml` (PostgreSQL + Redis), documented deployment for Vercel (frontend) + Render (backend) + Managed PostgreSQL.

---

## Repository Structure

```text
SystemDesignWebsite/
├── src/
│   ├── app/                      # Next.js 15 App Router pages & dynamic [slug] routes
│   ├── components/               # AppShell, LessonLayout, ConsistentHashLab, EditorialPrimitives
│   ├── context/                  # PlatformContext (auth, progress, bookmarks, guest fallback)
│   ├── data/lessons/             # Typed curriculum modules (fundamentals, hld, lld, patterns, questions, companies)
│   ├── lib/api.ts                # Centralized typed API client (credentials: "include")
│   └── types/lesson.ts           # Shared TypeScript domain contracts
├── backend/
│   ├── Dockerfile                # Multi-stage Java 21 non-root container with /actuator/health
│   ├── pom.xml                   # Spring Boot 3.4.5 / Java 21 Maven configuration
│   └── src/
│       ├── main/java/com/systemforge/api/
│       │   ├── algorithms/       # ElevatorDispatcher (LOOK), ConsistentHashRouter (Murmur3-32)
│       │   ├── controller/       # REST controllers (/api/v1/*)
│       │   ├── dto/              # Validated Java 21 request/response records
│       │   ├── entity/           # JPA entities
│       │   ├── exception/        # GlobalExceptionHandler
│       │   ├── execution/        # JavaCodeExecutionService (disabled / docker / local subprocess)
│       │   ├── repository/       # Spring Data JPA repositories
│       │   └── security/         # SecurityConfig, JwtCookieService, JwtAuthFilter, OriginValidationFilter, RateLimitFilter
│       ├── main/resources/       # application*.yml (base, local, staging, prod) + Flyway V1/V2 SQL migrations
│       └── test/                 # JUnit 5, MockMvc, security, execution, and PostgreSQL integration tests
├── docs/
│   ├── DEPLOYMENT.md             # Vercel + Render + Managed PostgreSQL deployment runbook
│   ├── ENVIRONMENT_VARIABLES.md  # Complete public vs. secret environment variable reference
│   └── assets/screenshots/       # Actual captured desktop & mobile screenshots
├── scripts/                      # Playwright audit & screenshot automation scripts
├── artifacts/                    # Architecture decisions, audit reports, and hardening reports
├── docker-compose.yml            # Local PostgreSQL & Redis stack
└── .env.example                  # Safe environment variable template
```

---

## Getting Started

### Prerequisites
- **Node.js** 20+ and **npm**
- **Java 21+** (`javac` and `java` on `PATH`)
- **Apache Maven** 3.9+
- **PostgreSQL 16/18** (or Docker Compose) — optional if using the `local` H2 PostgreSQL-mode profile

### 1. Clone and Install Frontend Dependencies
```bash
git clone https://github.com/KunjMaheshwari/System-Forge.git
cd System-Forge
npm install
cp .env.example .env
```

### 2. Start the Backend (Choose One)

**Option A — Quick Local Mode (no external PostgreSQL setup required):**
```bash
cd backend && SPRING_PROFILES_ACTIVE=local mvn spring-boot:run
```

**Option B — With PostgreSQL via Docker Compose:**
```bash
docker compose up -d
cd backend && DB_URL=jdbc:postgresql://localhost:5432/systemforge \
  DB_USERNAME=systemforge DB_PASSWORD=systemforge_dev \
  JWT_SECRET=$(openssl rand -base64 48) \
  mvn spring-boot:run
```

### 3. Start the Frontend
```bash
npm run dev -- --port 3000
```
Open `http://localhost:3000`. Backend health is available at `http://localhost:8080/actuator/health` and OpenAPI UI (non-prod) at `http://localhost:8080/swagger-ui.html`.

### 4. Run Tests & Production Builds
```bash
# Backend JUnit 5, security, algorithm, execution, and MockMvc integration tests
cd backend && mvn test

# Frontend TypeScript check & production build (98 routes)
npm run typecheck
npm run build

# Full-stack Playwright E2E & responsive regression (requires both servers running)
node scripts/e2e-fullstack-audit.mjs
```

---

## Environment Configuration

Copy `.env.example` for local use. See [docs/ENVIRONMENT_VARIABLES.md](docs/ENVIRONMENT_VARIABLES.md) for the complete reference.

| Variable | Scope | Notes |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Frontend (Public) | Backend `/api/v1` URL (required in production builds; never `localhost` in prod). |
| `SPRING_PROFILES_ACTIVE` | Backend | `local`, `staging`, or `prod`. |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | Backend (Secret) | Required in `staging`/`prod` (no fallback defaults; fails fast on startup). |
| `JWT_SECRET` | Backend (Secret) | Minimum 32 bytes; generate with `openssl rand -base64 48`. Never expose to frontend. |
| `JWT_COOKIE_SECURE`, `JWT_COOKIE_DOMAIN` | Backend | Set `true` and `.systemforge.example.com` for HTTPS same-site subdomains. |
| `CORS_ORIGINS` | Backend | Explicit origin allowlist; wildcard `*` is rejected at startup. |
| `CODE_EXECUTION_MODE` | Backend | `disabled` (prod default), `docker` (hardened container), or `subprocess` (local only; blocked in `prod`). |

---

## API Overview

Verified against `backend/src/main/java/com/systemforge/api/controller/`:

| Domain | Method | Endpoint | Purpose |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/v1/auth/register` | Register account, hash password (BCrypt 12), set HttpOnly JWT cookie |
| **Auth** | `POST` | `/api/v1/auth/login` | Authenticate credentials and issue HttpOnly JWT cookie |
| **Auth** | `POST` | `/api/v1/auth/logout` | Clear session cookie (`204`) |
| **Auth** | `GET` | `/api/v1/auth/me` | Return authenticated user profile (`401` if unauthenticated) |
| **Lessons** | `GET` | `/api/v1/lessons` | Paginated published lessons (optional `?category=`) |
| **Lessons** | `GET` | `/api/v1/lessons/{slug}` | Retrieve lesson by slug (`404` if missing) |
| **Lessons** | `GET` | `/api/v1/lessons/categories` | List curriculum categories |
| **Lessons** | `GET` | `/api/v1/lessons/search?q=` | Search published lessons by title/description |
| **Progress** | `GET` | `/api/v1/progress` | List authenticated user's lesson progress |
| **Progress** | `GET` | `/api/v1/progress/{lessonSlug}` | Get progress for a specific lesson |
| **Progress** | `PUT` | `/api/v1/progress/{lessonSlug}` | Upsert lesson status (`NOT_STARTED` / `IN_PROGRESS` / `COMPLETED`) and percentage |
| **Bookmarks** | `GET` | `/api/v1/bookmarks` | List authenticated user's bookmarks |
| **Bookmarks** | `POST` | `/api/v1/bookmarks/{lessonSlug}` | Idempotently bookmark a lesson |
| **Bookmarks** | `DELETE` | `/api/v1/bookmarks/{lessonSlug}` | Remove a bookmark |
| **Questions** | `GET` | `/api/v1/questions` | Paginated interview questions (optional `?category=`) |
| **Questions** | `GET` | `/api/v1/questions/{slug}` | Retrieve question by slug |
| **Questions** | `POST` | `/api/v1/questions/{id}/attempts` | Record a user's practice attempt |
| **Architectures** | `GET` / `POST` | `/api/v1/architectures` | List or create user-owned architecture diagrams |
| **Architectures** | `GET` / `PUT` / `DELETE` | `/api/v1/architectures/{id}` | Read, update, or delete an architecture diagram (strict user isolation) |
| **Code Lab** | `POST` | `/api/v1/code/execute` | Compile and run Java 21 code (`503` when disabled/unavailable) |
| **Health** | `GET` | `/actuator/health` | Liveness & readiness probe for container orchestration |

---

## Engineering Decisions

Full records are maintained in [artifacts/architecture-decisions.md](artifacts/architecture-decisions.md).

1. **Modular Monolith vs. Microservices**
   - *Problem*: Organizing auth, curriculum, progress, bookmarks, architecture persistence, and Java execution cleanly without operational sprawl.
   - *Approach*: Single Spring Boot 3.4 modular monolith with strict package separation.
   - *Trade-off*: Eliminates distributed transactions and network hops for MVP; `JavaCodeExecutionService` is isolated behind a clean service interface so it can be extracted into a dedicated sandboxed worker later.
2. **HttpOnly `SameSite=Lax` JWT Cookies + Origin Validation**
   - *Problem*: Securing session tokens across same-site subdomains (`systemforge.example.com` ↔ `api.systemforge.example.com`).
   - *Approach*: Signed JWT in an `HttpOnly` cookie paired with `OriginValidationFilter` and explicit CORS allowlist.
   - *Trade-off*: Prevents XSS token theft from `localStorage`, while requiring explicit `JWT_COOKIE_DOMAIN` and HTTPS in production.
3. **Fail-Safe Java Execution Sandboxing**
   - *Problem*: Executing arbitrary user Java code safely on public infrastructure.
   - *Approach*: Default to `disabled` in `application-prod.yml`, block `subprocess` when `prod` is active, and require hardened Docker container flags when `docker` mode is enabled.
   - *Trade-off*: Public code execution remains unavailable on container-less PaaS hosts (such as standard Render Web Services) until a dedicated container/microVM runner is provisioned.
4. **Static Generation (SSG) + Dynamic User Overlay**
   - *Problem*: Delivering instant page loads for 63 lessons and 98 routes while supporting personalized progress and bookmarks.
   - *Approach*: Prerender all curriculum routes via Next.js `generateStaticParams` and hydrate user state client-side via `PlatformContext`.
   - *Trade-off*: Sub-second static reading performance and guest usability without requiring a database round-trip to read public lessons; CMS-driven dynamic editing would later shift lessons to ISR/SSR.

---

## Roadmap

### Implemented
- Editorial Engineering design system across all desktop, tablet, and mobile viewports
- 63 structured textbook lessons (7 Fundamentals modules, 20 HLD blueprints, 14 Java 21 LLD systems, 22 GoF patterns), 10 interview rubrics, and 9 company guides
- Live Murmur3-32 Consistent Hashing Lab (virtual nodes, σ deviation, rack-aware `RF=1..3`)
- Architecture Playground (5 templates, 13 components, failure injection, LLD/UML view, deterministic M/M/1 simulation, JSON export, persistence)
- Java 21 Code Lab with real Spring Boot compilation/execution (`javac --release 21`) and `prod` fail-safe
- Spring Boot 3.4 backend with Flyway PostgreSQL migrations, HttpOnly JWT auth, Origin/CSRF validation, rate limiting, Actuator health, and multi-stage Dockerfile

### In Progress
- Running `PostgresIntegrationTest` against a managed PostgreSQL 18 staging database
- Attaching a dedicated isolated container/microVM worker to re-enable Java Code Lab execution in production

### Planned
- Interactive Raft consensus and Token Bucket / Sliding Window visual simulations
- Multi-region failover and observability/tracing laboratories
- Expanded Java 21 LLD test harnesses with JUnit assertions per exercise
- Spaced-repetition review scheduling backed by `user_progress` timestamps

---

## Contributing

1. Fork the repository and create a feature branch (`git checkout -b feat/your-topic`).
2. Preserve the Editorial Engineering design system (no gradients, glassmorphism, neon colors, or fabricated metrics).
3. Run all verification checks before opening a pull request:
   ```bash
   npm run typecheck && npm run build
   cd backend && mvn test
   ```
4. Submit a pull request explaining the architectural or pedagogical improvement and how it was verified.

---

## License

Licensing has not yet been specified for this repository.

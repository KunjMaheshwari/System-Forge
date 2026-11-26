# SystemForge README Quality & Validation Report

**Date**: 2026-11-26  
**Target**: `README.md` + `docs/assets/screenshots/*`  
**Status**: Complete & Verified

---

## 1. Screenshots Captured (10 / 10)

All screenshots were captured directly from the running SystemForge production frontend (`http://localhost:3000`, `npm run start`, zero dev-mode overlay) connected to the live Spring Boot 3.4 / Java 21 backend (`http://localhost:8080`, `SPRING_PROFILES_ACTIVE=local`) using `scripts/capture-readme-screenshots.mjs` via Playwright Chromium.

| File | Route / Interactive State | Viewport | Image Dimensions | Status |
| :--- | :--- | :---: | :---: | :---: |
| `docs/assets/screenshots/dashboard.png` | `/` (Overview dashboard, live API connected) | `1440×1000` | `1440×1000` | Verified |
| `docs/assets/screenshots/fundamentals.png` | `/fundamentals` (7 Fundamentals modules catalog) | `1440×1000` | `1440×1000` | Verified |
| `docs/assets/screenshots/consistent-hashing.png` | `/fundamentals/consistent-hashing` (Node D active, 150x vNodes, 600 tokens, `RF=3` rack-aware) | `1440×1000` | `1440×1000` | Verified |
| `docs/assets/screenshots/architecture-playground.png` | `/playground` (Simulation mode active, M/M/1 queuing model, Redis Cluster inspector) | `1440×1000` | `1440×1000` | Verified |
| `docs/assets/screenshots/java-code-lab.png` | `/code-lab` (Real `javac --release 21` execution via `POST /api/v1/code/execute`, LOOK invariant pass visible) | `1440×1000` | `1440×1000` | Verified |
| `docs/assets/screenshots/hld-lesson.png` | `/hld/url-shortener` (Three-column editorial textbook layout) | `1440×1000` | `1440×1000` | Verified |
| `docs/assets/screenshots/lld-lesson.png` | `/lld/elevator-system` (Java 21 LLD textbook layout) | `1440×1000` | `1440×1000` | Verified |
| `docs/assets/screenshots/design-patterns.png` | `/patterns` (22 GoF Design Patterns catalog) | `1440×1000` | `1440×1000` | Verified |
| `docs/assets/screenshots/dashboard-mobile.png` | `/` (Responsive mobile view) | `375×812` (`2x`) | `750×1624` | Verified |
| `docs/assets/screenshots/lesson-mobile.png` | `/fundamentals/consistent-hashing` (Responsive mobile lesson) | `375×812` (`2x`) | `750×1624` | Verified |

---

## 2. README Sections Completed (15 / 15)

- [x] **Hero Section** — Title, engineering tagline, concise value proposition, verified tech stack badges (`Next.js 15.5`, `React 19`, `TypeScript 5.8`, `Tailwind CSS 4`, `Java 21`, `Spring Boot 3.4.5`, `PostgreSQL 16/18`, `Playwright E2E`), real repo/doc links, and desktop dashboard screenshot.
- [x] **Table of Contents** — 14 internal anchor links, all verified against Markdown headings.
- [x] **Why SystemForge Exists** — First-principles problem statement and 5-layer educational architecture.
- [x] **Product Showcase** — All 10 desktop and mobile screenshots embedded with concise technical captions.
- [x] **Engineering Curriculum** — Exact counts verified against `src/data/lessons/` (`7` Fundamentals, `20` HLD, `14` LLD, `22` GoF Patterns = `63` lessons; plus `10` Interview Questions and `9` Company Guides).
- [x] **Interactive Engineering Laboratories** — Consistent Hashing (Murmur3-32, 150x vNodes, σ, rack-aware `RF=1..3`), Architecture Playground (5 templates, 13 components, deterministic M/M/1 queuing assumptions explicitly stated), Java Code Lab (`javac --release 21`, `disabled` in `prod`, hardened `docker` mode, local `subprocess`).
- [x] **System Architecture** — Valid GitHub-compatible Mermaid `flowchart TD` diagram + request flow highlights.
- [x] **Technology Stack** — Verified against `package.json` and `backend/pom.xml`.
- [x] **Repository Structure** — Accurate directory tree matching actual files in workspace.
- [x] **Getting Started** — Exact prerequisites, quick `local` profile startup, Docker Compose PostgreSQL startup, frontend startup, and test/build commands.
- [x] **Environment Configuration** — Concise public vs. secret variable table linking to `docs/ENVIRONMENT_VARIABLES.md`.
- [x] **API Overview** — All 17 REST endpoints + `/actuator/health` verified against `backend/src/main/java/com/systemforge/api/controller/`.
- [x] **Engineering Decisions** — 4 key trade-offs (Modular Monolith, HttpOnly SameSite=Lax JWT + Origin Validation, Fail-Safe Java Sandboxing, SSG + Client Hydration) linking to `artifacts/architecture-decisions.md`.
- [x] **Roadmap** — Clear separation of Implemented, In Progress, and Planned capabilities.
- [x] **Contributing & License** — Verification workflow and honest license status.

---

## 3. Discrepancies Found & Fixed During Validation

1. **Curriculum Lesson Count (`62` → `63`)**: Visual inspection of `dashboard.png` showed `7` Fundamentals modules (`0 / 63` total lessons) because `consistent-hashing` is a standalone Fundamentals module in `src/data/lessons/fundamentals.ts`. Updated all occurrences in `README.md` from `6` Fundamentals / `62` lessons to `7` Fundamentals / `63` lessons.
2. **Java Code Lab Screenshot Framing**: Initial `java-code-lab.png` scrolled to `y=260` and cropped the `Execution Diagnostics` output panel at the bottom. Updated `scripts/capture-readme-screenshots.mjs` to scroll the live `PASS: LOOK direction & reversal invariants verified.` output into view and re-captured `docs/assets/screenshots/java-code-lab.png`.

---

## 4. Automated Validation Results

- **Image paths**: `10 / 10` local PNG screenshots exist on disk and are non-empty.
- **Internal anchor links**: `14 / 14` valid (`0` broken).
- **Relative documentation links**: `5 / 5` valid (`docs/DEPLOYMENT.md`, `docs/ENVIRONMENT_VARIABLES.md`, `artifacts/architecture-decisions.md`).
- **API endpoints**: `17 / 17` `/api/v1/*` paths verified directly against Java Spring Boot `@RequestMapping`/`@GetMapping`/`@PostMapping`/`@PutMapping`/`@DeleteMapping` annotations.
- **Mermaid syntax**: Valid `flowchart TD` block with balanced nodes and edges.
- **Honesty checks**: No fabricated live demo URL, no invented license, no fake metrics/stars/coverage badges, no secrets.

---

## 5. Documented Limitations

- **No public live demo URL**: SystemForge is not yet deployed to a public URL, so no demo link is listed.
- **No license file**: No `LICENSE` file exists in the repository; the README explicitly states that licensing has not yet been specified.
- **Local backend verification**: Screenshots and live Java 21 Code Lab execution were captured against `SPRING_PROFILES_ACTIVE=local` (H2 PostgreSQL-mode + Flyway V1/V2) because Docker daemon is not running locally; managed PostgreSQL deployment is documented in `docs/DEPLOYMENT.md`.

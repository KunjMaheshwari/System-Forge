# SystemForge — Product Quality & Learning Experience Audit

- **Audit Date**: 2026-11-26
- **Scope**: Full product, visual, pedagogical, technical accuracy, navigation, and content completeness audit across all 14 application routes (no source files modified).
- **Evidence Base**: Direct visual inspection of Playwright desktop (`1440px`) and mobile (`375px`) screenshots under `artifacts/visual-audit/`, plus line-by-line review of route components, interactive simulations, Java 21 code samples, and `src/data/curriculum.ts`.

---

## 1. Executive Summary

SystemForge has achieved a **strong visual and typographic foundation**. The Editorial Engineering design system (`#0A0A0A` canvas, `#141414` surface, `#F5F3EE` typography, `#F97316` burnt orange accent, `Geist` + `JetBrains Mono`) renders cleanly with zero horizontal overflow, zero console errors, and comfortable reading hierarchy across desktop and mobile. The **Consistent Hashing Deep Dive** (`/fundamentals/consistent-hashing`) demonstrates the exact 3-column engineering textbook experience the platform should replicate.

However, evaluated as a **premium FAANG-level interview preparation platform**, SystemForge is currently a **high-craft shell around a single complete lesson**:
- **Navigation & Content Integrity**: Sidebar counts advertise 18 fundamentals, 24 HLD blueprints, 16 LLD labs, 14 simulations, and 55 interview questions, yet clicking almost any item routes back to `/roadmap`, the URL Shortener `/playground`, or the Elevator `/code-lab`.
- **Interactive Truthfulness**: The Java Code Lab's `Run Test Suite` button prints a hardcoded `"3 / 3 tests passed"` message regardless of what code is in the editor, and the Playground's `LLD / UML` / `Simulation` mode tabs and `Component Fleet` palette do not alter the canvas.
- **Technical Depth & Accuracy**: Several Java 21 and distributed systems details need Staff-level rigor (e.g., `ElevatorDispatcher` can starve downward requests; `ConsistentHashRouter` allocates MD5 per call and omits rack-aware replica selection; the Playground latency formula is linear rather than queuing-based; `/roadmap` still displays hardcoded pre-checked completion boxes).

---

## 2. Critical Issues (Must Fix Before Launch or Backend Integration)

### C-1. Advertised Curriculum Counts & Circular Navigation Dead Ends
- **Severity**: Critical
- **Where**: `AppShell.tsx` (sidebar counts), `/fundamentals`, `/hld`, `/lld`, `/patterns`, `/questions`, `/simulations`, `/companies`
- **Evidence**:
  - Sidebar displays `Fundamentals 18`, `High-Level Design 24`, `LLD (Java 21) 16`, `Simulations 14`, `Interview Questions 55`.
  - Actual data counts: `/fundamentals` lists 6 topics (only 1 has a lesson page; the other 5 link back to `/roadmap`), `/hld` lists 6 rows (all opening the URL Shortener `/playground`), `/lld` lists 5 rows (all opening the Elevator `/code-lab`), `/questions` lists 8 rows (all routing to `/playground` or `/code-lab`), and `/patterns` lists 23 rows with **zero clickable detail pages**.
- **User Impact**: Learners immediately discover that clicking *"Design a Global Rate Limiter"* opens *"Distributed URL Shortener"*, and clicking *"Concurrent LRU Cache"* opens *"Elevator System Dispatcher"*. This severely undermines trust in the platform.

### C-2. Hardcoded Fake Test Execution in Java Code Lab (`/code-lab`)
- **Severity**: Critical
- **Where**: `src/app/code-lab/page.tsx` (`runTests`)
- **Evidence**: Clicking `Run Test Suite` ignores the `<textarea>` contents completely and always outputs `[PASS] 3 / 3 tests passed. 0 race conditions detected.`, even if the editor is emptied or contains syntax errors.
- **User Impact**: Actively misleads engineers practicing for coding/LLD interviews into believing broken or non-compiling Java 21 code is correct. Until a real sandboxed JDK runner exists, this should be clearly labeled as a read-only reference walkthrough or backed by a real execution API.

### C-3. Non-Functional Mode Tabs, Static Palette, and Clipped Canvas in Architecture Playground (`/playground`)
- **Severity**: Critical
- **Where**: `src/app/playground/page.tsx` (verified in `desktop-1440/playground.png`)
- **Evidence**:
  - At `1440px` desktop, the fixed sidebar (`256px`), Component Fleet (`240px`), and Active Inspector (`320px`) leave only `624px` for the `980px`-wide schematic. On initial load, `URL Core Engine` and `Redis Cache Fleet` are cut in half, and `PostgreSQL Sharded` and `Kafka Clickstream` are completely off-screen to the right.
  - Clicking `LLD / UML` or `Simulation` in the top mode switcher updates button state only—the canvas renders identical HLD nodes.
  - Left `Component Fleet` items are non-interactive `<div>`s; clicking or dragging them does nothing.
- **User Impact**: Key architectural components are hidden off-screen at standard desktop width, and prominent controls advertise functionality that does not work.

---

## 3. High-Priority Improvements

### H-1. Hardcoded Completion Checkboxes on Learning Roadmap (`/roadmap`)
- **Severity**: High
- **Where**: `src/app/roadmap/page.tsx`, `src/data/curriculum.ts` (verified in `desktop-1440/roadmap.png`)
- **Evidence**: Stages 01–03 render 10 pre-checked burnt orange completion boxes (`done: true` hardcoded in static data). Checkboxes are non-interactive indicators rather than user-driven progress.
- **User Impact**: Violates the "no fake user progress" principle and confuses new learners who haven't studied those units yet.

### H-2. Non-Interactive Bookmarks Drawer & Ephemeral Settings
- **Severity**: High
- **Where**: `src/components/AppShell.tsx` (Bookmarks drawer), `src/app/settings/page.tsx`
- **Evidence**: Bookmarks displays 3 hardcoded links with no way to add/remove bookmarks from any lesson page. Settings stores inputs in component state only and resets on page reload.
- **User Impact**: Utility features feel static rather than personalized to a learner's study workflow.

### H-3. Code Lab Editor Usability (`/code-lab`)
- **Severity**: High
- **Where**: `src/app/code-lab/page.tsx` (verified in `desktop-1440/code-lab.png`)
- **Evidence**: Raw `<textarea>` has no line numbers, no syntax highlighting, no Tab-key indentation handling, and no Reset-to-starter-code button.
- **User Impact**: Noticeably lower quality than the `CodeViewer` used on `/fundamentals/consistent-hashing`.

### H-4. Sidebar Footer Overlap with Next.js Dev Indicator (Dev-Only Minor Visual Polish)
- **Severity**: Low (Dev environment only)
- **Where**: Bottom-left of fixed sidebar across all desktop screenshots (`home.png`, `roadmap.png`, `playground.png`, etc.)
- **Evidence**: In Next.js dev mode, the floating `N` badge sits directly over `"Systems Architecture / Editorial Engineering"`. Not present in production builds, but adding `pb-14` or moving the label slightly avoids dev-preview clutter.

---

## 4. Technical Accuracy Concerns (System Design & Java 21)

### T-1. `ElevatorDispatcher.java` Violates Its Own "Starvation-Free SCAN/LOOK" Requirement (`/code-lab`)
- **Severity**: High (Technical Accuracy)
- **Issue**: `nextStop()` unconditionally polls `upStops.pollFirst()` before checking `downStops.pollLast()`, with no `Direction` state (`UP` / `DOWN` / `IDLE`). If continuous upward requests arrive, downward requests starve indefinitely—the opposite of SCAN/LOOK.
- **Additional Gap**: The specification mentions Virtual Threads, yet the Java code does not demonstrate `Executors.newVirtualThreadPerTaskExecutor()`, `Condition` signaling for idle elevators, or sealed state transitions.

### T-2. `ConsistentHashRouter.java` Production & Interview Gaps (`/fundamentals/consistent-hashing`)
- **Severity**: High (Technical Accuracy)
- **Issues**:
  1. **Per-request `MessageDigest.getInstance("MD5")` allocation**: In a real high-throughput router, allocating a cryptographic `MessageDigest` on every `route(key)` call adds unnecessary GC pressure and latency. Production systems (Cassandra, Dynamo, Envoy Maglev) use fast non-cryptographic hashes such as **MurmurHash3** or **XXHash64**.
  2. **Missing `routeReplicas(String key, int replicationFactor)`**: Section 7 highlights *Virtual Node Replica Colocation* as a core FAANG interview trap, yet the Java code only returns a single primary node and never shows how to iterate `ring.tailMap(hash)` while deduplicating physical hosts / availability zones.
  3. **Partial-update visibility during `addNode`/`removeNode`**: Adding 150 virtual nodes in a loop mutates `ConcurrentSkipListMap` incrementally, allowing concurrent readers to observe half-added shards. A brief note on immutable ring snapshots (`AtomicReference<NavigableMap>`) would elevate this to Staff level.

### T-3. Hash Ring Laboratory Simulation Fidelity (`/fundamentals/consistent-hashing`)
- **Severity**: Medium (Technical Accuracy)
- **Issues**:
  - Toggling `Enable vNodes (150x)` switches routing to deterministic round-robin (`activeNodes[idx % activeNodes.length]`) rather than computing actual clockwise lookups across virtual tokens on the ring.
  - Distribution variance (`sigmaDeviation`) is hardcoded (`12.5%`, `9.4%`, `18.8%`, `2.4%`) instead of computed mathematically from `counts`.
  - The `Modulo penalty` readout stays `87.5% (7)` even at initial steady state when `0` topology events have occurred.

### T-4. Architecture Playground Queuing & URL Shortener Simplifications (`/playground`)
- **Severity**: Medium (Technical Accuracy)
- **Issues**:
  - Latency scales linearly (`baseLatencyMs * (qpsLoad / 100) * (6 / replicas)`), ignoring M/M/1 queuing knee behavior near saturation and artificially inflating `Client Fleet` (`replicas: 1`) latency by 6×.
  - `Redis Cache Fleet` hit rate (`96.4%`) never reacts to shard count or load.
  - The URL Shortener topology omits a **Key Generation Service (KGS) / Base62 ID range allocator** despite `Token Counter` appearing in the left palette, and does not distinguish the read path (`GET /:code` → CDN/Redis) from the write path (`POST /shorten` → KGS + PostgreSQL).

---

## 5. Medium-Priority Visual & UX Improvements

1. **Playground Auto-Fit & Panning**: Default zoom at `1440px` should auto-fit all 6 nodes inside the visible canvas (e.g., `~75%` or compact 2-row layout) and provide a `Fit to View` button.
2. **Consistent Hashing SVG Contrast & Readability**: Increase quadrant coordinate labels (`0 / 2^32 - 1`, `2^30`) slightly or add padding inside the `viewBox` so labels don't sit close to the SVG edges; draw subtle directional ticks or highlight the active clockwise arc when a key moves.
3. **Patterns & Questions Search / Filtering**: `/patterns` (23 rows) and `/questions` (8 rows) benefit from inline search + difficulty filtering once full content is added.
4. **Mobile Touch Targets & Density**: Mobile `375px` screenshots (`consistent-hashing.png`, `playground.png`) are clean with zero horizontal overflow, though the Playground canvas top bar (`us-east-1a · Interactive Schematic`) wraps tightly into two lines at `375px`—shortening or hiding the region label on narrow screens keeps it single-line.

---

## 6. Content Completeness & Missing FAANG Topics

Currently, **only 1 full textbook lesson** exists (`Consistent Hashing`). For a complete Senior/Staff FAANG interview platform, the following core modules are missing:

| Domain | Currently Built | Critical Missing Modules |
| :--- | :--- | :--- |
| **Fundamentals & Distributed Systems** | 1 full lesson (Consistent Hashing) | CAP & PACELC, Clocks & Ordering (Lamport / Vector / TrueTime), Raft & Paxos Consensus, Distributed Locks & Fencing Tokens, Backpressure & Load Shedding, Idempotency |
| **Networking & Edge** | Roadmap entries only | DNS & Anycast, L4 vs L7 Load Balancing (Maglev/IPVS), HTTP/3 & QUIC, gRPC Streaming, Envoy Sidecars & Circuit Breakers, CDN Origin Shielding |
| **Databases & Storage** | Roadmap entries only | B+Trees vs LSM-Trees, WAL & Crash Recovery, Isolation Levels & MVCC, Sharding Strategies, Leader-Follower vs Leaderless Replication (Quorums/Merkle Trees), 2PC vs Saga/Outbox |
| **Caching** | Covered partially in Hashing | Cache-Aside vs Write-Through/Write-Back, Stampede Protection (Singleflight / Probabilistic Early Expiration), Hot Key Mitigation, Redis Cluster 16,384 Hash Slots |
| **Messaging & Streaming** | Roadmap entries only | Kafka Partitioning & ISR, Consumer Group Rebalancing, Exactly-Once Semantics, Pull vs Push Brokers, Dead-Letter Queues |
| **HLD Case Studies** | 1 partial interactive canvas (URL Shortener) | Global Rate Limiter, News Feed / Timeline Fan-out, Real-Time Chat & Presence, Payment Ledger & Idempotency, Distributed Cron / Task Scheduler, Search Autocomplete, Notification System, Video Streaming |
| **LLD (Java 21)** | 1 starter snippet (Elevator) | Thread-Safe LRU/LFU Cache, Token Bucket / GCRA Rate Limiter, In-Memory Pub-Sub Broker, Parking Lot, Rate-Limited API Client, Lock-Free Ring Buffer |
| **23 GoF Design Patterns** | Complete 23-row index table | Individual pattern pages with problem statement, UML class structure, runnable Java 21 implementation, and anti-pattern notes |
| **Interview Questions** | 8-row index table | Individual prompt pages with clarifying questions, back-of-the-envelope capacity math, reference architecture, bottlenecks, and Staff-level follow-up rubrics |

---

## 7. Route-by-Route Observations

| Route | Visual Quality | Functional & Pedagogical Verdict |
| :--- | :--- | :--- |
| `/` (Dashboard) | Excellent — calm, spacious, zero fake stats, clear hierarchy | Strong entry point; links to real content work, though several tracks still point to catalog indexes without individual lesson pages. |
| `/roadmap` | Clean accordion & typography | **Defect**: Hardcoded checked boxes imply fake user progress; most units lack dedicated lesson routes. |
| `/fundamentals` | Clean editorial list | **Gap**: Sidebar says `18`, page shows `6`, only `1` opens a real lesson (`Consistent Hashing`). |
| `/fundamentals/consistent-hashing` | **Best-in-class** 3-column textbook layout | Strongest page in the app. Needs real vNode ring math, MurmurHash3 + `routeReplicas` in Java 21, and dynamic σ calculation. |
| `/playground` | Crisp tokens, good inspector styling | **Defects**: Clipped canvas at 1440px, non-functional `LLD / UML` & `Simulation` tabs, static left palette, oversimplified latency formula. |
| `/code-lab` | Clean split layout | **Critical defect**: Fake hardcoded test pass output; `ElevatorDispatcher` lacks real SCAN/LOOK direction state; raw textarea lacks line numbers. |
| `/hld` | Clean hairline table | **Gap**: Sidebar says `24`, page shows `6`, all rows route to the same URL Shortener canvas. |
| `/lld` | Clean editorial list | **Gap**: Sidebar says `16`, page shows `5`, all rows route to the same Elevator code lab. |
| `/patterns` | Very clean 23-row reference table | Complete index + working category filters, but rows do not open detail views or Java code examples. |
| `/simulations` | Clean editorial list | Only 2 of 4 listed simulations are live (`Consistent Hashing` and `URL Shortener`); sidebar says `14`. |
| `/questions` | Clean table + working HLD/LLD filters | **Gap**: Sidebar says `55`, page shows `8`, all rows route to `/playground` or `/code-lab` instead of dedicated question rubric pages. |
| `/companies` | Clean editorial list | Useful focus summaries, but all "Explore questions" links go to the unfiltered `/questions` page. |
| `/analytics` | Clean, honest (no fake metrics) | Appropriately transparent placeholder until real user session/DB tracking is wired up. |
| `/settings` | Clean, minimal form | Ephemeral React state only; needs persistence (`localStorage` or user profile API). |

---

## 8. Recommended Implementation Sequence

1. **Phase 1 — Truthfulness & Technical Accuracy (Quick Wins, Zero Backend Required)**:
   - Align sidebar counts with actual rendered items (or remove misleading counts until content exists).
   - Remove hardcoded `done: true` checkboxes on `/roadmap` (replace with interactive `localStorage`-backed toggleable completion until backend auth is added).
   - Fix `/playground` default canvas fit at `1440px`, remove or implement non-functional mode tabs/palette items, and upgrade latency modeling.
   - Fix `ConsistentHashRouter.java` (MurmurHash3 + `routeReplicas` with rack/host deduplication) and compute real hash ring vNode routing + actual σ deviation.
   - Fix `ElevatorDispatcher.java` (true SCAN/LOOK direction state) and replace fake `Run Test Suite` output with an honest client-side status or clear *"Reference Walkthrough (JDK runner pending backend)"* notice.
2. **Phase 2 — Scalable Content & Dynamic Route Architecture**:
   - Introduce dynamic routes: `/fundamentals/[slug]`, `/hld/[slug]`, `/lld/[slug]`, `/patterns/[slug]`, `/questions/[id]`.
   - Extract the 3-column textbook layout from `/fundamentals/consistent-hashing` into a reusable `<LessonLayout>` component with shared TOC, reading time, code annotations, knowledge check, and prev/next navigation.
   - Author the next 5–8 highest-leverage FAANG lessons (CAP/PACELC, LSM vs B+Trees, Raft, Rate Limiter, Idempotency & Fencing Tokens, URL Shortener HLD writeup).
3. **Phase 3 — Backend Integration**:
   - Wire up database + authentication + real persistence for lesson completion, bookmarks, spaced-repetition review dates, settings, and sandboxed Java 21 test execution.

---

## 9. Honest Assessment: Is SystemForge Ready for Backend Integration?

**Verdict: Not yet — it is ~1 focused frontend sprint away from being cleanly backend-ready.**

- **What IS ready**: The Next.js 15 App Router foundation, TypeScript strictness, Editorial Engineering design tokens, zero-error production build, responsive layout system, and the 3-column textbook layout template are solid and require no redesign.
- **What blocks backend integration today**:
  1. **No dynamic content routes (`/fundamentals/[slug]`, `/hld/[slug]`, `/lld/[slug]`, `/questions/[id]`)**: Integrating a backend database right now would have nowhere to render individual lessons, blueprints, or interview rubrics.
  2. **Hardcoded static state & placeholder interactions**: Roadmap completion checkboxes, bookmarks, and the Java Code Lab test runner currently simulate state rather than exposing clean data-fetching/mutation boundaries.
  3. **Playground & Lesson technical polish**: Fixing the clipped canvas, non-functional tabs, and Java 21 / ring math inaccuracies first ensures you are persisting and serving technically accurate content.

**Recommendation**: Complete **Phase 1 (Truthfulness & Technical Accuracy)** and **Phase 2 (Reusable `<LessonLayout>` + Dynamic Slug Routes)** first. Immediately after that, SystemForge will be cleanly architected for backend integration (PostgreSQL/Prisma or Supabase for curriculum + user progress/bookmarks, plus a sandboxed Java 21 execution service for `/code-lab`).

import type { CompanyGuide } from "@/types/lesson";

export const COMPANY_GUIDES: CompanyGuide[] = [
  {
    slug: "google",
    name: "Google",
    targetLevels: "L5 Senior / L6 Staff",
    overview:
      "Google system design interviews emphasize first-principles scalability, storage/networking internals, quantitative capacity estimation, and distributed consistency trade-offs.",
    focusTopics: ["Global Consistency (Spanner / TrueTime)", "Large-Scale Indexing & Search", "Distributed File Systems", "MapReduce / Dataflow Pipelines", "Tail-Latency Mitigation"],
    evaluationCriteria: [
      "Rigorous back-of-the-envelope storage, QPS, and network bandwidth math",
      "Deep understanding of bottlenecks rather than buzzword box-drawing",
      "Clear articulation of trade-offs across consistency, latency, and fault domains",
    ],
    communityReportedPrompts: [
      { title: "Design YouTube Video Upload & Adaptive Streaming", focus: "DAG transcoding, CDN egress, resumable chunks", linkedRoute: "/hld/youtube" },
      { title: "Design Google Drive Cloud Sync", focus: "4MB content-addressed chunks, delta sync, conflict resolution", linkedRoute: "/hld/google-drive" },
      { title: "Design Global Search Autocomplete", focus: "In-memory Trie with Top-K caching and offline snapshot swaps", linkedRoute: "/hld/search-autocomplete" },
    ],
    commonFollowUps: ["How does the system behave across 3 continents?", "What happens when a datacenter loses power mid-write?", "Estimate RAM and disk IOPS precisely."],
    preparationGuidance: ["Master Module B (Storage Internals) and Module D (Consensus & Consistent Hashing).", "Practice deriving latency budgets and QPS numbers out loud."],
  },
  {
    slug: "amazon",
    name: "Amazon",
    targetLevels: "L5 SDE II / L6 Senior / L7 Principal",
    overview:
      "Amazon interviews balance practical High-Level Design with Object-Oriented Low-Level Design (often in Java) and operational excellence (observability, backpressure, failure modes).",
    focusTopics: ["Dynamo-Style Partitioning & Quorums", "E-Commerce Inventory & Flash Sales", "Queue-Driven Decoupling (SQS/SNS)", "Clean Java OOP / SOLID (LLD)", "Operational Runbooks & SLIs"],
    evaluationCriteria: [
      "Customer-obsessed requirement scoping and graceful degradation",
      "Clean, extensible Java class hierarchies in LLD rounds",
      "Explicit handling of retries, idempotency, and partial failures",
    ],
    communityReportedPrompts: [
      { title: "Design an E-Commerce Flash-Sale Checkout System", focus: "Atomic inventory reservation, order sagas, zero overselling", linkedRoute: "/hld/ecommerce-platform" },
      { title: "Design a Distributed Key-Value Cache / Store", focus: "Consistent hashing, virtual nodes, quorum reads/writes", linkedRoute: "/hld/distributed-cache" },
      { title: "LLD: Multi-Level Parking Lot / Elevator System", focus: "SOLID, Strategy/State patterns, thread safety", linkedRoute: "/lld/parking-lot" },
    ],
    commonFollowUps: ["How do you monitor and alert on this system in production?", "How do you prevent retry storms during downstream brownouts?"],
    preparationGuidance: ["Practice both HLD blueprints and timed 45-minute Java 21 LLD coding rounds.", "Always include metrics, alarms, and failure recovery."],
  },
  {
    slug: "meta",
    name: "Meta",
    targetLevels: "E5 Senior / E6 Staff",
    overview:
      "Meta architecture rounds move fast and probe deep into product-driven scale: social graphs, hybrid fan-out feeds, real-time messaging, and aggressive caching tiers.",
    focusTopics: ["Hybrid Push/Pull Fan-out Feeds", "Real-Time Messaging (WhatsApp)", "Multi-Tier Caching (TAO / Memcached)", "Hot-Key & Celebrity Mitigation", "Media Delivery Pipelines"],
    evaluationCriteria: [
      "Fast requirement scoping (5 min) followed by deep dives into the hardest 2–3 bottlenecks",
      "Concrete API contracts, data schemas, and pagination strategies",
      "Quantitative handling of skewed celebrity traffic",
    ],
    communityReportedPrompts: [
      { title: "Design Instagram Photo Sharing & Feed", focus: "Hybrid fan-out, sharded like counters, CDN pipeline", linkedRoute: "/hld/instagram" },
      { title: "Design WhatsApp Global Messaging", focus: "Stateful WebSocket gateways, ScyllaDB, offline sync", linkedRoute: "/hld/whatsapp" },
      { title: "Design a Personalized News Feed", focus: "ID-only inboxes, ML ranking timeout fallback, hydration", linkedRoute: "/hld/news-feed" },
    ],
    commonFollowUps: ["How do you handle a celebrity with 100M followers?", "How do you prevent cache stampedes on a viral post?"],
    preparationGuidance: ["Drill News Feed, Instagram, WhatsApp, and Caching Failure Modes until you can draw them cleanly in 15 minutes."],
  },
  {
    slug: "microsoft",
    name: "Microsoft",
    targetLevels: "L62–L64 Senior / L65 Principal",
    overview:
      "Microsoft interviews test enterprise-grade reliability, multi-tenant isolation, cloud-native services, and strong object-oriented LLD fundamentals.",
    focusTopics: ["Multi-Tenant Workspace Isolation", "Distributed File Sync & Collaboration", "Event-Driven Microservices", "Clean LLD & Design Patterns"],
    evaluationCriteria: [
      "Clear security, tenant isolation, and compliance boundaries",
      "Maintainable OOP/SOLID design and clear interface contracts",
      "Balanced trade-offs without over-engineering",
    ],
    communityReportedPrompts: [
      { title: "Design a Team Chat Platform (Teams/Slack)", focus: "Workspace sharding, channel pub/sub, unread cursors", linkedRoute: "/hld/chat-application" },
      { title: "Design a Cloud File Storage Service", focus: "Erasure coding, metadata consistency, multipart uploads", linkedRoute: "/hld/file-storage-service" },
      { title: "LLD: Asynchronous Logging Framework", focus: "Chain of Responsibility, bounded async queues", linkedRoute: "/lld/logging-framework" },
    ],
    commonFollowUps: ["How do you isolate noisy enterprise tenants?", "How do you roll out schema migrations with zero downtime?"],
    preparationGuidance: ["Combine HLD multi-tenant architectures with clean Java 21 Design Pattern fluency."],
  },
  {
    slug: "netflix",
    name: "Netflix",
    targetLevels: "L5 Senior / L6 Staff",
    overview:
      "Netflix emphasizes extreme availability, chaos engineering, active-active multi-region failover, and separating control planes from high-bandwidth data planes.",
    focusTopics: ["Control Plane vs Data Plane", "Multi-Region Active-Active", "CDN Pre-Positioning", "Circuit Breakers & Bulkheads", "Graceful Degradation"],
    evaluationCriteria: [
      "Design for failure first: assume any dependency or AWS region can fail",
      "Clear latency budgets and fallback behaviors",
    ],
    communityReportedPrompts: [
      { title: "Design Netflix Global Video Streaming", focus: "Open Connect ISP appliances, EVCache, active-active Cassandra", linkedRoute: "/hld/netflix" },
      { title: "Design a Global Rate Limiter & Load Shedder", focus: "Adaptive concurrency limits, bulkheads, fail-open policies", linkedRoute: "/hld/rate-limiter" },
    ],
    commonFollowUps: ["How do you evacuate an entire cloud region in under 10 minutes?", "What happens when the recommendation service times out?"],
    preparationGuidance: ["Focus heavily on Module F (Reliability, Bulkheads, Graceful Degradation) and multi-region trade-offs."],
  },
  {
    slug: "uber",
    name: "Uber",
    targetLevels: "L5A Senior / L5B Staff",
    overview:
      "Uber system design centers on real-time geospatial indexing, high-frequency location ingestion, low-latency marketplace matching, and strict payment idempotency.",
    focusTopics: ["Geospatial Indexing (H3 / S2)", "High-Throughput Location Streams", "Atomic Dispatch Matching", "Payment Idempotency & Ledgers", "Real-Time ETA Routing"],
    evaluationCriteria: [
      "Handling 500k+ ephemeral writes/sec without crushing disk databases",
      "Preventing double-booking and race conditions in live marketplaces",
    ],
    communityReportedPrompts: [
      { title: "Design Uber Geospatial Dispatch", focus: "H3 hex cells in RAM, road-network ETA, atomic offer locks", linkedRoute: "/hld/uber" },
      { title: "Design Uber Eats Three-Sided Marketplace", focus: "JIT courier dispatch, auth-then-capture payments", linkedRoute: "/hld/food-delivery-platform" },
      { title: "Design a Payment & Ledger System", focus: "Idempotency keys, double-entry accounting", linkedRoute: "/hld/payment-system" },
    ],
    commonFollowUps: ["Why H3 hexagons over QuadTrees?", "How do you handle a driver losing cellular connectivity mid-trip?"],
    preparationGuidance: ["Master geospatial partitioning, state machines, and atomic booking/payment flows."],
  },
  {
    slug: "apple",
    name: "Apple",
    targetLevels: "ICT4 Senior / ICT5 Staff",
    overview:
      "Apple backend interviews prioritize privacy-by-design, end-to-end encryption, ultra-high-scale iCloud sync, and low-latency push notification infrastructure.",
    focusTopics: ["Privacy & E2EE Data Flows", "Cloud Object & Delta Sync", "Push Notification Gateways (APNs)", "High-Throughput Caching & Storage"],
    evaluationCriteria: [
      "Zero-trust security, minimal server-side plaintext exposure",
      "Battery and bandwidth efficiency on client devices",
    ],
    communityReportedPrompts: [
      { title: "Design a Multi-Device Cloud File Sync System", focus: "Encrypted 4MB chunks, delta sync, conflict copies", linkedRoute: "/hld/google-drive" },
      { title: "Design a Global Push Notification Gateway", focus: "Priority queues, persistent device connections, backpressure", linkedRoute: "/hld/notification-service" },
    ],
    commonFollowUps: ["How does client battery life constrain heartbeat intervals?", "How do you rotate encryption keys safely?"],
    preparationGuidance: ["Study mobile network constraints (HTTP/3, QUIC, resumable chunking) and notification backpressure."],
  },
  {
    slug: "adobe",
    name: "Adobe",
    targetLevels: "Computer Scientist / Senior / Principal",
    overview:
      "Adobe focuses on large-asset cloud storage, creative workflow pipelines, document versioning, and solid object-oriented LLD architecture.",
    focusTopics: ["Large Asset Storage & Versioning", "Async Media Processing DAGs", "Clean OOP / Design Patterns", "Multi-Region Asset Delivery"],
    evaluationCriteria: [
      "Clean extensible software architecture (LLD + Design Patterns)",
      "Reliable async processing for multi-GB creative assets",
    ],
    communityReportedPrompts: [
      { title: "Design an Object Storage & Asset Pipeline", focus: "Multipart uploads, erasure coding, version history", linkedRoute: "/hld/file-storage-service" },
      { title: "LLD: Undo/Redo Command & Snapshot Engine", focus: "Command + Memento patterns", linkedRoute: "/patterns/command" },
    ],
    commonFollowUps: ["How do you implement delta versioning for 2GB binary PSD files?"],
    preparationGuidance: ["Review Command, Memento, Composite, and Decorator patterns alongside cloud blob storage."],
  },
  {
    slug: "oracle",
    name: "Oracle",
    targetLevels: "IC3 Senior / IC4 Principal",
    overview:
      "Oracle Cloud Infrastructure (OCI) interviews dig deep into database internals, distributed storage, virtual networking, and Java concurrency.",
    focusTopics: ["Database Internals (B+Tree, WAL, MVCC)", "ACID & Isolation Levels", "Distributed Consensus (Raft)", "Java 21 Concurrency & JVM Internals"],
    evaluationCriteria: [
      "Strong fundamentals in transactions, locking, and crash recovery",
      "Deep Java concurrency fluency (locks, memory model, virtual threads)",
    ],
    communityReportedPrompts: [
      { title: "Database Storage & MVCC Isolation Deep Dive", focus: "B+Trees, WAL durability, Repeatable Read vs Serializable", linkedRoute: "/fundamentals/databases-indexing-acid-sharding" },
      { title: "LLD: Thread-Safe Rate Limiter & Lock Design", focus: "ReentrantLock, ConcurrentHashMap, nanoTime", linkedRoute: "/lld/rate-limiter" },
    ],
    commonFollowUps: ["Explain phantom reads vs write skew under Snapshot Isolation.", "How does PostgreSQL/Oracle WAL guarantee durability?"],
    preparationGuidance: ["Focus deeply on Module B (Databases), Module D (Consensus), and Java 21 concurrency labs."],
  },
];

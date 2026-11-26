export interface NavItem {
  label: string;
  href: string;
  badge?: string;
  group: "CORE" | "CURRICULUM" | "WORKBENCH" | "INTERVIEW" | "SYSTEM";
  iconName:
    | "LayoutDashboard"
    | "GitBranch"
    | "BookOpen"
    | "Network"
    | "Terminal"
    | "LayoutGrid"
    | "PenTool"
    | "Activity"
    | "Code2"
    | "HelpCircle"
    | "Building2"
    | "BarChart3"
    | "Settings";
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Overview", href: "/", group: "CORE", iconName: "LayoutDashboard" },
  {
    label: "Learning Roadmap",
    href: "/roadmap",
    badge: "8 STAGES",
    group: "CORE",
    iconName: "GitBranch",
  },
  {
    label: "Fundamentals",
    href: "/fundamentals",
    badge: "18",
    group: "CURRICULUM",
    iconName: "BookOpen",
  },
  {
    label: "High-Level Design",
    href: "/hld",
    badge: "24",
    group: "CURRICULUM",
    iconName: "Network",
  },
  {
    label: "LLD (Java 21)",
    href: "/lld",
    badge: "16",
    group: "CURRICULUM",
    iconName: "Terminal",
  },
  {
    label: "Design Patterns",
    href: "/patterns",
    badge: "23",
    group: "CURRICULUM",
    iconName: "LayoutGrid",
  },
  {
    label: "Arch Playground",
    href: "/playground",
    badge: "CANVAS",
    group: "WORKBENCH",
    iconName: "PenTool",
  },
  {
    label: "Simulations",
    href: "/simulations",
    badge: "14",
    group: "WORKBENCH",
    iconName: "Activity",
  },
  {
    label: "Java Code Lab",
    href: "/code-lab",
    badge: "IDE",
    group: "WORKBENCH",
    iconName: "Code2",
  },
  {
    label: "Interview Questions",
    href: "/questions",
    badge: "55",
    group: "INTERVIEW",
    iconName: "HelpCircle",
  },
  {
    label: "Company Packs",
    href: "/companies",
    badge: "FAANG",
    group: "INTERVIEW",
    iconName: "Building2",
  },
  {
    label: "Analytics & Logs",
    href: "/analytics",
    group: "SYSTEM",
    iconName: "BarChart3",
  },
  {
    label: "Settings",
    href: "/settings",
    group: "SYSTEM",
    iconName: "Settings",
  },
];

export interface RoadmapUnit {
  title: string;
  description: string;
  done: boolean;
  href?: string;
}

export interface RoadmapStage {
  number: string;
  title: string;
  category: "HLD" | "LLD" | "Distributed Systems" | "FAANG Specifics";
  progress: number;
  statusLabel: string;
  hours: number;
  labs: number;
  grade?: string;
  units: RoadmapUnit[];
}

export const ROADMAP_STAGES: RoadmapStage[] = [
  {
    number: "01",
    title: "Fundamentals of Distributed Computing & Core Primitives",
    category: "Distributed Systems",
    progress: 100,
    statusLabel: "100% Completed",
    hours: 14,
    labs: 6,
    grade: "Verified Grade: A+",
    units: [
      {
        title: "Scalability Primitives",
        description: "Vertical vs horizontal scaling, state decoupling, and stateless service tiers.",
        done: true,
        href: "/fundamentals",
      },
      {
        title: "High Availability (99.999%)",
        description: "SLA/SLO calculation, MTTD/MTTR formulas, active-passive failover patterns.",
        done: true,
        href: "/fundamentals",
      },
      {
        title: "CAP & PACELC Theorems",
        description: "Proof limits under partition, Latency vs Consistency trade-offs in steady state.",
        done: true,
        href: "/fundamentals",
      },
      {
        title: "Latency vs Throughput",
        description: "Little's Law, queuing delay distributions, p99 & tail latency mitigation.",
        done: true,
        href: "/fundamentals",
      },
    ],
  },
  {
    number: "02",
    title: "Networking, Ingress & Traffic Routing Topologies",
    category: "HLD",
    progress: 90,
    statusLabel: "90% Complete",
    hours: 18,
    labs: 8,
    grade: "1 Final Lab Pending",
    units: [
      {
        title: "Protocols: HTTP/3 & gRPC",
        description: "QUIC multiplexing, Protocol Buffers binary framing, bidirectional streams.",
        done: true,
      },
      {
        title: "Reverse Proxies & Envoy",
        description: "TLS termination, circuit breaking, connection pooling, and Envoy sidecars.",
        done: true,
      },
      {
        title: "L4 vs L7 Load Balancers",
        description: "Maglev hashing, IPVS kernel routing, path-based URL rewriting at L7.",
        done: true,
      },
      {
        title: "Anycast DNS & Edge CDN",
        description: "BGP route convergence, cache invalidation strategies, origin shielding.",
        done: false,
      },
    ],
  },
  {
    number: "03",
    title: "Databases, Sharding & Storage Internals",
    category: "Distributed Systems",
    progress: 75,
    statusLabel: "In Progress",
    hours: 24,
    labs: 10,
    grade: "Active Focus",
    units: [
      {
        title: "Consistent Hashing & Virtual Nodes",
        description: "32-bit ring topology, K/N rebalance cost, rack-aware replica placement.",
        done: true,
        href: "/fundamentals/consistent-hashing",
      },
      {
        title: "LSM-Trees vs B+Trees",
        description: "Write amplification, SSTable compaction, WAL durability, bloom filters.",
        done: true,
      },
      {
        title: "Replication & Quorum Reads/Writes",
        description: "Leader-follower lag, R + W > N quorums, sloppy quorums & hinted handoff.",
        done: true,
      },
      {
        title: "Distributed Transactions & 2PC / Saga",
        description: "Outbox pattern, idempotency keys, orchestrator vs choreography sagas.",
        done: false,
      },
    ],
  },
  {
    number: "04",
    title: "Distributed Systems & Consensus Algorithms",
    category: "Distributed Systems",
    progress: 55,
    statusLabel: "In Progress",
    hours: 22,
    labs: 8,
    units: [
      {
        title: "Raft Leader Election & Log Replication",
        description: "Term monotonicity, randomized election timeouts, split-vote resolution.",
        done: true,
      },
      {
        title: "Logical Clocks, Vector Clocks & TrueTime",
        description: "Lamport timestamps, causal ordering, Spanner external consistency.",
        done: true,
      },
      {
        title: "Distributed Rate Limiting & Redis Cell",
        description: "Token Bucket vs GCRA, atomic Lua scripts, multi-region quota sync.",
        done: false,
      },
      {
        title: "Kafka Partitioning & Rebalance Protocol",
        description: "Cooperative Sticky Assignor, ISR shrink/expand, exactly-once semantics.",
        done: false,
      },
    ],
  },
  {
    number: "05",
    title: "High-Level Design & FAANG Interview Blueprint",
    category: "FAANG Specifics",
    progress: 62,
    statusLabel: "62% Complete",
    hours: 28,
    labs: 12,
    units: [
      {
        title: "Distributed URL Shortener (100k QPS)",
        description: "Base62 encoding, Snowflake/KGS token ranges, Redis hot-key caching.",
        done: true,
        href: "/playground",
      },
      {
        title: "Global News Feed & Fan-out Architecture",
        description: "Hybrid push/pull celebrity thresholds, timeline caching, cursor pagination.",
        done: true,
      },
      {
        title: "Real-Time Chat & Presence Gateway",
        description: "WebSocket stateful gateways, fan-out queues, multi-device sync cursors.",
        done: false,
      },
      {
        title: "Distributed Payment Ledger & Idempotency",
        description: "Double-entry accounting, fencing tokens, zero double-charge guarantees.",
        done: false,
      },
    ],
  },
  {
    number: "06",
    title: "LLD, SOLID Principles & Clean Architecture in Java 21",
    category: "LLD",
    progress: 44,
    statusLabel: "In Progress",
    hours: 20,
    labs: 9,
    units: [
      {
        title: "Elevator System Dispatcher (Java 21)",
        description: "SCAN/LOOK scheduling, Virtual Threads, ReentrantLock, State transitions.",
        done: true,
        href: "/code-lab",
      },
      {
        title: "Thread-Safe LRU & LFU Cache Engine",
        description: "O(1) doubly-linked hash map, striped locks, eviction policy interfaces.",
        done: true,
      },
      {
        title: "Parking Lot & Dynamic Pricing Engine",
        description: "Strategy pattern pricing, spot allocation locks, ticket lifecycle.",
        done: false,
      },
      {
        title: "Pub-Sub Message Broker Core",
        description: "Topic partitions, consumer offsets, backpressure & dead-letter queues.",
        done: false,
      },
    ],
  },
  {
    number: "07",
    title: "The 23 Gang of Four (GoF) Design Patterns (Modern Java 21)",
    category: "LLD",
    progress: 35,
    statusLabel: "In Progress",
    hours: 16,
    labs: 6,
    units: [
      {
        title: "Creational Patterns (5)",
        description: "Factory Method, Abstract Factory, Builder (Records), Prototype, Singleton.",
        done: true,
        href: "/patterns",
      },
      {
        title: "Structural Patterns (7)",
        description: "Adapter, Bridge, Composite, Decorator, Facade, Flyweight, Proxy.",
        done: false,
        href: "/patterns",
      },
      {
        title: "Behavioral Patterns (11)",
        description: "Strategy, Observer, Command, State, Chain of Responsibility, Visitor.",
        done: false,
        href: "/patterns",
      },
    ],
  },
  {
    number: "08",
    title: "Advanced Enterprise Systems, Istio & SRE Operational Excellence",
    category: "FAANG Specifics",
    progress: 15,
    statusLabel: "Queued",
    hours: 20,
    labs: 6,
    units: [
      {
        title: "Service Mesh, mTLS & Istio Control Plane",
        description: "Sidecar proxy injection, zero-trust identity, canary traffic mirroring.",
        done: false,
      },
      {
        title: "Observability: OpenTelemetry, Traces & Exemplars",
        description: "Distributed context propagation, RED/USE golden signals, SLO burn alerts.",
        done: false,
      },
      {
        title: "Chaos Engineering & Multi-Region Active-Active",
        description: "Cell-based architecture, fault injection drills, regional evacuation.",
        done: false,
      },
    ],
  },
];

export const FUNDAMENTALS_TOPICS = [
  {
    code: "ARCH-402",
    slug: "consistent-hashing",
    title: "Consistent Hashing & Virtual Nodes",
    category: "Partitioning",
    difficulty: "ADVANCED",
    estMinutes: 18,
    status: "LIVE LAB",
    completed: true,
    summary: "Eliminate modulo rehash stampedes using a 32-bit ring continuum, vNodes, and rack-aware replicas.",
  },
  {
    code: "ARCH-101",
    slug: "cap-pacelc",
    title: "CAP & PACELC Theorems in Practice",
    category: "Consensus",
    difficulty: "INTERMEDIATE",
    estMinutes: 14,
    status: "VERIFIED",
    completed: true,
    summary: "Formal trade-offs between linearizability, availability, and steady-state latency under partitions.",
  },
  {
    code: "ARCH-204",
    slug: "lsm-vs-btree",
    title: "Storage Internals: LSM-Trees vs B+Trees",
    category: "Storage",
    difficulty: "ADVANCED",
    estMinutes: 22,
    status: "VERIFIED",
    completed: true,
    summary: "Write amplification, SSTable compaction strategies, WAL durability, and read-path Bloom filters.",
  },
  {
    code: "ARCH-310",
    slug: "raft-consensus",
    title: "Raft Consensus & Leader Election",
    category: "Consensus",
    difficulty: "ADVANCED",
    estMinutes: 25,
    status: "IN PROGRESS",
    completed: false,
    summary: "Term numbers, AppendEntries heartbeats, log matching property, and membership changes.",
  },
  {
    code: "ARCH-218",
    slug: "rate-limiting-algorithms",
    title: "Distributed Rate Limiting (Token Bucket & GCRA)",
    category: "Traffic Control",
    difficulty: "INTERMEDIATE",
    estMinutes: 16,
    status: "IN PROGRESS",
    completed: false,
    summary: "Redis Cell atomic scripts, sliding window logs, and bounding burst traffic across edge PoPs.",
  },
  {
    code: "ARCH-322",
    slug: "idempotency-fencing",
    title: "Idempotency Keys & Fencing Tokens",
    category: "Reliability",
    difficulty: "ADVANCED",
    estMinutes: 20,
    status: "QUEUED",
    completed: false,
    summary: "Preventing duplicate side effects during GC pauses, network retries, and split-brain lease expiries.",
  },
];

export const HLD_SYSTEMS = [
  {
    id: "HLD-01",
    title: "Distributed URL Shortener (100k QPS)",
    domain: "Edge & Storage",
    difficulty: "INTERMEDIATE",
    qps: "100k RPS",
    p99: "< 5ms",
    companies: ["Meta", "Google", "Amazon"],
    status: "MASTERED",
    href: "/playground",
  },
  {
    id: "HLD-02",
    title: "Global Distributed Rate Limiter",
    domain: "Traffic Control",
    difficulty: "ADVANCED",
    qps: "1M RPS",
    p99: "< 2ms",
    companies: ["Stripe", "Cloudflare", "Meta"],
    status: "65% DONE",
    href: "/playground",
  },
  {
    id: "HLD-03",
    title: "Resilient Idempotency Key Service",
    domain: "Payments",
    difficulty: "ADVANCED",
    qps: "50k RPS",
    p99: "< 15ms",
    companies: ["Stripe", "Uber", "Amazon"],
    status: "DAILY CHALLENGE",
    href: "/playground",
  },
  {
    id: "HLD-04",
    title: "Kafka-Scale Distributed Event Log",
    domain: "Streaming",
    difficulty: "ADVANCED",
    qps: "2M msg/s",
    p99: "< 10ms",
    companies: ["LinkedIn", "Netflix", "Uber"],
    status: "IN PROGRESS",
    href: "/playground",
  },
  {
    id: "HLD-05",
    title: "Multi-Region Chat & Presence Engine",
    domain: "Real-Time",
    difficulty: "ADVANCED",
    qps: "500k msg/s",
    p99: "< 40ms",
    companies: ["Meta", "Discord", "Slack"],
    status: "QUEUED",
    href: "/playground",
  },
  {
    id: "HLD-06",
    title: "Distributed Key-Value Store (Dynamo-style)",
    domain: "Storage",
    difficulty: "ADVANCED",
    qps: "250k RPS",
    p99: "< 8ms",
    companies: ["Amazon", "Google", "Databricks"],
    status: "MASTERED",
    href: "/fundamentals/consistent-hashing",
  },
];

export const LLD_PROBLEMS = [
  {
    id: "LLD-01",
    title: "Elevator System Dispatcher (SCAN / LOOK)",
    javaFeatures: "Virtual Threads, ReentrantLock, Sealed States",
    patterns: ["State", "Strategy", "Observer"],
    difficulty: "INTERMEDIATE",
    progress: "30%",
  },
  {
    id: "LLD-02",
    title: "Thread-Safe ConsistentHashRouter",
    javaFeatures: "ConcurrentSkipListMap, Records, MurmurHash3",
    patterns: ["Strategy", "Template Method"],
    difficulty: "ADVANCED",
    progress: "100%",
  },
  {
    id: "LLD-03",
    title: "Concurrent LRU / LFU Cache Engine",
    javaFeatures: "ReadWriteLock, Generics, Striped Segments",
    patterns: ["Strategy", "Factory Method"],
    difficulty: "INTERMEDIATE",
    progress: "100%",
  },
  {
    id: "LLD-04",
    title: "In-Memory Pub-Sub Message Broker",
    javaFeatures: "StructuredTaskScope, BlockingQueue, AtomicLong",
    patterns: ["Observer", "Command", "Proxy"],
    difficulty: "ADVANCED",
    progress: "0%",
  },
  {
    id: "LLD-05",
    title: "Multi-Level Parking Lot & Surge Pricing",
    javaFeatures: "Pattern Matching Switch, BigDecimal, EnumMap",
    patterns: ["Strategy", "Factory", "Singleton"],
    difficulty: "BEGINNER",
    progress: "100%",
  },
];

export const GOF_PATTERNS = [
  { name: "Factory Method", group: "Creational", usage: "Protocol handler instantiation", java21: "Sealed interfaces + switch" },
  { name: "Abstract Factory", group: "Creational", usage: "Cloud provider storage SDKs", java21: "Generic factory providers" },
  { name: "Builder", group: "Creational", usage: "Immutable HTTP / gRPC request config", java21: "Java Records + fluent builder" },
  { name: "Prototype", group: "Creational", usage: "Topology node cloning on canvas", java21: "Copy constructors / record withers" },
  { name: "Singleton", group: "Creational", usage: "Metrics registry & clock provider", java21: "Enum singleton (serialization-safe)" },
  { name: "Adapter", group: "Structural", usage: "Legacy payment gateway wrapper", java21: "Functional interface adapters" },
  { name: "Bridge", group: "Structural", usage: "Decoupling storage engine from index", java21: "Composition over inheritance" },
  { name: "Composite", group: "Structural", usage: "Hierarchical rate-limit policy tree", java21: "Sealed tree records" },
  { name: "Decorator", group: "Structural", usage: "Retry, circuit-breaker & metrics wrappers", java21: "Composable UnaryOperator" },
  { name: "Facade", group: "Structural", usage: "Unified distributed cache client", java21: "Package-private subsystem hides" },
  { name: "Flyweight", group: "Structural", usage: "Shared immutable hash ring metadata", java21: "ConcurrentHashMap interning" },
  { name: "Proxy", group: "Structural", usage: "Remote RPC stub & lazy connection pool", java21: "Dynamic Proxy / interface delegation" },
  { name: "Strategy", group: "Behavioral", usage: "Load-balancing & eviction policies", java21: "Functional interfaces + lambdas" },
  { name: "Observer", group: "Behavioral", usage: "Cluster membership change listeners", java21: "Flow.Publisher / async callbacks" },
  { name: "Command", group: "Behavioral", usage: "Undo/redo canvas operations & WAL logs", java21: "Sealed command records" },
  { name: "State", group: "Behavioral", usage: "Circuit breaker (Closed/Open/Half-Open)", java21: "Exhaustive sealed state machine" },
  { name: "Chain of Responsibility", group: "Behavioral", usage: "Envoy HTTP filter & auth middleware", java21: "Pipeline filter list" },
  { name: "Template Method", group: "Behavioral", usage: "Consensus RPC request lifecycle", java21: "Abstract base with hook methods" },
  { name: "Mediator", group: "Behavioral", usage: "Elevator dispatcher & shard coordinator", java21: "Centralized event bus" },
  { name: "Memento", group: "Behavioral", usage: "Raft state machine snapshots", java21: "Immutable snapshot records" },
  { name: "Iterator", group: "Behavioral", usage: "SSTable merge-sort cursor", java21: "Spliterator / Stream pipeline" },
  { name: "Visitor", group: "Behavioral", usage: "AST / query plan cost estimator", java21: "Pattern matching on sealed types" },
  { name: "Interpreter", group: "Behavioral", usage: "SLA alert rule expression evaluator", java21: "Recursive descent sealed AST" },
];

export const INTERVIEW_QUESTIONS = [
  { id: "Q-01", title: "Design a Global Rate Limiter for 1M RPS", type: "HLD", difficulty: "ADVANCED", companies: ["Stripe", "Meta"], freq: "VERY HIGH", solved: true },
  { id: "Q-02", title: "Design a Fault-Tolerant Distributed Cache (Consistent Hashing)", type: "HLD", difficulty: "ADVANCED", companies: ["Meta", "Google", "Amazon"], freq: "VERY HIGH", solved: true },
  { id: "Q-03", title: "Design an Idempotent Payment Processing Coordinator", type: "HLD", difficulty: "ADVANCED", companies: ["Stripe", "Amazon"], freq: "HIGH", solved: false },
  { id: "Q-04", title: "Implement a Thread-Safe Elevator Scheduler in Java 21", type: "LLD", difficulty: "INTERMEDIATE", companies: ["Amazon", "Uber"], freq: "HIGH", solved: false },
  { id: "Q-05", title: "Design a Distributed Task Scheduler (Cron at Scale)", type: "HLD", difficulty: "ADVANCED", companies: ["Google", "Uber"], freq: "HIGH", solved: true },
  { id: "Q-06", title: "Implement a Concurrent Rate Limiter Library (GCRA)", type: "LLD", difficulty: "ADVANCED", companies: ["Stripe", "Cloudflare"], freq: "MEDIUM", solved: false },
  { id: "Q-07", title: "Design a Multi-Region Active-Active URL Shortener", type: "HLD", difficulty: "INTERMEDIATE", companies: ["Meta", "Google"], freq: "HIGH", solved: true },
  { id: "Q-08", title: "Implement a Lock-Free Ring Buffer / Disruptor", type: "LLD", difficulty: "ADVANCED", companies: ["Citadel", "Netflix"], freq: "MEDIUM", solved: false },
];

export const COMPANY_PACKS = [
  { name: "Meta", level: "E5 / E6 Staff", readiness: 78, focus: "Fan-out Feeds, Memcache/TAO, Messaging, Real-time Video", questions: 14 },
  { name: "Google", level: "L5 / L6 Staff", readiness: 72, focus: "Spanner/TrueTime, Global Search Index, Colossus, MapReduce", questions: 16 },
  { name: "Amazon", level: "L6 Principal", readiness: 84, focus: "DynamoDB Partitioning, Order Ledger, SQS/SNS, Inventory Locks", questions: 12 },
  { name: "Stripe", level: "L4 / L5 Staff", readiness: 65, focus: "Idempotency Keys, Double-Entry Ledgers, Webhooks, Rate Limiting", questions: 8 },
  { name: "Netflix", level: "L5 / L6 Senior", readiness: 70, focus: "Open Connect CDN, Chaos Kong, Adaptive Bitrate, Zuul Gateway", questions: 9 },
];

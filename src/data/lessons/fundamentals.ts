import type { Lesson } from "@/types/lesson";

export const FUNDAMENTAL_LESSONS: Lesson[] = [
  // MODULE A — Networking & Computer Science
  {
    id: "fund-client-server-http-tcp",
    slug: "networking-http-tcp-dns-tls",
    category: "fundamentals",
    module: "Module A · Networking & Protocols",
    title: "Client-Server Networking: DNS, TCP/UDP, TLS, and HTTP/3",
    description:
      "Trace a request end-to-end from DNS resolution and TCP/TLS handshakes to HTTP/2 multiplexing, HTTP/3 over QUIC, and connection pooling.",
    difficulty: "Beginner",
    estimatedMinutes: 16,
    learningObjectives: [
      "Trace every network round-trip in a browser-to-origin HTTPS request.",
      "Contrast TCP reliability with UDP low-latency framing and explain why HTTP/3 runs on QUIC.",
      "Size connection pools and explain how keep-alive eliminates handshake overhead.",
    ],
    prerequisites: ["Basic IP addressing and sockets"],
    realWorldAnalogy:
      "DNS is the phonebook lookup, TCP is dialing and confirming both parties can hear each other before speaking, TLS is switching to an agreed cipher, and HTTP is the structured conversation protocol.",
    sections: [
      {
        id: "request-lifecycle",
        heading: "End-to-end request lifecycle",
        paragraphs: [
          "Every web request begins with recursive DNS resolution (browser cache → OS resolver → ISP/recursive resolver → Root → TLD → Authoritative nameserver) to translate a domain name into an IPv4/IPv6 address.",
          "With TCP + TLS 1.3, the client performs a 1-RTT TCP SYN/SYN-ACK/ACK handshake followed by a 1-RTT TLS 1.3 key exchange before transmitting the first HTTP payload. HTTP/3 over QUIC merges transport and TLS handshakes into 1 RTT (0 RTT on session resumption) and eliminates TCP head-of-line blocking.",
        ],
        diagram: `Client ──(1. DNS UDP/53)──► Recursive Resolver ──► Authoritative NS
  │
  ├──(2. TCP 3-way Handshake: SYN / SYN-ACK / ACK)──► Edge Load Balancer
  ├──(3. TLS 1.3 Key Exchange + Cert Verify)────────► TLS Termination
  └──(4. HTTP/2 Multiplexed Streams / Connection Pool)──► Origin Service`,
      },
      {
        id: "rpc-and-realtime",
        heading: "REST vs gRPC vs WebSockets",
        paragraphs: [
          "REST over HTTP/1.1 or HTTP/2 uses human-readable JSON and standard HTTP verbs, making it ideal for public APIs and browser clients. gRPC runs strictly over HTTP/2 using binary Protocol Buffers, reducing payload size by 5–10× and supporting bidirectional streaming for internal microservice meshes.",
          "WebSockets upgrade an HTTP connection into a persistent full-duplex TCP channel for low-latency server push (chat, live collaboration, market ticks), whereas Server-Sent Events (SSE) provide simpler unidirectional streaming over standard HTTP.",
        ],
      },
      {
        id: "proxies-and-pooling",
        heading: "Reverse proxies, load balancers, API gateways & connection pooling",
        paragraphs: [
          "A forward proxy acts on behalf of clients (egress filtering, privacy), while a reverse proxy (Nginx, Envoy) sits in front of servers to terminate TLS, compress responses, and route traffic. L4 load balancers route packets by IP/port with minimal CPU overhead; L7 load balancers inspect HTTP headers, paths, and cookies for canary routing and rate limiting.",
          "API gateways layer cross-cutting concerns—JWT authentication, per-tenant rate limiting, schema validation, and request aggregation. Between services, HTTP/DB connection pools reuse established TCP+TLS sockets so every request avoids paying 2–3ms of handshake latency and ephemeral port exhaustion.",
        ],
      },
    ],
    comparisonTable: {
      headers: ["Protocol", "Transport", "Payload", "Best Use Case"],
      rows: [
        ["REST / HTTP/2", "TCP + TLS", "JSON (text)", "Public APIs, browser apps, cacheable resources"],
        ["gRPC", "HTTP/2 (TCP)", "Protobuf (binary)", "Low-latency internal microservices, streaming RPC"],
        ["WebSockets", "TCP (upgraded)", "Binary / Text frames", "Bidirectional chat, collaborative editing, gaming"],
        ["HTTP/3 (QUIC)", "UDP + TLS 1.3", "Multiplexed streams", "Mobile networks with packet loss & IP handoffs"],
      ],
    },
    advantages: [
      "HTTP/2 & HTTP/3 multiplexing eliminate per-request TCP handshake overhead.",
      "gRPC strict schemas prevent breaking contract drift between backend teams.",
      "Connection pooling caps concurrent backend sockets and stabilizes p99 latency.",
    ],
    disadvantages: [
      "Stateful WebSockets complicate horizontal scaling and graceful deploys.",
      "TLS 1.3 termination and L7 inspection add CPU overhead at the ingress tier.",
      "Aggressive DNS TTLs reduce caching efficiency; long TTLs slow failover.",
    ],
    commonMistakes: [
      "Confusing bandwidth (pipe width in Gbps) with latency (round-trip time in ms).",
      "Setting unbounded connection pools that exhaust PostgreSQL worker processes.",
      "Using WebSockets when simple HTTP polling or SSE would suffice.",
    ],
    interviewQuestions: [
      {
        question: "Why does HTTP/2 still suffer from head-of-line blocking, and how does HTTP/3 fix it?",
        keyPoints:
          "HTTP/2 multiplexes streams over one TCP connection; a single lost TCP packet stalls delivery of all streams until retransmitted. QUIC runs over UDP with independent per-stream loss recovery.",
      },
      {
        question: "When would you place an L4 load balancer in front of an L7 load balancer?",
        keyPoints:
          "L4 (Maglev/NLB) absorbs massive packet floods and distributes raw TCP connections across a horizontally scaled fleet of L7 Envoy/Nginx proxies.",
      },
    ],
    knowledgeCheck: {
      question: "Which protocol eliminates TCP-level head-of-line blocking for multiplexed streams on lossy mobile networks?",
      options: [
        { id: "A", text: "HTTP/1.1 with Keep-Alive" },
        { id: "B", text: "HTTP/2 over TLS 1.3" },
        { id: "C", text: "HTTP/3 over QUIC (UDP)" },
        { id: "D", text: "REST over Long Polling" },
      ],
      correctId: "C",
      explanation: "HTTP/3 runs on QUIC over UDP, isolating packet loss to the individual stream rather than stalling the entire connection.",
    },
    keyConcepts: ["DNS Resolution", "TCP vs UDP", "TLS 1.3", "QUIC / HTTP/3", "gRPC", "L4 vs L7 LB", "Connection Pooling"],
    relatedSlugs: [
      { category: "fundamentals", slug: "scalability-load-balancing-rate-limiting", title: "Scalability & Rate Limiting" },
      { category: "hld", slug: "url-shortener", title: "HLD: URL Shortener" },
    ],
  },

  // MODULE B — Database Fundamentals
  {
    id: "fund-databases-indexing-transactions",
    slug: "databases-indexing-acid-sharding",
    category: "fundamentals",
    module: "Module B · Database Internals",
    title: "Database Internals: B+Trees vs LSM-Trees, ACID, Replication & Sharding",
    description:
      "Understand how PostgreSQL and NoSQL engines store data on disk, guarantee isolation levels, replicate safely, and shard across machines.",
    difficulty: "Intermediate",
    estimatedMinutes: 22,
    learningObjectives: [
      "Compare B+Tree in-place page updates against LSM-Tree append-only SSTable compaction.",
      "Differentiate Read Committed, Repeatable Read, Snapshot Isolation, and Serializable.",
      "Design sharding keys that avoid hot partitions and cross-shard distributed transactions.",
    ],
    prerequisites: ["Basic SQL queries and primary keys"],
    realWorldAnalogy:
      "A B+Tree is a sorted library card catalog updated in place; an LSM-Tree is a notebook where you append every change quickly at the back and periodically merge pages into sorted volumes.",
    sections: [
      {
        id: "storage-engines",
        heading: "Indexing: B+Trees, Hash Indexes, Composite Indexes & LSM-Trees",
        paragraphs: [
          "Relational databases like PostgreSQL default to B+Trees: balanced trees with high branching factor (hundreds of keys per 8KB page) so lookups take 3–4 page reads even for 100M rows. Composite indexes (e.g., `(tenant_id, created_at DESC)`) follow the leftmost-prefix rule—queries filtering only on `created_at` cannot use the index efficiently.",
          "Write-heavy NoSQL stores (Cassandra, RocksDB, ScyllaDB) use Log-Structured Merge-Trees (LSM-Trees). Writes append sequentially to a Write-Ahead Log (WAL) and an in-memory MemTable, flushing immutable sorted SSTables to disk. Reads check Bloom filters to skip SSTables that cannot contain the key, trading slightly slower reads for very high write throughput.",
        ],
        diagram: `Write Path (LSM-Tree):
  Client Write ──► Append WAL (disk) + MemTable (RAM)
                        │ (when full)
                        ▼
               Flush Immutable SSTable (L0) ──► Background Compaction (L1..Ln)`,
      },
      {
        id: "acid-and-isolation",
        heading: "Transactions, ACID & Isolation Levels",
        paragraphs: [
          "ACID guarantees Atomicity (all-or-nothing via WAL/undo), Consistency (schema/constraint invariants), Isolation (concurrent transactions do not corrupt each other), and Durability (fsynced WAL survives crashes).",
          "PostgreSQL defaults to Read Committed (prevents dirty reads, allows non-repeatable reads). Repeatable Read uses MVCC snapshots to prevent non-repeatable reads and phantom reads, though write skew can still occur unless you use `SELECT ... FOR UPDATE` or Serializable Snapshot Isolation (SSI).",
        ],
      },
      {
        id: "replication-and-sharding",
        heading: "Read Replicas, Replication Lag & Horizontal Sharding",
        paragraphs: [
          "Leader-follower replication scales read-heavy workloads by routing `SELECT` queries to read replicas. Because async replication introduces replication lag (milliseconds to seconds), read-after-write consistency requires routing a user's own reads to the leader briefly after a write.",
          "When write throughput or dataset size exceeds a single machine, horizontal sharding partitions rows across independent nodes by a shard key (e.g., `user_id` or `tenant_id`). Choosing a monotonic timestamp as a shard key creates a write hotspot on the newest shard; hash-based sharding distributes writes evenly at the cost of scatter-gather range queries.",
        ],
      },
    ],
    comparisonTable: {
      headers: ["Dimension", "PostgreSQL (Relational / B+Tree)", "MongoDB / DynamoDB (NoSQL)"],
      rows: [
        ["Schema", "Strict relational tables, foreign keys", "Flexible documents or key-value items"],
        ["Transactions", "Full multi-row ACID & joins", "Single-document atomic; limited cross-partition"],
        ["Write Pattern", "In-place 8KB page updates + WAL", "LSM-Tree / partitioned log-structured writes"],
        ["Scaling", "Vertical + read replicas + Citus/app sharding", "Native horizontal sharding by partition key"],
      ],
    },
    advantages: [
      "Proper composite and covering indexes turn full table scans into sub-millisecond index-only scans.",
      "Read replicas isolate heavy analytical queries from latency-sensitive OLTP writes.",
      "PgBouncer / HikariCP connection pooling prevents PostgreSQL process-per-connection exhaustion.",
    ],
    disadvantages: [
      "Every secondary index slows down writes (write amplification) and consumes RAM/disk.",
      "Cross-shard joins and distributed transactions dramatically increase latency and operational complexity.",
      "Denormalization improves read speed but introduces dual-write drift risks.",
    ],
    commonMistakes: [
      "Indexing low-cardinality boolean columns without partial index predicates.",
      "Assuming Read Committed prevents lost updates on read-modify-write balance transfers.",
      "Sharding prematurely before exhausting indexing, query tuning, caching, and vertical scaling.",
    ],
    interviewQuestions: [
      {
        question: "How does MVCC allow readers to never block writers in PostgreSQL?",
        keyPoints:
          "Each tuple stores `xmin`/`xmax` transaction IDs; updates write a new row version instead of overwriting in place, so concurrent snapshots read consistent historical versions while VACUUM reclaims dead tuples.",
      },
      {
        question: "What happens if your shard key is a celebrity's `user_id`?",
        keyPoints:
          "Hot partition skew: one shard receives disproportionate QPS. Mitigate via key salting (appending a random suffix 0..N) or isolating hot tenants onto dedicated shards.",
      },
    ],
    knowledgeCheck: {
      question: "Why do LSM-Tree databases use Bloom filters on the read path?",
      options: [
        { id: "A", text: "To encrypt SSTables at rest" },
        { id: "B", text: "To quickly rule out SSTables that definitely do not contain a requested key" },
        { id: "C", text: "To replace the Write-Ahead Log" },
        { id: "D", text: "To enforce foreign key constraints across shards" },
      ],
      correctId: "B",
      explanation: "Bloom filters have zero false negatives, letting the storage engine skip disk reads on SSTables that cannot contain the key.",
    },
    keyConcepts: ["B+Tree", "LSM-Tree", "WAL", "MVCC", "ACID & Isolation", "Read Replicas", "Shard Key", "Connection Pooling"],
    relatedSlugs: [
      { category: "fundamentals", slug: "consistent-hashing", title: "Consistent Hashing & Virtual Nodes" },
      { category: "fundamentals", slug: "caching-redis-strategies", title: "Caching & Redis Strategies" },
    ],
  },

  // MODULE C — Caching
  {
    id: "fund-caching-redis",
    slug: "caching-redis-strategies",
    category: "fundamentals",
    module: "Module C · Caching",
    title: "Caching Architecture: Strategies, Eviction, Redis & Failure Modes",
    description:
      "Master cache-aside, write-through, write-back, LRU/LFU eviction, TTL jitter, and defenses against cache stampede, penetration, and avalanche.",
    difficulty: "Intermediate",
    estimatedMinutes: 18,
    learningObjectives: [
      "Choose between Cache-Aside, Read-Through, Write-Through, Write-Around, and Write-Back.",
      "Explain LRU vs LFU eviction trade-offs and Redis single-threaded event loop performance.",
      "Mitigate cache stampede (thundering herd), cache penetration, and cache avalanche.",
    ],
    prerequisites: ["Database read/write paths"],
    realWorldAnalogy:
      "A cache is keeping your most-referenced handbook open on your desk instead of walking down three flights of stairs to the archive room for every lookup.",
    sections: [
      {
        id: "caching-patterns",
        heading: "Core caching patterns",
        paragraphs: [
          "Cache-Aside (Lazy Loading) is the default pattern: the application checks Redis first; on a miss it queries PostgreSQL, populates Redis with a TTL, and returns the result. On writes, the application updates PostgreSQL and invalidates (deletes) the cache key—preferring delete over overwrite to avoid concurrent race conditions leaving stale values.",
          "Write-Through updates cache and database synchronously (stronger freshness, higher write latency). Write-Back (Write-Behind) writes only to cache and flushes asynchronously to the database in batches (ultra-fast writes, risk of data loss if the cache node crashes before flushing). Write-Around bypasses the cache on writes to avoid polluting RAM with rarely-read rows.",
        ],
      },
      {
        id: "failure-modes",
        heading: "Stampede, penetration, and avalanche",
        paragraphs: [
          "Cache Stampede (Thundering Herd): A popular key expires and 5,000 concurrent requests miss simultaneously and hammer the database. Fix with request coalescing (singleflight / distributed mutex) or probabilistic early refresh before TTL expiry.",
          "Cache Penetration: Malicious or buggy queries request non-existent IDs that never exist in cache or DB. Fix by caching short-TTL null sentinels or checking a Bloom filter at the edge.",
          "Cache Avalanche: Thousands of keys share the exact same expiration timestamp (e.g., midnight bulk load) and expire together. Fix by adding random TTL jitter (e.g., `baseTTL + random(0, 15%)`).",
        ],
      },
      {
        id: "eviction-and-redis",
        heading: "Eviction policies & distributed Redis",
        paragraphs: [
          "When memory reaches `maxmemory`, Redis evicts keys using approximated LRU (Least Recently Used), LFU (Least Frequently Used—better when one-off scans would otherwise pollute LRU), or FIFO. Redis Cluster partitions keys across 16,384 hash slots (`CRC16(key) % 16384`) mapped across primary shards with asynchronous replicas.",
        ],
      },
    ],
    comparisonTable: {
      headers: ["Failure Mode", "Root Cause", "Primary Defense"],
      rows: [
        ["Cache Stampede", "Hot key expires under high concurrency", "Singleflight / mutex lock + early refresh"],
        ["Cache Penetration", "Repeated lookups for non-existent keys", "Bloom filter + short-TTL null caching"],
        ["Cache Avalanche", "Synchronized mass TTL expiry or node outage", "Randomized TTL jitter + circuit breaker"],
      ],
    },
    advantages: [
      "Sub-millisecond RAM reads absorb 90–99% of read-heavy database load.",
      "Reduces database CPU and IOPS costs dramatically at high read-to-write ratios.",
    ],
    disadvantages: [
      "Introduces eventual consistency and cache invalidation bugs.",
      "Cold cache starts after cluster failure can overload primary databases.",
    ],
    commonMistakes: [
      "Updating cache before database write succeeds, leaving phantom data on rollback.",
      "Setting identical TTLs on batch-warmed keys without jitter.",
      "Caching unbounded large payloads (> 1MB) in single-threaded Redis, blocking all other clients.",
    ],
    interviewQuestions: [
      {
        question: "Why is deleting a cache key after a DB write usually safer than updating the cache value?",
        keyPoints:
          "Under concurrent writes A and B, DB may commit A then B while cache updates B then A, leaving stale A permanently until TTL. Deleting forces the next read to fetch the latest committed state.",
      },
    ],
    knowledgeCheck: {
      question: "How do you prevent a cache avalanche when pre-warming 100,000 product keys at startup?",
      options: [
        { id: "A", text: "Disable TTL completely" },
        { id: "B", text: "Add randomized jitter to each key's TTL" },
        { id: "C", text: "Switch from Redis to a relational database" },
        { id: "D", text: "Use FIFO eviction instead of LRU" },
      ],
      correctId: "B",
      explanation: "Randomized TTL jitter spreads expirations smoothly over time instead of creating synchronized DB traffic spikes.",
    },
    keyConcepts: ["Cache-Aside", "Write-Through", "Write-Back", "LRU vs LFU", "TTL Jitter", "Singleflight", "Redis Hash Slots"],
    relatedSlugs: [
      { category: "fundamentals", slug: "consistent-hashing", title: "Consistent Hashing & Virtual Nodes" },
      { category: "hld", slug: "distributed-cache", title: "HLD: Distributed Cache" },
    ],
  },

  // MODULE D — Distributed Systems (Consistent Hashing — preserved with interactive ring!)
  {
    id: "fund-consistent-hashing",
    slug: "consistent-hashing",
    category: "fundamentals",
    module: "Module D · Distributed Systems",
    title: "Consistent Hashing: Designing Fault-Tolerant Distributed Caches",
    description:
      "Decouple key placement from cluster size using a 32-bit hash ring, virtual nodes, deterministic hashing, and rack-aware replica selection.",
    difficulty: "Advanced",
    estimatedMinutes: 18,
    learningObjectives: [
      "Explain why naive hash(key) % N triggers cascading cache stampedes when a node crashes.",
      "Trace how keys and virtual node tokens route clockwise on a 32-bit ring in O(log V) time.",
      "Compute distribution variance (σ) and rebalance cost with and without virtual nodes.",
      "Implement a thread-safe, rack-aware ConsistentHashRouter in Java 21 with Murmur3-style hashing.",
    ],
    prerequisites: ["Hashing basics", "Caching fundamentals"],
    realWorldAnalogy:
      "Imagine a circular clock face numbered 0 to 11 where three postal clerks stand at 2, 6, and 10. Every incoming package walks clockwise to the first clerk it meets. If clerk 6 leaves, only packages between 3 and 6 walk onward to clerk 10; all other packages stay put.",
    sections: [
      {
        id: "what-and-why",
        heading: "1. What is consistent hashing and why does it matter?",
        paragraphs: [
          "Consistent hashing projects both storage hosts and data keys onto the same fixed circular continuum [0, 2^32 - 1]. When a node joins or crashes, only the keys in the adjacent clockwise segment move—strictly K / N keys on average.",
          "In naive modulo hashing (hash(key) % N), losing 1 host in a 100-node cluster shifts N from 100 to 99, remapping ~99% of keys simultaneously and triggering a catastrophic cache stampede against the underlying database.",
        ],
      },
      {
        id: "how-it-works",
        heading: "2. Virtual nodes and rack-aware replica selection",
        paragraphs: [
          "With a single token per physical host on small clusters, random hash placement causes severe key skew and dumps 100% of a crashed host's load onto one neighbor. Virtual nodes (100–200 tokens per physical host) smooth standard deviation below 5% and spread failover load across all surviving hosts.",
          "For durability (replication factor R = 3), walking clockwise on the ring can hit two virtual tokens owned by the same physical host or rack. Production routers iterate the ring tailMap and skip tokens whose physical hostId or rackId is already selected.",
        ],
      },
    ],
    comparisonTable: {
      headers: ["Metric (100-node cluster, 1 crash)", "Modulo (% N)", "Consistent Ring + vNodes"],
      rows: [
        ["Keys remapped", "~99% ((N-1)/N)", "~1% (K / N)"],
        ["Key lookup complexity", "O(1)", "O(log V), where V = N × vNodes"],
        ["Node join / leave", "O(K) full rehash", "O(vNodes × log V)"],
      ],
    },
    codeExample: {
      filename: "ConsistentHashRouter.java",
      runtime: "Java 21 LTS",
      code: `package com.systemforge.algorithms;

import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.ConcurrentSkipListMap;

public final class ConsistentHashRouter {
    public record PhysicalNode(String nodeId, String rackId, int weight) {}

    private final int virtualNodesPerWeight;
    private final ConcurrentSkipListMap<Long, PhysicalNode> ring = new ConcurrentSkipListMap<>();

    public ConsistentHashRouter(int virtualNodesPerWeight) {
        if (virtualNodesPerWeight <= 0) throw new IllegalArgumentException("vNodes must be > 0");
        this.virtualNodesPerWeight = virtualNodesPerWeight;
    }

    public void addNode(PhysicalNode node) {
        int totalVNodes = Math.max(1, node.weight()) * virtualNodesPerWeight;
        for (int i = 0; i < totalVNodes; i++) {
            ring.put(murmur3_32(node.nodeId() + "#vn-" + i), node);
        }
    }

    public void removeNode(PhysicalNode node) {
        int totalVNodes = Math.max(1, node.weight()) * virtualNodesPerWeight;
        for (int i = 0; i < totalVNodes; i++) {
            ring.remove(murmur3_32(node.nodeId() + "#vn-" + i));
        }
    }

    public Optional<PhysicalNode> route(String key) {
        List<PhysicalNode> replicas = routeReplicas(key, 1, false);
        return replicas.isEmpty() ? Optional.empty() : Optional.of(replicas.getFirst());
    }

    public List<PhysicalNode> routeReplicas(String key, int replicationFactor, boolean rackAware) {
        if (ring.isEmpty() || replicationFactor <= 0) return List.of();
        long hash = murmur3_32(key);
        List<PhysicalNode> selected = new ArrayList<>(replicationFactor);
        Set<String> seenHosts = new HashSet<>();
        Set<String> seenRacks = new HashSet<>();

        for (PhysicalNode candidate : clockwiseEntries(hash)) {
            if (seenHosts.contains(candidate.nodeId())) continue;
            if (rackAware && seenRacks.contains(candidate.rackId())) continue;
            seenHosts.add(candidate.nodeId());
            seenRacks.add(candidate.rackId());
            selected.add(candidate);
            if (selected.size() == replicationFactor) break;
        }
        return selected;
    }

    private Iterable<PhysicalNode> clockwiseEntries(long hash) {
        List<PhysicalNode> ordered = new ArrayList<>(ring.tailMap(hash, true).values());
        ordered.addAll(ring.headMap(hash, false).values());
        return ordered;
    }

    public static long murmur3_32(String input) {
        byte[] data = input.getBytes(StandardCharsets.UTF_8);
        int h1 = 0x9747b28c;
        for (byte b : data) {
            int k1 = b & 0xFF;
            k1 *= 0xcc9e2d51;
            k1 = Integer.rotateLeft(k1, 15);
            k1 *= 0x1b873593;
            h1 ^= k1;
            h1 = Integer.rotateLeft(h1, 13);
            h1 = h1 * 5 + 0xe6546b64;
        }
        h1 ^= data.length;
        h1 ^= (h1 >>> 16);
        h1 *= 0x85ebca6b;
        h1 ^= (h1 >>> 13);
        h1 *= 0xc2b2ae35;
        h1 ^= (h1 >>> 16);
        return Integer.toUnsignedLong(h1);
    }
}`,
      annotations: [
        { lines: "8", explanation: "Java 21 record models immutable node identity, rack/AZ metadata, and hardware weight." },
        { lines: "36–51", explanation: "routeReplicas walks clockwise past the key hash, skipping duplicate physical hosts and (when rackAware=true) duplicate racks." },
        { lines: "60–78", explanation: "Zero-allocation deterministic Murmur3-32 hash avoids per-request MessageDigest allocation overhead." },
      ],
    },
    advantages: [
      "Limits key movement to K / N on average when scaling or recovering from node crashes.",
      "Weighted virtual nodes match heterogeneous hardware capacities cleanly.",
      "Zero centralized routing bottleneck—clients compute routing locally in O(log V).",
    ],
    disadvantages: [
      "Does not solve single hot-key traffic spikes (requires L1 caching or key salting).",
      "Destroys lexicographical ordering, making range scans impractical.",
      "Ring membership changes require gossip or etcd/ZooKeeper coordination.",
    ],
    commonMistakes: [
      "Allocating MessageDigest.getInstance('MD5') on every lookup in hot paths.",
      "Forgetting to deduplicate physical hosts or racks when selecting R replicas.",
      "Using too few virtual nodes (< 50) on small clusters, causing severe shard skew.",
    ],
    interviewQuestions: [
      {
        question: "How do you guarantee atomic ring updates when adding 150 virtual nodes?",
        keyPoints:
          "Build a new immutable TreeMap snapshot and swap an AtomicReference<NavigableMap> so concurrent readers never observe a half-inserted shard.",
      },
      {
        question: "How does consistent hashing differ from Rendezvous (HRW) hashing?",
        keyPoints:
          "Rendezvous hashing computes hash(key, node) for every node in O(N) without virtual nodes, giving perfect balance for small N; consistent hashing scales to large N in O(log V).",
      },
    ],
    knowledgeCheck: {
      question: "A 10-shard consistent hash ring with 150 vNodes/shard loses 1 shard. Roughly what fraction of keys remap?",
      options: [
        { id: "A", text: "Roughly 90% of keys rehash because N changed from 10 to 9." },
        { id: "B", text: "Roughly K / N (10%) of keys move, spread evenly across the 9 surviving shards." },
        { id: "C", text: "Exactly 50% of keys rehash across the wrap-around boundary." },
        { id: "D", text: "0% of keys move until the shard recovers." },
      ],
      correctId: "B",
      explanation: "Consistent hashing moves only the failed shard's K / N keys (10%), and virtual nodes distribute that load across all 9 surviving shards.",
    },
    keyConcepts: ["Hash Ring", "Virtual Nodes", "MurmurHash3", "K / N Churn", "Rack-Aware Replicas", "ConcurrentSkipListMap"],
    relatedSlugs: [
      { category: "fundamentals", slug: "cap-pacelc-consensus", title: "CAP, PACELC & Raft Consensus" },
      { category: "hld", slug: "distributed-cache", title: "HLD: Distributed Cache" },
    ],
  },

  // MODULE D (cont.) — CAP, PACELC, Consensus, Raft, Quorums, Locks, Idempotency
  {
    id: "fund-cap-pacelc-consensus",
    slug: "cap-pacelc-consensus",
    category: "fundamentals",
    module: "Module D · Distributed Systems",
    title: "CAP, PACELC, Quorums, Raft Consensus, Distributed Locks & Idempotency",
    description:
      "Reason rigorously about network partitions, linearizability vs eventual consistency, Raft leader election, split-brain prevention, and fencing tokens.",
    difficulty: "Advanced",
    estimatedMinutes: 24,
    learningObjectives: [
      "Apply CAP under partitions and PACELC during normal steady-state operation.",
      "Calculate quorum overlap (R + W > N) and explain sloppy quorums vs strong consistency.",
      "Trace Raft leader election, log replication, and fencing tokens for safe distributed locks.",
    ],
    prerequisites: ["Database replication", "Networking basics"],
    realWorldAnalogy:
      "A quorum is a committee of 5 members where any decision needs 3 votes: any two groups of 3 must overlap by at least 1 member who knows the latest decision.",
    sections: [
      {
        id: "cap-and-pacelc",
        heading: "CAP theorem and PACELC",
        paragraphs: [
          "During a network partition (P), a distributed datastore must choose between linearizable Consistency (C—rejecting writes/reads on the minority side) or Availability (A—serving potentially stale data). Because network partitions are unavoidable in real data centers, CA is impossible across distributed nodes.",
          "PACELC extends CAP to normal operation: if there is a Partition (P), trade off Availability vs Consistency; Else (E—no partition), trade off Latency (L) vs Consistency (C). DynamoDB/Cassandra default to PA/EL (low latency, eventual consistency), whereas Spanner/etcd choose PC/EC (linearizable reads/writes).",
        ],
      },
      {
        id: "raft-and-quorums",
        heading: "Quorums, Raft consensus & split-brain",
        paragraphs: [
          "In leaderless replication (Dynamo), configuring R + W > N guarantees that every read quorum overlaps with the latest write quorum. However, vector clocks or Last-Write-Wins (LWW) are still needed to resolve concurrent writes.",
          "Raft achieves consensus through three mechanisms: (1) Leader Election with monotonically increasing terms and randomized election timeouts to break split votes; (2) Log Replication where the leader commits an entry only after a majority (⌊N/2⌋ + 1) persists it; and (3) Safety guarantees ensuring a newly elected leader contains all committed entries.",
        ],
        diagram: `5-Node Raft Cluster (Quorum = 3):
  Client Write ──► Leader (Term 7)
                     ├──► AppendEntries ──► Follower 1 (ACK)
                     ├──► AppendEntries ──► Follower 2 (ACK)  ──► Quorum (3/5) Reached → Commit!
                     ├──► AppendEntries ──► Follower 3 (slow)
                     └──✕ Partitioned ───► Follower 4 (cannot elect leader: 1 < 3)`,
      },
      {
        id: "locks-fencing-idempotency",
        heading: "Distributed locks, fencing tokens, retries & circuit breakers",
        paragraphs: [
          "A naive Redis TTL lock is unsafe if Client 1 pauses (stop-the-world GC), its lock expires, Client 2 acquires the lock, and Client 1 wakes up and overwrites storage. Fix this with monotonically increasing fencing tokens issued by the lock service (etcd/ZooKeeper): storage rejects any write carrying a token lower than the highest token already seen.",
          "Combine idempotency keys (stored atomically with the business mutation) with exponential backoff + full jitter for retries, circuit breakers (Closed → Open → Half-Open) to stop cascading failures, and bulkheads (isolated thread/connection pools per downstream dependency).",
        ],
      },
    ],
    comparisonTable: {
      headers: ["Consistency Model", "Guarantee", "Latency Cost", "Example Systems"],
      rows: [
        ["Linearizable (Strong)", "Global real-time ordering of ops", "High (quorum RTT)", "etcd, ZooKeeper, Spanner"],
        ["Causal Consistency", "Causally related ops seen in order", "Medium (vector clocks)", "MongoDB causal sessions"],
        ["Eventual Consistency", "Replicas converge if writes stop", "Low (local replica)", "DNS, DynamoDB default, Cassandra"],
      ],
    },
    advantages: [
      "Raft provides mathematically proven safety against split-brain writes.",
      "Fencing tokens + idempotency keys eliminate duplicate side effects under network retries.",
    ],
    disadvantages: [
      "Consensus quorums incur cross-AZ/cross-region RTT latency on every write.",
      "Gossip protocols converge fast for membership but cannot provide strict linearizability.",
    ],
    commonMistakes: [
      "Claiming a system can be 'CA' across multiple availability zones.",
      "Using Redis Redlock without fencing tokens for financial ledger mutations.",
      "Retrying non-idempotent POST requests without an idempotency key or jitter.",
    ],
    interviewQuestions: [
      {
        question: "Why does a Raft cluster usually have an odd number of nodes (3 or 5) instead of 4?",
        keyPoints:
          "Both 3-node and 4-node clusters tolerate at most 1 failure (quorum 2/3 vs 3/4), so adding a 4th node increases write quorum size without improving fault tolerance.",
      },
    ],
    knowledgeCheck: {
      question: "How does a storage server prevent a GC-paused worker with an expired distributed lock from corrupting data?",
      options: [
        { id: "A", text: "By increasing the lock TTL to 24 hours" },
        { id: "B", text: "By rejecting writes whose monotonic fencing token is lower than the highest seen token" },
        { id: "C", text: "By switching from TCP to UDP" },
        { id: "D", text: "By disabling garbage collection" },
      ],
      correctId: "B",
      explanation: "Fencing tokens let the storage tier enforce strict monotonicity regardless of client clock drift or GC pauses.",
    },
    keyConcepts: ["CAP & PACELC", "Linearizability", "Quorums (R+W>N)", "Raft Consensus", "Fencing Tokens", "Idempotency", "Circuit Breakers"],
    relatedSlugs: [
      { category: "fundamentals", slug: "messaging-kafka-event-driven", title: "Messaging, Kafka & Sagas" },
      { category: "hld", slug: "payment-system", title: "HLD: Payment System" },
    ],
  },

  // MODULE E — Messaging & Event-Driven Architecture
  {
    id: "fund-messaging-kafka",
    slug: "messaging-kafka-event-driven",
    category: "fundamentals",
    module: "Module E · Messaging & Event-Driven Architecture",
    title: "Messaging & Event-Driven Systems: Kafka, RabbitMQ, Outbox & Sagas",
    description:
      "Decouple producers and consumers with partitioned logs, consumer groups, delivery semantics, dead-letter queues, transactional outbox, CQRS, and Sagas.",
    difficulty: "Intermediate",
    estimatedMinutes: 20,
    learningObjectives: [
      "Contrast log-based brokers (Kafka) with smart-broker queues (RabbitMQ).",
      "Explain why partitioning guarantees per-key ordering and limits per-group parallelism.",
      "Implement reliable dual-writes using the Transactional Outbox pattern and Saga compensations.",
    ],
    prerequisites: ["Database transactions", "Idempotency"],
    realWorldAnalogy:
      "RabbitMQ is a post office that hands each letter to one worker and shreds it on delivery; Kafka is an append-only ledger book where multiple departments keep their own bookmark (offset) and can replay past pages anytime.",
    sections: [
      {
        id: "kafka-vs-rabbitmq",
        heading: "Kafka partitioned logs vs RabbitMQ queues",
        paragraphs: [
          "Kafka stores topics as immutable, partitioned append-only logs on disk (leveraging OS page cache and zero-copy `sendfile`). Ordering is guaranteed strictly within a single partition—routing all events for `order_id` to the same partition key preserves order. Within a Consumer Group, each partition is assigned to at most one consumer instance.",
          "RabbitMQ excels at complex routing (topic/headers exchanges), per-message TTLs, priority queues, and task-worker distribution where messages are deleted once acknowledged.",
        ],
        diagram: `Producer ──(key = order_id)──► Kafka Topic [P0, P1, P2]
                                    ├── P0 ──► Consumer A (Group 1)
                                    ├── P1 ──► Consumer B (Group 1)
                                    └── P2 ──► Consumer C (Group 1)
                                    └── (All P0..P2) ──► Analytics Group 2 (independent offsets)`,
      },
      {
        id: "delivery-and-outbox",
        heading: "Delivery semantics, DLQs & Transactional Outbox",
        paragraphs: [
          "At-most-once commits offsets before processing (may drop messages). At-least-once commits after processing (may duplicate on crash—make consumers idempotent!). True end-to-end exactly-once across external side effects (sending emails, charging cards) is impossible without idempotent sinks; Kafka EOS covers Kafka-to-Kafka pipelines.",
          "Never write to PostgreSQL and then `kafka.send()` in two separate calls—if the process crashes between them, state diverges. Instead, use the Transactional Outbox pattern: insert the domain row AND an outbox event row in the same ACID database transaction, then relay outbox rows to Kafka via CDC (Debezium).",
        ],
      },
      {
        id: "cqrs-and-sagas",
        heading: "Event sourcing, CQRS & Saga pattern",
        paragraphs: [
          "CQRS separates write models (normalized OLTP) from read models (denormalized Elasticsearch/Redis projections updated asynchronously via events). Event Sourcing stores every state transition as an immutable event log rather than overwriting current state.",
          "Across microservices where 2PC locks do not scale, Sagas coordinate multi-step workflows via choreography (domain events) or orchestration (central state machine), executing compensating transactions (e.g., refund payment, release inventory) when a downstream step fails.",
        ],
      },
    ],
    comparisonTable: {
      headers: ["Dimension", "Apache Kafka", "RabbitMQ"],
      rows: [
        ["Storage Model", "Append-only partitioned log (retained)", "In-memory/disk queue (deleted on ACK)"],
        ["Replayability", "Yes (seek offset back in time)", "No (consumed messages are gone)"],
        ["Throughput", "Millions of msg/sec (sequential I/O)", "Tens of thousands msg/sec"],
        ["Routing", "Topic + partition key", "Flexible exchanges (direct, topic, fanout)"],
      ],
    },
    advantages: [
      "Absorbs traffic spikes (load leveling) and decouples failing downstream services.",
      "Transactional Outbox guarantees zero lost events between DB and message broker.",
    ],
    disadvantages: [
      "Introduces eventual consistency and harder end-to-end debugging without trace IDs.",
      "Poison-pill messages stall partition consumers unless routed to Dead-Letter Queues (DLQs).",
    ],
    commonMistakes: [
      "Expecting global ordering across multiple Kafka partitions.",
      "Performing dual writes (DB commit + Kafka publish) without an Outbox.",
      "Adding more consumers than partitions in a Consumer Group (extra consumers sit idle).",
    ],
    interviewQuestions: [
      {
        question: "What happens if you have 6 partitions and 10 consumers in the same Kafka Consumer Group?",
        keyPoints:
          "Only 6 consumers receive partitions; 4 remain idle. To scale beyond 6, increase partition count (noting key-to-partition remapping) or decouple slow work into an internal worker pool.",
      },
    ],
    knowledgeCheck: {
      question: "How does the Transactional Outbox pattern eliminate dual-write inconsistency between PostgreSQL and Kafka?",
      options: [
        { id: "A", text: "It disables PostgreSQL transactions" },
        { id: "B", text: "It writes the business record and outbox event in the same ACID transaction, then relays via CDC" },
        { id: "C", text: "It sends the Kafka message twice to be safe" },
        { id: "D", text: "It replaces Kafka with HTTP polling" },
      ],
      correctId: "B",
      explanation: "Persisting the outbox row inside the same DB transaction guarantees atomicity; a relay/CDC process publishes it to Kafka with at-least-once delivery.",
    },
    keyConcepts: ["Kafka Partitions", "Consumer Groups", "At-Least-Once", "Dead-Letter Queue", "Transactional Outbox", "CQRS", "Saga Pattern"],
    relatedSlugs: [
      { category: "fundamentals", slug: "scalability-load-balancing-rate-limiting", title: "Scalability, Rate Limiting & SRE" },
      { category: "hld", slug: "notification-service", title: "HLD: Notification Service" },
    ],
  },

  // MODULE F — Scalability, Rate Limiting & Reliability
  {
    id: "fund-scalability-rate-limiting-sre",
    slug: "scalability-load-balancing-rate-limiting",
    category: "fundamentals",
    module: "Module F · Scalability & Reliability",
    title: "Scalability, Rate Limiting, Backpressure & Observability (SLI/SLO/SLA)",
    description:
      "Design stateless auto-scaling services, implement Token Bucket / Sliding Window rate limiters, apply graceful degradation, and measure reliability with SLIs, SLOs, and distributed tracing.",
    difficulty: "Intermediate",
    estimatedMinutes: 19,
    learningObjectives: [
      "Contrast vertical vs horizontal scaling and design stateless service tiers.",
      "Compare Token Bucket, Leaky Bucket, Fixed Window, and Sliding Window rate limiting.",
      "Define actionable SLIs, SLOs, error budgets, and the three pillars of observability.",
    ],
    prerequisites: ["Networking & proxies", "Caching basics"],
    realWorldAnalogy:
      "A Token Bucket rate limiter is like a nightclub with a jar that refills at 10 passes per second up to a max capacity of 50: short bursts are admitted immediately if passes are saved, while sustained traffic is capped at 10/sec.",
    sections: [
      {
        id: "scaling-and-stateless",
        heading: "Horizontal scaling & stateless design",
        paragraphs: [
          "Vertical scaling (bigger CPU/RAM) is simple but hits hardware ceilings and creates a single point of failure. Horizontal scaling runs N identical stateless instances behind a load balancer, externalizing session state to Redis or signed tokens so any instance can serve any request and auto-scale smoothly on CPU/queue depth.",
        ],
      },
      {
        id: "rate-limiting-algorithms",
        heading: "Rate limiting: Token Bucket, Leaky Bucket & Sliding Window",
        paragraphs: [
          "Token Bucket refills tokens at rate `r` up to burst capacity `b`, allowing controlled bursts while capping average throughput. Leaky Bucket processes requests at a constant outflow rate, smoothing bursts into steady traffic.",
          "Fixed Window counters suffer from 2× boundary spikes across minute edges; Sliding Window Counter approximates a rolling window in O(1) memory per key using weighted counts of the current and previous windows. In distributed deployments, run the check-and-decrement atomically inside a Redis Lua script to prevent race conditions.",
        ],
      },
      {
        id: "reliability-and-observability",
        heading: "Backpressure, graceful degradation & SLI / SLO / SLA",
        paragraphs: [
          "When downstream dependencies saturate, apply backpressure (bounded queues + HTTP 429/503 load shedding) and graceful degradation (serve cached recommendations or disable non-essential widgets instead of timing out checkout).",
          "Observability combines Metrics (Prometheus counters/histograms for p50/p95/p99), Structured Logs (JSON with `trace_id`), and Distributed Traces (OpenTelemetry spans across microservices). An SLI is the measured metric (e.g., 99.95% requests < 200ms), an SLO is the internal target (99.9%, yielding a 0.1% error budget), and an SLA is the contractual agreement with customers.",
        ],
      },
    ],
    comparisonTable: {
      headers: ["Rate Limiter", "Burst Handling", "Memory / Key", "Best Fit"],
      rows: [
        ["Token Bucket", "Allows bursts up to capacity", "O(1) (tokens + timestamp)", "Public APIs (Stripe, AWS API GW)"],
        ["Leaky Bucket", "Smooths to constant rate", "O(queue size)", "Downstream DB / payment protection"],
        ["Sliding Window Log", "Exact rolling window", "O(requests in window)", "Strict low-volume security limits"],
        ["Sliding Window Counter", "Approximate rolling window", "O(1) (2 counters)", "High-QPS distributed edge limiting"],
      ],
    },
    advantages: [
      "Protects origin fleets from DDoS, runaway client loops, and noisy neighbors.",
      "Error budgets align product velocity with reliability engineering.",
    ],
    disadvantages: [
      "Centralized Redis rate limiters add a network hop; local in-memory counters drift slightly across nodes.",
    ],
    commonMistakes: [
      "Measuring only average latency instead of p95/p99 tail latency.",
      "Executing GET then INCR as two separate Redis calls instead of an atomic Lua script.",
    ],
    interviewQuestions: [
      {
        question: "How would you rate limit 1M RPS globally without adding 80ms cross-region RTT to every request?",
        keyPoints:
          "Use regional Redis clusters with sticky geo-routing, or local in-memory token buckets synchronized asynchronously with a central quota coordinator every few hundred milliseconds.",
      },
    ],
    knowledgeCheck: {
      question: "Why must a distributed Redis rate limiter execute its read-and-decrement logic inside a Lua script?",
      options: [
        { id: "A", text: "Because Redis does not support integer keys" },
        { id: "B", text: "To execute check-and-update atomically without race conditions between concurrent app servers" },
        { id: "C", text: "To compress HTTP responses" },
        { id: "D", text: "To bypass TLS encryption" },
      ],
      correctId: "B",
      explanation: "Redis executes Lua scripts atomically on its single event loop, eliminating TOCTOU race conditions across concurrent callers.",
    },
    keyConcepts: ["Stateless Services", "Token Bucket", "Sliding Window", "Backpressure", "Load Shedding", "SLI / SLO / SLA", "OpenTelemetry"],
    relatedSlugs: [
      { category: "hld", slug: "rate-limiter", title: "HLD: Global Rate Limiter" },
      { category: "lld", slug: "rate-limiter", title: "LLD: Rate Limiter in Java 21" },
    ],
  },
];

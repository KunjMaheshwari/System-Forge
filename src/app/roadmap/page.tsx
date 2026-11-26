"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, ChevronRight } from "lucide-react";
import { SectionHeader } from "@/components/EditorialPrimitives";
import { usePlatform } from "@/context/PlatformContext";

interface RoadmapStageDef {
  number: string;
  title: string;
  category: "Distributed Systems" | "HLD" | "LLD" | "FAANG Specifics";
  units: { slug: string; title: string; description: string; href: string }[];
}

const STAGES: RoadmapStageDef[] = [
  {
    number: "01",
    title: "Networking, Protocols & Edge Primitives",
    category: "Distributed Systems",
    units: [
      { slug: "networking-http-tcp-dns-tls", title: "DNS, TCP/UDP, TLS 1.3 & HTTP/3", description: "End-to-end request lifecycle, REST vs gRPC vs WebSockets, L4/L7 proxies.", href: "/fundamentals/networking-http-tcp-dns-tls" },
      { slug: "scalability-load-balancing-rate-limiting", title: "Scalability, Rate Limiting & Observability", description: "Stateless tiers, Token Bucket / Sliding Window, backpressure, SLI/SLO/SLA.", href: "/fundamentals/scalability-load-balancing-rate-limiting" },
    ],
  },
  {
    number: "02",
    title: "Databases, Storage Internals & Sharding",
    category: "Distributed Systems",
    units: [
      { slug: "databases-indexing-acid-sharding", title: "B+Trees vs LSM-Trees, ACID & Sharding", description: "Indexes, WAL, MVCC isolation levels, read replicas, and shard keys.", href: "/fundamentals/databases-indexing-acid-sharding" },
      { slug: "caching-redis-strategies", title: "Caching Strategies, Redis & Failure Modes", description: "Cache-aside, write-through, LRU/LFU, stampede, penetration, avalanche.", href: "/fundamentals/caching-redis-strategies" },
    ],
  },
  {
    number: "03",
    title: "Distributed Systems, Partitioning & Consensus",
    category: "Distributed Systems",
    units: [
      { slug: "consistent-hashing", title: "Consistent Hashing & Virtual Nodes (Live Lab)", description: "32-bit Murmur3 ring, rack-aware replica selection, and Java 21 router.", href: "/fundamentals/consistent-hashing" },
      { slug: "cap-pacelc-consensus", title: "CAP, PACELC, Raft Consensus & Fencing Tokens", description: "Quorums (R+W>N), leader election, split-brain prevention, idempotency.", href: "/fundamentals/cap-pacelc-consensus" },
    ],
  },
  {
    number: "04",
    title: "Messaging & Event-Driven Architecture",
    category: "Distributed Systems",
    units: [
      { slug: "messaging-kafka-event-driven", title: "Kafka, RabbitMQ, Transactional Outbox & Sagas", description: "Partitioned logs, consumer groups, DLQs, CQRS, and Saga compensations.", href: "/fundamentals/messaging-kafka-event-driven" },
      { slug: "notification-service", title: "HLD: Multi-Channel Notification Service", description: "Priority topics, bulkhead isolation, provider failover, and frequency caps.", href: "/hld/notification-service" },
    ],
  },
  {
    number: "05",
    title: "High-Level Design Core Blueprints",
    category: "HLD",
    units: [
      { slug: "url-shortener", title: "HLD: Distributed URL Shortener", description: "Base62 encoding, KGS leased ranges, Redis caching, 301 vs 302.", href: "/hld/url-shortener" },
      { slug: "rate-limiter", title: "HLD: Global Distributed Rate Limiter", description: "Atomic Redis Lua Token Bucket at 1M RPS with fail-open/closed policies.", href: "/hld/rate-limiter" },
      { slug: "whatsapp", title: "HLD: WhatsApp Global Messaging", description: "Stateful WebSocket gateways, ScyllaDB, presence heartbeats, offline sync.", href: "/hld/whatsapp" },
      { slug: "payment-system", title: "HLD: Payment System & Double-Entry Ledger", description: "Strict idempotency keys, append-only balanced ledger, PSP reconciliation.", href: "/hld/payment-system" },
    ],
  },
  {
    number: "06",
    title: "Low-Level Design & Concurrency in Java 21",
    category: "LLD",
    units: [
      { slug: "elevator-system", title: "LLD: Elevator System (LOOK Scheduler)", description: "Direction-aware starvation-free LOOK algorithm with fair ReentrantLock.", href: "/lld/elevator-system" },
      { slug: "parking-lot", title: "LLD: Multi-Level Parking Lot", description: "Concurrent spot allocation and pluggable Strategy pricing.", href: "/lld/parking-lot" },
      { slug: "rate-limiter", title: "LLD: Thread-Safe Token Bucket Rate Limiter", description: "Per-key fine-grained locking and monotonic System.nanoTime().", href: "/lld/rate-limiter" },
      { slug: "splitwise", title: "LLD: Splitwise & Min-Cash-Flow Settlement", description: "BigDecimal exact splits and greedy dual-heap debt simplification.", href: "/lld/splitwise" },
    ],
  },
  {
    number: "07",
    title: "The 22 Gang of Four Design Patterns (Java 21)",
    category: "LLD",
    units: [
      { slug: "strategy", title: "Behavioral: Strategy, State & Observer", description: "Functional interfaces, Java 21 sealed state machines, and event buses.", href: "/patterns/strategy" },
      { slug: "decorator", title: "Structural: Decorator, Adapter & Proxy", description: "Composable retry/metrics wrappers and clean third-party adapters.", href: "/patterns/decorator" },
      { slug: "builder", title: "Creational: Builder, Factory & Singleton", description: "Immutable records with fluent builders and enum singletons.", href: "/patterns/builder" },
    ],
  },
  {
    number: "08",
    title: "FAANG Interview Preparation & Company Loops",
    category: "FAANG Specifics",
    units: [
      { slug: "youtube", title: "HLD: YouTube Adaptive Video Streaming", description: "GOP parallel transcoding, HLS/DASH manifests, and multi-tier CDN.", href: "/hld/youtube" },
      { slug: "uber", title: "HLD: Uber Geospatial Dispatch & ETA", description: "In-memory H3 hexagonal indexing and atomic driver offer locks.", href: "/hld/uber" },
      { slug: "file-storage-service", title: "HLD: S3-Style Distributed Object Storage", description: "Reed-Solomon erasure coding, bit-rot scrubbing, strong metadata.", href: "/hld/file-storage-service" },
    ],
  },
];

const FILTERS: { label: string; value: "ALL" | RoadmapStageDef["category"] }[] = [
  { label: "All Stages (8)", value: "ALL" },
  { label: "Distributed Systems", value: "Distributed Systems" },
  { label: "High-Level Design (HLD)", value: "HLD" },
  { label: "Low-Level Design (LLD)", value: "LLD" },
  { label: "FAANG Specifics", value: "FAANG Specifics" },
];

export default function RoadmapPage() {
  const { completedSlugs, toggleComplete } = usePlatform();
  const [filter, setFilter] = useState<"ALL" | RoadmapStageDef["category"]>("ALL");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    "01": true,
    "02": true,
    "03": true,
    "04": false,
    "05": false,
    "06": false,
    "07": false,
    "08": false,
  });

  const visibleStages =
    filter === "ALL" ? STAGES : STAGES.filter((s) => s.category === filter);

  const toggleAll = (open: boolean) => {
    const next: Record<string, boolean> = {};
    for (const s of STAGES) next[s.number] = open;
    setExpanded(next);
  };

  const allExpanded = STAGES.every((s) => expanded[s.number]);

  return (
    <main className="mx-auto w-full max-w-5xl space-y-10 px-5 py-10 sm:px-10">
      <SectionHeader
        eyebrow="Curriculum · Master Roadmap"
        title="System Design & Architecture Learning Roadmap"
        description="An 8-stage progression where every unit links directly to its full lesson. Check off units as you complete them."
      />

      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={`min-h-[36px] rounded-[4px] border px-3 py-1.5 text-[14px] transition-colors ${
                filter === f.value
                  ? "border-[#F97316] bg-[#F97316]/10 font-medium text-[#F97316]"
                  : "border-[#292929] bg-[#141414] text-[#A3A3A3] hover:border-[#737373] hover:text-[#F5F3EE]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => toggleAll(!allExpanded)}
          className="min-h-[36px] rounded-[4px] border border-[#292929] bg-[#141414] px-3 py-1.5 text-[14px] text-[#A3A3A3] hover:border-[#737373] hover:text-[#F5F3EE]"
        >
          {allExpanded ? "Collapse All" : "Expand All"}
        </button>
      </section>

      <section className="divide-y divide-[#292929] border-y border-[#292929]">
        {visibleStages.map((stage) => {
          const isOpen = !!expanded[stage.number];
          const doneInStage = stage.units.filter((u) => completedSlugs.includes(u.slug)).length;
          return (
            <div key={stage.number} id={`stage-${stage.number}`} className="py-2">
              <button
                type="button"
                onClick={() =>
                  setExpanded((prev) => ({ ...prev, [stage.number]: !prev[stage.number] }))
                }
                className="flex w-full items-start justify-between gap-4 py-4 text-left"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3 text-[13px]">
                    <span className="font-mono font-medium text-[#F97316]">
                      Stage {stage.number}
                    </span>
                    <span className="text-[#737373]">
                      {doneInStage} / {stage.units.length} completed · {stage.category}
                    </span>
                  </div>
                  <h2 className="text-[20px] font-medium leading-[28px] tracking-[-0.015em] text-[#F5F3EE]">
                    {stage.title}
                  </h2>
                </div>
                <span className="mt-1 shrink-0 text-[#737373]">
                  {isOpen ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
                </span>
              </button>

              {isOpen && (
                <div className="mb-4 ml-2 space-y-1 border-l border-[#292929] pl-6">
                  {stage.units.map((unit) => {
                    const isDone = completedSlugs.includes(unit.slug);
                    return (
                      <div
                        key={unit.slug}
                        className="flex items-start justify-between gap-4 rounded-[4px] px-3 py-3 transition-colors hover:bg-[#141414]"
                      >
                        <Link href={unit.href} className="min-w-0 flex-1 space-y-1">
                          <h3 className="text-[16px] font-medium text-[#F5F3EE] hover:text-[#F97316]">
                            {unit.title}
                          </h3>
                          <p className="text-[14px] leading-[22px] text-[#A3A3A3]">
                            {unit.description}
                          </p>
                          <span className="inline-flex items-center gap-1 pt-0.5 text-[13px] font-medium text-[#F97316]">
                            <span>Open lesson</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleComplete(unit.slug)}
                          className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border transition-colors ${
                            isDone
                              ? "border-[#F97316] bg-[#F97316] text-[#0A0A0A]"
                              : "border-[#292929] bg-[#0A0A0A] hover:border-[#737373]"
                          }`}
                          aria-label={isDone ? `Mark ${unit.title} incomplete` : `Mark ${unit.title} complete`}
                        >
                          {isDone && <Check className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </section>
    </main>
  );
}

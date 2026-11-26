"use client";

import React, { useMemo, useState } from "react";
import {
  Download,
  Layers,
  Play,
  Plus,
  PowerOff,
  RotateCcw,
  Save,
  Square,
  Trash2,
} from "lucide-react";
import { api } from "@/lib/api";
import { usePlatform } from "@/context/PlatformContext";

interface ArchNode {
  id: string;
  type: string;
  title: string;
  subtitle: string;
  replicas: number;
  capacityKpsPerReplica: number; // k QPS capacity per replica
  baseLatencyMs: number;
  failed: boolean;
}

interface ArchEdge {
  from: string;
  to: string;
  label: string;
}

interface ArchTemplate {
  id: string;
  name: string;
  defaultQps: number;
  nodes: ArchNode[];
  edges: ArchEdge[];
  umlDiagram: string;
}

const TEMPLATES: ArchTemplate[] = [
  {
    id: "url-shortener",
    name: "URL Shortener",
    defaultQps: 100,
    nodes: [
      { id: "n1", type: "CDN", title: "Edge CDN", subtitle: "Anycast PoP", replicas: 4, capacityKpsPerReplica: 60, baseLatencyMs: 0.8, failed: false },
      { id: "n2", type: "API Gateway", title: "Envoy Gateway", subtitle: "L7 Rate Limit + TLS", replicas: 4, capacityKpsPerReplica: 45, baseLatencyMs: 1.5, failed: false },
      { id: "n3", type: "App Server", title: "URL Core Service", subtitle: "Base62 + KGS", replicas: 6, capacityKpsPerReplica: 30, baseLatencyMs: 3.2, failed: false },
      { id: "n4", type: "Redis Cache", title: "Redis Cluster", subtitle: "LRU Hot Redirects", replicas: 6, capacityKpsPerReplica: 40, baseLatencyMs: 0.9, failed: false },
      { id: "n5", type: "Database", title: "PostgreSQL Sharded", subtitle: "WAL Primary + Replicas", replicas: 4, capacityKpsPerReplica: 15, baseLatencyMs: 7.5, failed: false },
      { id: "n6", type: "Kafka", title: "Kafka Clickstream", subtitle: "Async Analytics", replicas: 3, capacityKpsPerReplica: 80, baseLatencyMs: 2.0, failed: false },
    ],
    edges: [
      { from: "n1", to: "n2", label: "HTTP/3" },
      { from: "n2", to: "n3", label: "gRPC" },
      { from: "n3", to: "n4", label: "Cache-Aside" },
      { from: "n3", to: "n5", label: "Write / Miss" },
      { from: "n3", to: "n6", label: "Click Event" },
    ],
    umlDiagram: `+---------------------+      +------------------------+      +--------------------+
|   UrlController     |─────►|    UrlCoreService      |─────►|   KgsRangeClient   |
+---------------------+      +------------------------+      +--------------------+
| + shorten(url)      |      | + createShortUrl(url)  |      | + nextId(): long   |
| + redirect(code)    |      | + resolve(code)        |      +--------------------+
+---------------------+      +-----------+------------+
                                         │
                        ┌────────────────┴────────────────┐
                        ▼                                 ▼
              +-------------------+            +--------------------+
              |  RedisCacheRepo   |            |  UrlPostgresRepo   |
              +-------------------+            +--------------------+`,
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    defaultQps: 140,
    nodes: [
      { id: "w1", type: "Mobile App", title: "Mobile Clients", subtitle: "E2EE WebSocket", replicas: 4, capacityKpsPerReplica: 80, baseLatencyMs: 1.0, failed: false },
      { id: "w2", type: "Load Balancer", title: "L4 Maglev LB", subtitle: "Sticky TCP", replicas: 4, capacityKpsPerReplica: 70, baseLatencyMs: 0.6, failed: false },
      { id: "w3", type: "App Server", title: "Chat Gateways", subtitle: "Stateful WS Nodes", replicas: 8, capacityKpsPerReplica: 30, baseLatencyMs: 4.0, failed: false },
      { id: "w4", type: "Redis Cache", title: "Session Registry", subtitle: "userId -> gateway", replicas: 4, capacityKpsPerReplica: 60, baseLatencyMs: 1.0, failed: false },
      { id: "w5", type: "Database", title: "ScyllaDB Cluster", subtitle: "(chat_id, msg_id)", replicas: 6, capacityKpsPerReplica: 45, baseLatencyMs: 5.5, failed: false },
      { id: "w6", type: "Object Storage", title: "Encrypted Media S3", subtitle: "Pre-signed Blobs", replicas: 3, capacityKpsPerReplica: 70, baseLatencyMs: 12.0, failed: false },
    ],
    edges: [
      { from: "w1", to: "w2", label: "WSS" },
      { from: "w2", to: "w3", label: "TCP" },
      { from: "w3", to: "w4", label: "Lookup" },
      { from: "w3", to: "w5", label: "Persist" },
      { from: "w1", to: "w6", label: "Media PUT" },
    ],
    umlDiagram: `+--------------------+      +----------------------+      +----------------------+
| WebSocketGateway   |─────►|  MessageRouter       |─────►|  SessionRegistry     |
+--------------------+      +----------------------+      +----------------------+
| + onFrame(msg)     |      | + route1to1(msg)     |      | + lookupNode(userId) |
| + push(userId, m)  |      | + routeGroup(msg)    |      +----------------------+
+--------------------+      +----------+-----------+
                                       ▼
                            +----------------------+
                            | ScyllaMessageStore   |
                            +----------------------+`,
  },
  {
    id: "instagram",
    name: "Instagram",
    defaultQps: 120,
    nodes: [
      { id: "i1", type: "CDN", title: "Media CDN", subtitle: "WebP / HLS Edge", replicas: 6, capacityKpsPerReplica: 60, baseLatencyMs: 1.2, failed: false },
      { id: "i2", type: "API Gateway", title: "Feed Gateway", subtitle: "Auth + GraphQL", replicas: 4, capacityKpsPerReplica: 45, baseLatencyMs: 2.0, failed: false },
      { id: "i3", type: "App Server", title: "Hybrid Feed Service", subtitle: "Push / Pull Merge", replicas: 6, capacityKpsPerReplica: 35, baseLatencyMs: 5.0, failed: false },
      { id: "i4", type: "Redis Cache", title: "Feed Inboxes", subtitle: "Top-500 Post IDs", replicas: 6, capacityKpsPerReplica: 45, baseLatencyMs: 1.1, failed: false },
      { id: "i5", type: "Kafka", title: "Post Fan-out Bus", subtitle: "Async Workers", replicas: 4, capacityKpsPerReplica: 70, baseLatencyMs: 2.5, failed: false },
      { id: "i6", type: "Object Storage", title: "Media S3 Store", subtitle: "Transcoded Assets", replicas: 4, capacityKpsPerReplica: 60, baseLatencyMs: 9.0, failed: false },
    ],
    edges: [
      { from: "i2", to: "i3", label: "GET /feed" },
      { from: "i3", to: "i4", label: "MGET IDs" },
      { from: "i3", to: "i5", label: "New Post" },
      { from: "i1", to: "i6", label: "Origin Miss" },
    ],
    umlDiagram: `+-------------------+      +-----------------------+      +---------------------+
|   FeedService     |─────►|   FanoutStrategy      |─────►|  RedisInboxRepo     |
+-------------------+      +-----------------------+      +---------------------+
| + getHomeFeed()   |      | + pushNormalUser()    |      | + pushPostId()      |
+-------------------+      | + mergeCelebrity()    |      +---------------------+
                           +-----------------------+`,
  },
  {
    id: "ecommerce",
    name: "E-Commerce",
    defaultQps: 80,
    nodes: [
      { id: "e1", type: "Web App", title: "Storefront Web", subtitle: "SSR + Edge", replicas: 4, capacityKpsPerReplica: 50, baseLatencyMs: 1.5, failed: false },
      { id: "e2", type: "Search Engine", title: "Elasticsearch", subtitle: "Faceted Catalog", replicas: 4, capacityKpsPerReplica: 40, baseLatencyMs: 8.0, failed: false },
      { id: "e3", type: "App Server", title: "Order Orchestrator", subtitle: "Saga + Idempotency", replicas: 4, capacityKpsPerReplica: 30, baseLatencyMs: 6.0, failed: false },
      { id: "e4", type: "Redis Cache", title: "Flash-Sale Stock", subtitle: "Atomic Lua DECR", replicas: 4, capacityKpsPerReplica: 50, baseLatencyMs: 1.0, failed: false },
      { id: "e5", type: "Database", title: "Orders PostgreSQL", subtitle: "ACID Ledger", replicas: 4, capacityKpsPerReplica: 15, baseLatencyMs: 8.5, failed: false },
      { id: "e6", type: "Message Queue", title: "Fulfillment Queue", subtitle: "Outbox Relay", replicas: 3, capacityKpsPerReplica: 50, baseLatencyMs: 2.0, failed: false },
    ],
    edges: [
      { from: "e1", to: "e2", label: "Search" },
      { from: "e1", to: "e3", label: "Checkout" },
      { from: "e3", to: "e4", label: "Reserve" },
      { from: "e3", to: "e5", label: "Commit" },
      { from: "e3", to: "e6", label: "Dispatch" },
    ],
    umlDiagram: `+--------------------+      +-----------------------+      +--------------------+
|  OrderOrchestrator |─────►| InventoryReservation  |─────►|   PaymentGateway   |
+--------------------+      +-----------------------+      +--------------------+
| + checkout(key)    |      | + reserveAtomic(sku)  |      | + capture(key)     |
+--------------------+      | + release(holdId)     |      +--------------------+
                            +-----------------------+`,
  },
  {
    id: "video-streaming",
    name: "Video Streaming",
    defaultQps: 180,
    nodes: [
      { id: "v1", type: "CDN", title: "ISP Edge PoPs", subtitle: "HLS / DASH Cache", replicas: 8, capacityKpsPerReplica: 60, baseLatencyMs: 1.0, failed: false },
      { id: "v2", type: "API Gateway", title: "Control Plane GW", subtitle: "Catalog + DRM", replicas: 4, capacityKpsPerReplica: 50, baseLatencyMs: 2.5, failed: false },
      { id: "v3", type: "App Server", title: "Transcode Workers", subtitle: "GOP FFmpeg DAG", replicas: 6, capacityKpsPerReplica: 25, baseLatencyMs: 14.0, failed: false },
      { id: "v4", type: "Object Storage", title: "Encoded Segments", subtitle: "AV1 / H.264 Blobs", replicas: 4, capacityKpsPerReplica: 70, baseLatencyMs: 8.0, failed: false },
      { id: "v5", type: "Database", title: "Catalog & Bookmarks", subtitle: "Multi-Region DB", replicas: 4, capacityKpsPerReplica: 30, baseLatencyMs: 6.0, failed: false },
      { id: "v6", type: "Kafka", title: "Playback Telemetry", subtitle: "QoE & View Counts", replicas: 4, capacityKpsPerReplica: 90, baseLatencyMs: 2.0, failed: false },
    ],
    edges: [
      { from: "v1", to: "v4", label: "Segment Miss" },
      { from: "v2", to: "v5", label: "Metadata" },
      { from: "v3", to: "v4", label: "Publish HLS" },
      { from: "v2", to: "v6", label: "Heartbeat" },
    ],
    umlDiagram: `+-------------------+      +-----------------------+      +--------------------+
|  PlaybackSteering |─────►|    DrmLicenseService  |      |  TranscodeDagJob   |
+-------------------+      +-----------------------+      +--------------------+
| + selectEdgePop() |      | + issueToken(titleId) |      | + splitGopChunks() |
+-------------------+      +-----------------------+      +--------------------+`,
  },
];

const COMPONENT_CATALOG = [
  "Client",
  "Mobile App",
  "Web App",
  "API Gateway",
  "Load Balancer",
  "App Server",
  "Database",
  "Redis Cache",
  "Message Queue",
  "Kafka",
  "Object Storage",
  "CDN",
  "Search Engine",
];

// Deterministic M/M/1-inspired queuing model (explicitly labeled as simulated)
function simulateNode(node: ArchNode, qpsLoad: number, cacheFailed: boolean) {
  if (node.failed) {
    return { status: "FAILED", utilization: 100, latencyMs: null as number | null };
  }
  const effectiveLoad =
    node.type === "Database" && cacheFailed ? qpsLoad * 2.5 : qpsLoad;
  const totalCapacity = Math.max(1, node.replicas * node.capacityKpsPerReplica);
  const rho = effectiveLoad / totalCapacity;
  const utilization = Math.min(100, Math.round(rho * 100));
  if (rho >= 0.98) {
    return { status: "SATURATED", utilization: 100, latencyMs: Number((node.baseLatencyMs * 25).toFixed(1)) };
  }
  const queuingMultiplier = 1 / (1 - rho);
  const latencyMs = Number((node.baseLatencyMs * queuingMultiplier).toFixed(1));
  return {
    status: rho > 0.8 ? "DEGRADED" : "HEALTHY",
    utilization,
    latencyMs,
  };
}

export default function PlaygroundPage() {
  const { user } = usePlatform();
  const [templateId, setTemplateId] = useState<string>("url-shortener");
  const activeTemplate = TEMPLATES.find((t) => t.id === templateId) ?? TEMPLATES[0];

  const [mode, setMode] = useState<"HLD" | "LLD" | "SIM">("HLD");
  const [nodes, setNodes] = useState<ArchNode[]>(activeTemplate.nodes);
  const [edges, setEdges] = useState<ArchEdge[]>(activeTemplate.edges);
  const [selectedId, setSelectedId] = useState<string>(activeTemplate.nodes[3]?.id ?? activeTemplate.nodes[0].id);
  const [qpsLoad, setQpsLoad] = useState<number>(activeTemplate.defaultQps);
  const [simRunning, setSimRunning] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const selectedNode = nodes.find((n) => n.id === selectedId) ?? nodes[0];
  const cacheFailed = nodes.some((n) => n.type === "Redis Cache" && n.failed);

  const simMap = useMemo(() => {
    const m: Record<string, ReturnType<typeof simulateNode>> = {};
    for (const n of nodes) m[n.id] = simulateNode(n, qpsLoad, cacheFailed);
    return m;
  }, [nodes, qpsLoad, cacheFailed]);

  const switchTemplate = (id: string) => {
    const tpl = TEMPLATES.find((t) => t.id === id);
    if (!tpl) return;
    setTemplateId(id);
    setNodes(tpl.nodes);
    setEdges(tpl.edges);
    setSelectedId(tpl.nodes[0].id);
    setQpsLoad(tpl.defaultQps);
    setSaveMessage(null);
  };

  const addComponent = (type: string) => {
    const id = `node-${Date.now().toString(36)}`;
    const newNode: ArchNode = {
      id,
      type,
      title: `${type} ${nodes.length + 1}`,
      subtitle: "Added component",
      replicas: 2,
      capacityKpsPerReplica: 35,
      baseLatencyMs: 3.0,
      failed: false,
    };
    setNodes((prev) => [...prev, newNode]);
    if (selectedNode) {
      setEdges((prev) => [...prev, { from: selectedNode.id, to: id, label: "RPC" }]);
    }
    setSelectedId(id);
  };

  const removeSelected = () => {
    if (nodes.length <= 1 || !selectedNode) return;
    const remaining = nodes.filter((n) => n.id !== selectedNode.id);
    setNodes(remaining);
    setEdges((prev) => prev.filter((e) => e.from !== selectedNode.id && e.to !== selectedNode.id));
    setSelectedId(remaining[0].id);
  };

  const updateSelected = (patch: Partial<ArchNode>) => {
    if (!selectedNode) return;
    setNodes((prev) => prev.map((n) => (n.id === selectedNode.id ? { ...n, ...patch } : n)));
  };

  const saveDiagram = async () => {
    const diagramJson = JSON.stringify({ templateId, qpsLoad, nodes, edges });
    if (user) {
      try {
        await api.architectures.create(
          `${activeTemplate.name} (${new Date().toLocaleTimeString()})`,
          `Saved from Architecture Playground (${nodes.length} nodes)`,
          diagramJson
        );
        setSaveMessage("Saved to your account.");
      } catch (err) {
        setSaveMessage(err instanceof Error ? err.message : "Failed to save to backend.");
      }
    } else {
      window.localStorage.setItem("systemforge_saved_diagram_v1", diagramJson);
      setSaveMessage("Saved locally in browser (sign in to persist to PostgreSQL).");
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ template: activeTemplate.name, qpsLoad, nodes, edges }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${templateId}-architecture.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedSim = selectedNode ? simMap[selectedNode.id] : null;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-[#0A0A0A]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#292929] bg-[#141414] px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="sr-only">Interactive Architecture Playground</h1>
          <select
            aria-label="Select architecture template"
            value={templateId}
            onChange={(e) => switchTemplate(e.target.value)}
            className="h-9 rounded-[4px] border border-[#292929] bg-[#0A0A0A] px-3 text-[14px] font-medium text-[#F5F3EE] focus:border-[#F97316] focus:outline-none"
          >
            {TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                Template: {t.name}
              </option>
            ))}
          </select>

          <div className="flex items-center rounded-[4px] border border-[#292929] bg-[#0A0A0A] p-0.5 text-[13px]">
            {(
              [
                ["HLD", "HLD Canvas"],
                ["LLD", "LLD / UML"],
                ["SIM", "Simulation"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setMode(k);
                  if (k === "SIM") setSimRunning(true);
                }}
                className={`rounded-[4px] px-2.5 py-1 transition-colors ${
                  mode === k
                    ? "bg-[#1C1C1C] font-medium text-[#F97316]"
                    : "text-[#A3A3A3] hover:text-[#F5F3EE]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={saveDiagram}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] border border-[#292929] bg-[#0A0A0A] px-3 py-1.5 text-[13px] text-[#F5F3EE] hover:border-[#737373]"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save</span>
          </button>
          <button
            type="button"
            onClick={exportJson}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] border border-[#292929] bg-[#0A0A0A] px-3 py-1.5 text-[13px] text-[#A3A3A3] hover:border-[#737373] hover:text-[#F5F3EE]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => switchTemplate(templateId)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] border border-[#292929] bg-[#0A0A0A] px-3 py-1.5 text-[13px] text-[#A3A3A3] hover:border-[#737373] hover:text-[#F5F3EE]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSimRunning((v) => !v);
              if (!simRunning) setMode("SIM");
            }}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
              simRunning
                ? "border border-[#F97316] bg-[#141414] text-[#F97316]"
                : "bg-[#F97316] text-[#0A0A0A] hover:bg-[#FB923C]"
            }`}
          >
            {simRunning ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{simRunning ? "Stop Simulation" : `Simulate ${qpsLoad}k QPS`}</span>
          </button>
        </div>
      </div>

      {saveMessage && (
        <div className="border-b border-[#292929] bg-[#141414] px-6 py-2 text-[13px] text-[#F97316]">
          {saveMessage}
        </div>
      )}

      {/* 3-Pane Responsive Workbench (Zero Clipping at 1440px, Stacks Cleanly on Tablet/Mobile) */}
      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Left Interactive Component Palette */}
        <aside className="w-full shrink-0 border-b border-[#292929] bg-[#0A0A0A] p-4 lg:w-56 lg:border-b-0 lg:border-r">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#F5F3EE]">Add Component</span>
            <Layers className="h-4 w-4 text-[#737373]" />
          </div>
          <div className="flex flex-wrap gap-1.5 lg:flex-col">
            {COMPONENT_CATALOG.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => addComponent(type)}
                className="flex items-center justify-between rounded-[4px] border border-[#292929] bg-[#141414] px-2.5 py-1.5 text-left text-[13px] text-[#F5F3EE] transition-colors hover:border-[#F97316]"
              >
                <span>{type}</span>
                <Plus className="ml-2 h-3.5 w-3.5 text-[#737373]" />
              </button>
            ))}
          </div>
        </aside>

        {/* Center Canvas (Fits cleanly without clipping!) */}
        <section className="editorial-dot-grid flex-1 overflow-auto bg-[#0A0A0A] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#A3A3A3]">
            <span>
              {mode === "LLD"
                ? `LLD / UML Class Architecture — ${activeTemplate.name}`
                : mode === "SIM" || simRunning
                ? `Simulated (deterministic M/M/1 queuing model) · ${qpsLoad}k QPS`
                : `Architecture Topology (${nodes.length} nodes, ${edges.length} links)`}
            </span>
            {cacheFailed && (
              <span className="font-mono text-[12px] text-[#F97316]">
                Cache Down: DB load amplified 2.5x
              </span>
            )}
          </div>

          {mode === "LLD" ? (
            <div className="rounded-[6px] border border-[#292929] bg-[#141414] p-6">
              <pre className="overflow-x-auto font-mono text-[13px] leading-[22px] text-[#F5F3EE]">
                {activeTemplate.umlDiagram}
              </pre>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {nodes.map((node) => {
                  const active = node.id === selectedNode?.id;
                  const sim = simMap[node.id];
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedId(node.id)}
                      className={`rounded-[6px] border bg-[#141414] p-4 text-left transition-colors ${
                        node.failed
                          ? "border-[#F97316]/50 opacity-60"
                          : active
                          ? "border-[#F97316] bg-[#1C1C1C]"
                          : "border-[#292929] hover:border-[#737373]"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[12px]">
                        <span className={active ? "font-medium text-[#F97316]" : "text-[#737373]"}>
                          {node.type}
                        </span>
                        <span
                          className={`font-mono ${
                            sim.status === "FAILED" || sim.status === "SATURATED" || sim.status === "DEGRADED"
                              ? "text-[#F97316]"
                              : "text-[#A3A3A3]"
                          }`}
                        >
                          {sim.status}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[15px] font-medium text-[#F5F3EE]">
                        {node.title}
                      </p>
                      <p className="text-[13px] text-[#A3A3A3]">
                        {node.subtitle} · {node.replicas}x
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-[#292929] pt-2 font-mono text-[12px] tabular-nums">
                        <span className="text-[#737373]">Sim util: {sim.utilization}%</span>
                        <span className="text-[#F5F3EE]">
                          {sim.latencyMs !== null ? `${sim.latencyMs}ms` : "OFFLINE"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Connections Summary */}
              <div className="rounded-[6px] border border-[#292929] bg-[#141414] p-4">
                <p className="mb-2 text-[13px] font-medium text-[#F5F3EE]">Data Flow Connections</p>
                <div className="flex flex-wrap gap-2 font-mono text-[12px] text-[#A3A3A3]">
                  {edges.map((e, idx) => {
                    const fromName = nodes.find((n) => n.id === e.from)?.title ?? e.from;
                    const toName = nodes.find((n) => n.id === e.to)?.title ?? e.to;
                    return (
                      <span key={idx} className="rounded-[4px] border border-[#292929] bg-[#0A0A0A] px-2.5 py-1">
                        {fromName} —[{e.label}]→ {toName}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right Node Inspector */}
        {selectedNode && selectedSim && (
          <aside className="w-full shrink-0 border-t border-[#292929] bg-[#141414] p-5 lg:w-72 lg:border-l lg:border-t-0">
            <div className="space-y-5">
              <div className="border-b border-[#292929] pb-4">
                <p className="text-[12px] font-medium text-[#F97316]">Active Inspector</p>
                <h2 className="mt-1 text-[19px] font-medium text-[#F5F3EE]">
                  {selectedNode.title}
                </h2>
                <p className="text-[13px] text-[#A3A3A3]">{selectedNode.type}</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label htmlFor="node-title" className="block text-[13px] text-[#A3A3A3]">
                    Component Name
                  </label>
                  <input
                    id="node-title"
                    type="text"
                    value={selectedNode.title}
                    onChange={(e) => updateSelected({ title: e.target.value })}
                    className="h-9 w-full rounded-[4px] border border-[#292929] bg-[#0A0A0A] px-2.5 text-[14px] text-[#F5F3EE] focus:border-[#F97316] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-[#A3A3A3]">Replicas / Shards</span>
                    <span className="font-mono text-[#F5F3EE] tabular-nums">{selectedNode.replicas}x</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={16}
                    value={selectedNode.replicas}
                    onChange={(e) => updateSelected({ replicas: Number(e.target.value) })}
                    className="mt-1.5 w-full accent-[#F97316]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-[#A3A3A3]">Simulated Ingress QPS</span>
                    <span className="font-mono text-[#F5F3EE] tabular-nums">{qpsLoad}k RPS</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={300}
                    step={10}
                    value={qpsLoad}
                    onChange={(e) => setQpsLoad(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#F97316]"
                  />
                </div>
              </div>

              <dl className="divide-y divide-[#292929] border-y border-[#292929] text-[13px]">
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#A3A3A3]">Simulated Status</dt>
                  <dd className="font-mono text-[#F97316]">{selectedSim.status}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#A3A3A3]">Simulated Utilization</dt>
                  <dd className="font-mono text-[#F5F3EE] tabular-nums">{selectedSim.utilization}%</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#A3A3A3]">Simulated Latency</dt>
                  <dd className="font-mono text-[#F5F3EE] tabular-nums">
                    {selectedSim.latencyMs !== null ? `${selectedSim.latencyMs} ms` : "Offline"}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => updateSelected({ failed: !selectedNode.failed })}
                  className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-[4px] border border-[#292929] bg-[#0A0A0A] px-3 py-1.5 text-[13px] text-[#F5F3EE] hover:border-[#F97316]"
                >
                  <PowerOff className="h-3.5 w-3.5 text-[#F97316]" />
                  <span>{selectedNode.failed ? "Restore Node" : "Inject Node Failure"}</span>
                </button>
                <button
                  type="button"
                  disabled={nodes.length <= 1}
                  onClick={removeSelected}
                  className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-[4px] border border-[#292929] bg-[#0A0A0A] px-3 py-1.5 text-[13px] text-[#A3A3A3] hover:border-[#737373] hover:text-[#F5F3EE] disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove Node</span>
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

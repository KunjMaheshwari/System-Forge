"use client";

import React, { useMemo, useState } from "react";
import { Layers, PlusCircle, PowerOff, RotateCcw } from "lucide-react";

interface PhysicalNode {
  id: string;
  label: string;
  rack: string;
  active: boolean;
}

const BASE_NODES: PhysicalNode[] = [
  { id: "Node-A", label: "Node A", rack: "rack-us-1a", active: true },
  { id: "Node-B", label: "Node B", rack: "rack-eu-1b", active: true },
  { id: "Node-C", label: "Node C", rack: "rack-ap-1c", active: true },
  { id: "Node-D", label: "Node D", rack: "rack-sa-1d", active: false },
];

const SAMPLE_KEYS = Array.from({ length: 48 }, (_, i) => `key:session_${1000 + i}`);

// Deterministic 32-bit Murmur3-style hash (matches Java ConsistentHashRouter.murmur3_32)
function murmur3_32(input: string): number {
  let h1 = 0x9747b28c >>> 0;
  for (let i = 0; i < input.length; i++) {
    let k1 = input.charCodeAt(i) & 0xff;
    k1 = Math.imul(k1, 0xcc9e2d51);
    k1 = (k1 << 15) | (k1 >>> 17);
    k1 = Math.imul(k1, 0x1b873593);
    h1 ^= k1;
    h1 = (h1 << 13) | (h1 >>> 19);
    h1 = (Math.imul(h1, 5) + 0xe6546b64) >>> 0;
  }
  h1 ^= input.length;
  h1 ^= h1 >>> 16;
  h1 = Math.imul(h1, 0x85ebca6b);
  h1 ^= h1 >>> 13;
  h1 = Math.imul(h1, 0xc2b2ae35);
  h1 ^= h1 >>> 16;
  return h1 >>> 0;
}

interface RingToken {
  hash: number;
  node: PhysicalNode;
}

function buildRing(nodes: PhysicalNode[], vNodesPerNode: number): RingToken[] {
  const tokens: RingToken[] = [];
  for (const node of nodes) {
    if (!node.active) continue;
    for (let i = 0; i < vNodesPerNode; i++) {
      tokens.push({ hash: murmur3_32(`${node.id}#vn-${i}`), node });
    }
  }
  tokens.sort((a, b) => a.hash - b.hash);
  return tokens;
}

function routeReplicas(ring: RingToken[], key: string, rf: number): PhysicalNode[] {
  if (ring.length === 0) return [];
  const h = murmur3_32(key);
  let lo = 0;
  let hi = ring.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (ring[mid].hash < h) lo = mid + 1;
    else hi = mid;
  }
  const start = lo === ring.length ? 0 : lo;
  const out: PhysicalNode[] = [];
  const seenNodes = new Set<string>();
  const seenRacks = new Set<string>();

  for (let step = 0; step < ring.length && out.length < rf; step++) {
    const candidate = ring[(start + step) % ring.length].node;
    if (seenNodes.has(candidate.id) || seenRacks.has(candidate.rack)) continue;
    seenNodes.add(candidate.id);
    seenRacks.add(candidate.rack);
    out.push(candidate);
  }
  return out;
}

export function ConsistentHashLab() {
  const [nodeDJoined, setNodeDJoined] = useState(false);
  const [nodeBCrashed, setNodeBCrashed] = useState(false);
  const [vNodesCount, setVNodesCount] = useState<number>(1);
  const [replicationFactor, setReplicationFactor] = useState<number>(1);

  const nodes = useMemo(
    () =>
      BASE_NODES.map((n) => {
        if (n.id === "Node-D") return { ...n, active: nodeDJoined };
        if (n.id === "Node-B") return { ...n, active: !nodeBCrashed };
        return n;
      }),
    [nodeDJoined, nodeBCrashed]
  );

  const activeNodes = useMemo(() => nodes.filter((n) => n.active), [nodes]);

  const baselineRing = useMemo(() => buildRing(BASE_NODES, vNodesCount), [vNodesCount]);
  const currentRing = useMemo(() => buildRing(nodes, vNodesCount), [nodes, vNodesCount]);

  const stats = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const n of nodes) counts[n.id] = 0;

    let ringMoved = 0;
    let moduloMoved = 0;
    const baseActive = BASE_NODES.filter((n) => n.active);
    const sampleRoutes: { key: string; primary: string; replicas: string[] }[] = [];

    for (let i = 0; i < SAMPLE_KEYS.length; i++) {
      const k = SAMPLE_KEYS[i];
      const baseReps = routeReplicas(baselineRing, k, replicationFactor);
      const curReps = routeReplicas(currentRing, k, replicationFactor);
      const primary = curReps[0]?.id ?? "";
      if (primary) counts[primary] = (counts[primary] ?? 0) + 1;
      if (curReps[0]?.id !== baseReps[0]?.id) ringMoved++;

      const h = murmur3_32(k);
      const modBase = baseActive[h % baseActive.length]?.id;
      const modCur = activeNodes[h % activeNodes.length]?.id;
      if (modBase !== modCur) moduloMoved++;

      if (i < 4) {
        sampleRoutes.push({
          key: k,
          primary,
          replicas: curReps.map((r) => `${r.label} (${r.rack})`),
        });
      }
    }

    // Real mathematical standard deviation across active shards
    const activeCounts = activeNodes.map((n) => counts[n.id] ?? 0);
    const mean = SAMPLE_KEYS.length / Math.max(activeNodes.length, 1);
    const variance =
      activeCounts.reduce((acc, c) => acc + (c - mean) ** 2, 0) /
      Math.max(activeNodes.length, 1);
    const sigmaPct = ((Math.sqrt(variance) / SAMPLE_KEYS.length) * 100).toFixed(1);

    return {
      counts,
      ringMoved,
      ringMovedPct: ((ringMoved / SAMPLE_KEYS.length) * 100).toFixed(1),
      moduloMoved,
      moduloMovedPct: ((moduloMoved / SAMPLE_KEYS.length) * 100).toFixed(1),
      sigmaPct,
      sampleRoutes,
    };
  }, [nodes, activeNodes, baselineRing, currentRing, replicationFactor]);

  const polarToXY = (hash: number, r: number) => {
    const angleDeg = (hash / 0xffffffff) * 360;
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: Number((180 + r * Math.cos(rad)).toFixed(2)),
      y: Number((180 + r * Math.sin(rad)).toFixed(2)),
    };
  };

  return (
    <section id="interactive-lab" className="space-y-6 border-b border-[#292929] pb-10">
      <div className="space-y-2">
        <h2 className="text-[24px] font-medium tracking-[-0.02em] text-[#F5F3EE]">
          Interactive Hash Ring Laboratory
        </h2>
        <p className="text-[15px] leading-[24px] text-[#A3A3A3]">
          Live deterministic Murmur3-32 ring executing over {SAMPLE_KEYS.length} keys.
          All key distributions, standard deviation (σ), and rebalance deltas are
          computed directly from the active ring tokens.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setNodeDJoined((v) => !v)}
          className={`inline-flex min-h-[38px] items-center gap-2 rounded-[4px] border px-3.5 py-1.5 text-[14px] font-medium transition-colors ${
            nodeDJoined
              ? "border-[#F97316] bg-[#F97316] text-[#0A0A0A]"
              : "border-[#292929] bg-[#141414] text-[#F5F3EE] hover:border-[#737373]"
          }`}
        >
          <PlusCircle className="h-4 w-4" />
          <span>{nodeDJoined ? "Node D Active" : "Join Node D"}</span>
        </button>

        <button
          type="button"
          onClick={() => setNodeBCrashed((v) => !v)}
          className={`inline-flex min-h-[38px] items-center gap-2 rounded-[4px] border px-3.5 py-1.5 text-[14px] font-medium transition-colors ${
            nodeBCrashed
              ? "border-[#F97316] bg-[#F97316]/15 text-[#F97316]"
              : "border-[#292929] bg-[#141414] text-[#F5F3EE] hover:border-[#737373]"
          }`}
        >
          <PowerOff className="h-4 w-4" />
          <span>{nodeBCrashed ? "Restore Node B" : "Crash Node B"}</span>
        </button>

        <button
          type="button"
          onClick={() => setVNodesCount((v) => (v === 1 ? 150 : 1))}
          className={`inline-flex min-h-[38px] items-center gap-2 rounded-[4px] border px-3.5 py-1.5 text-[14px] font-medium transition-colors ${
            vNodesCount === 150
              ? "border-[#F97316] bg-[#F97316] text-[#0A0A0A]"
              : "border-[#292929] bg-[#141414] text-[#F5F3EE] hover:border-[#737373]"
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>{vNodesCount === 150 ? "vNodes: 150x Active" : "Enable vNodes (150x)"}</span>
        </button>

        <div className="flex items-center gap-1 rounded-[4px] border border-[#292929] bg-[#141414] p-0.5 text-[13px]">
          {[1, 2, 3].map((rf) => (
            <button
              key={rf}
              type="button"
              onClick={() => setReplicationFactor(rf)}
              className={`rounded-[3px] px-2.5 py-1 font-mono ${
                replicationFactor === rf
                  ? "bg-[#1C1C1C] text-[#F97316]"
                  : "text-[#A3A3A3] hover:text-[#F5F3EE]"
              }`}
            >
              RF={rf}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setNodeDJoined(false);
            setNodeBCrashed(false);
            setVNodesCount(1);
            setReplicationFactor(1);
          }}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-[4px] border border-[#292929] bg-[#141414] px-3.5 py-1.5 text-[14px] text-[#A3A3A3] hover:border-[#737373] hover:text-[#F5F3EE]"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 rounded-[6px] border border-[#292929] bg-[#141414] p-5 md:grid-cols-12">
        <div className="flex flex-col items-center justify-center md:col-span-6">
          <p className="mb-2 font-mono text-[12px] text-[#A3A3A3] tabular-nums">
            {activeNodes.length} ACTIVE NODES · {currentRing.length} RING TOKENS
          </p>
          <svg viewBox="0 0 360 360" className="h-72 w-72 sm:h-80 sm:w-80">
            <circle cx="180" cy="180" r="122" fill="none" stroke="#292929" strokeWidth="2" />

            {/* Virtual node ticks (sampled up to 72 for visual clarity) */}
            {currentRing
              .filter((_, i) => i % Math.max(1, Math.floor(currentRing.length / 72)) === 0)
              .map((tok, i) => {
                const p1 = polarToXY(tok.hash, 117);
                const p2 = polarToXY(tok.hash, 127);
                return (
                  <line
                    key={i}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="#F97316"
                    strokeOpacity={vNodesCount > 1 ? 0.55 : 0.9}
                    strokeWidth="1.2"
                  />
                );
              })}

            {/* Primary node markers */}
            {nodes.map((n) => {
              const primaryHash = murmur3_32(`${n.id}#vn-0`);
              const pos = polarToXY(primaryHash, 122);
              return (
                <g key={n.id}>
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r="12"
                    fill={n.active ? "#141414" : "#0A0A0A"}
                    stroke={n.active ? "#F97316" : "#333333"}
                    strokeWidth={n.active ? "2" : "1"}
                    strokeDasharray={n.active ? undefined : "3 2"}
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 4}
                    textAnchor="middle"
                    fill={n.active ? "#F5F3EE" : "#737373"}
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="monospace"
                  >
                    {n.id.replace("Node-", "")}
                  </text>
                </g>
              );
            })}

            <text x="180" y="176" textAnchor="middle" fill="#F5F3EE" fontSize="13" fontWeight="600" fontFamily="monospace">
              {vNodesCount} vNodes / shard
            </text>
            <text x="180" y="194" textAnchor="middle" fill="#737373" fontSize="10" fontFamily="monospace">
              Murmur3-32 · Clockwise
            </text>
          </svg>
        </div>

        <div className="flex flex-col justify-between space-y-5 border-t border-[#292929] pt-5 md:col-span-6 md:border-l md:border-t-0 md:pl-5 md:pt-0">
          <div>
            <p className="text-[13px] text-[#737373]">
              Computed Distribution Variance (σ across {SAMPLE_KEYS.length} keys)
            </p>
            <p className="mt-1 font-mono text-[24px] font-semibold text-[#F5F3EE] tabular-nums">
              {stats.sigmaPct}%
            </p>
            <p className="mt-1 text-[13px] text-[#A3A3A3]">
              {vNodesCount === 150
                ? "150 virtual nodes per shard significantly smooths key skew."
                : "1 token per shard creates measurable skew; toggle 150x vNodes to compare."}
            </p>
          </div>

          <div className="space-y-2 border-t border-[#292929] pt-4">
            <p className="text-[13px] font-medium text-[#F5F3EE]">
              Computed Shard Allocation
            </p>
            <div className="divide-y divide-[#292929] font-mono text-[13px]">
              {nodes.map((n) => {
                const count = stats.counts[n.id] ?? 0;
                const pct = ((count / SAMPLE_KEYS.length) * 100).toFixed(1);
                return (
                  <div key={n.id} className="flex justify-between py-1.5">
                    <span className={n.active ? "text-[#F5F3EE]" : "text-[#737373] line-through"}>
                      {n.label} ({n.rack})
                    </span>
                    <span className="text-[#A3A3A3] tabular-nums">
                      {count} ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 border-t border-[#292929] pt-4 font-mono text-[13px] tabular-nums">
            <div className="flex justify-between">
              <span className="text-[#A3A3A3]">Consistent Ring remapped</span>
              <span className="text-[#F97316]">
                {stats.ringMovedPct}% ({stats.ringMoved}/{SAMPLE_KEYS.length})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#737373]">Modulo (% N) remapped</span>
              <span className="text-[#737373]">
                {stats.moduloMovedPct}% ({stats.moduloMoved}/{SAMPLE_KEYS.length})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Rack-Aware Replica Routing Inspector */}
      {replicationFactor > 1 && (
        <div className="rounded-[6px] border border-[#292929] bg-[#141414] p-4">
          <p className="mb-2 text-[13px] font-medium text-[#F5F3EE]">
            Rack-Aware Replica Placement (RF = {replicationFactor}, distinct physical hosts &amp; racks)
          </p>
          <div className="divide-y divide-[#292929] font-mono text-[13px]">
            {stats.sampleRoutes.map((r) => (
              <div key={r.key} className="flex flex-col justify-between gap-1 py-2 sm:flex-row">
                <span className="text-[#A3A3A3]">{r.key}</span>
                <span className="text-[#F5F3EE]">{r.replicas.join(" → ")}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

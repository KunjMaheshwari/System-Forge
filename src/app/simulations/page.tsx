import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeader } from "@/components/EditorialPrimitives";

const SIMULATIONS = [
  {
    id: "SIM-01",
    title: "Consistent Hash Ring & Virtual Nodes",
    desc: "Join or crash shards in real time, toggle 150x virtual nodes, and inspect distribution variance and key movement.",
    status: "Live",
    href: "/fundamentals/consistent-hashing#interactive-lab",
  },
  {
    id: "SIM-02",
    title: "URL Shortener 100k QPS Traffic Simulator",
    desc: "Scale Redis cluster shards, adjust ingress QPS, and observe estimated p99 latency across nodes.",
    status: "Live",
    href: "/playground",
  },
  {
    id: "SIM-03",
    title: "Raft Leader Election & Network Partition",
    desc: "Inspect term increments, split-vote resolution, and quorum commit behavior under network partitions.",
    status: "Planned",
    href: "/playground",
  },
  {
    id: "SIM-04",
    title: "Token Bucket vs Sliding Window Rate Limiter",
    desc: "Compare boundary burst behavior under high-throughput spikes with atomic Redis scripts.",
    status: "Planned",
    href: "/playground",
  },
];

export default function SimulationsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-10 px-5 py-10 sm:px-10">
      <SectionHeader
        eyebrow="Workbench · Simulations"
        title="Interactive Distributed Systems Simulations"
        description="Deterministic protocol visualizers and failure-injection labs designed for conceptual clarity."
      />

      <div className="divide-y divide-[#292929]">
        {SIMULATIONS.map((sim) => (
          <div
            key={sim.id}
            className="flex flex-col justify-between gap-4 py-6 first:pt-1 sm:flex-row sm:items-start"
          >
            <div className="max-w-2xl space-y-1.5">
              <p className="text-[13px] text-[#737373]">
                <span className="font-mono text-[#A3A3A3]">{sim.id}</span> ·{" "}
                <span className={sim.status === "Live" ? "text-[#F97316]" : ""}>
                  {sim.status}
                </span>
              </p>
              <h2 className="text-[19px] font-medium text-[#F5F3EE]">{sim.title}</h2>
              <p className="text-[15px] leading-[24px] text-[#A3A3A3]">{sim.desc}</p>
            </div>
            <Link
              href={sim.href}
              className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-medium text-[#F97316] hover:text-[#FB923C] sm:mt-6"
            >
              <span>Open simulation</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ))}
      </div>
    </main>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PATTERN_LESSONS } from "@/data/lessons";
import { SectionHeader } from "@/components/EditorialPrimitives";

export default function PatternsPage() {
  const [group, setGroup] = useState<"ALL" | "Creational" | "Structural" | "Behavioral">("ALL");
  const filtered =
    group === "ALL"
      ? PATTERN_LESSONS
      : PATTERN_LESSONS.filter((p) => p.module.includes(group));

  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 px-5 py-10 sm:px-10">
      <SectionHeader
        eyebrow={`Curriculum · Design Patterns (${PATTERN_LESSONS.length} Patterns)`}
        title="Gang of Four Design Patterns in Java 21"
        description="Click any pattern to inspect its intent, production backend use case, Java 21 implementation, and knowledge check."
        action={
          <div className="flex flex-wrap gap-2">
            {(["ALL", "Creational", "Structural", "Behavioral"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroup(g)}
                className={`min-h-[36px] rounded-[4px] border px-3 py-1 text-[14px] transition-colors ${
                  group === g
                    ? "border-[#F97316] bg-[#F97316]/10 font-medium text-[#F97316]"
                    : "border-[#292929] bg-[#141414] text-[#A3A3A3] hover:text-[#F5F3EE]"
                }`}
              >
                {g === "ALL" ? `All (${PATTERN_LESSONS.length})` : g}
              </button>
            ))}
          </div>
        }
      />

      <div className="overflow-x-auto rounded-[6px] border border-[#292929] bg-[#0A0A0A]">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#292929] bg-[#141414] text-[13px] font-medium text-[#A3A3A3]">
              <th className="px-4 py-3">Pattern</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Backend Usage</th>
              <th className="px-4 py-3 text-right">Lesson</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#292929] text-[15px]">
            {filtered.map((p) => (
              <tr key={p.slug} className="transition-colors hover:bg-[#141414]">
                <td className="px-4 py-3.5 font-medium text-[#F5F3EE]">
                  <Link href={`/patterns/${p.slug}`} className="hover:text-[#F97316]">
                    {p.title}
                  </Link>
                </td>
                <td className="px-4 py-3.5 text-[14px] text-[#A3A3A3]">
                  {p.module.replace("Module I · ", "").replace(" Design Pattern", "")}
                </td>
                <td className="px-4 py-3.5 text-[14px] text-[#A3A3A3]">{p.realWorldAnalogy}</td>
                <td className="px-4 py-3.5 text-right">
                  <Link
                    href={`/patterns/${p.slug}`}
                    className="text-[14px] font-medium text-[#F97316] hover:text-[#FB923C]"
                  >
                    Open →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

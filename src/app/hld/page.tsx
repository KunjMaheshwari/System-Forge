"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { HLD_LESSONS } from "@/data/lessons";
import { SectionHeader } from "@/components/EditorialPrimitives";
import { usePlatform } from "@/context/PlatformContext";

export default function HldPage() {
  const { completedSlugs } = usePlatform();
  const [query, setQuery] = useState("");
  const filtered = HLD_LESSONS.filter(
    (l) =>
      l.title.toLowerCase().includes(query.toLowerCase()) ||
      l.description.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 px-5 py-10 sm:px-10">
      <SectionHeader
        eyebrow={`Curriculum · High-Level Design (${HLD_LESSONS.length} Blueprints)`}
        title="High-Level System Design Blueprints"
        description="Complete 16-part architecture specifications covering requirements, capacity math, APIs, schemas, scaling, and failure modes."
        action={
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter blueprints..."
            className="h-10 w-56 rounded-[4px] border border-[#292929] bg-[#141414] px-3 text-[14px] text-[#F5F3EE] placeholder-[#737373] focus:border-[#F97316] focus:outline-none"
          />
        }
      />

      <div className="overflow-x-auto rounded-[6px] border border-[#292929] bg-[#0A0A0A]">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#292929] bg-[#141414] text-[13px] font-medium text-[#A3A3A3]">
              <th className="px-4 py-3">Architecture System</th>
              <th className="px-4 py-3">Difficulty</th>
              <th className="px-4 py-3">Read Time</th>
              <th className="px-4 py-3 text-right">Blueprint</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#292929] text-[15px]">
            {filtered.map((lesson) => {
              const done = completedSlugs.includes(lesson.slug);
              return (
                <tr key={lesson.slug} className="transition-colors hover:bg-[#141414]">
                  <td className="px-4 py-4">
                    <Link
                      href={`/hld/${lesson.slug}`}
                      className="flex items-center gap-2 font-medium text-[#F5F3EE] hover:text-[#F97316]"
                    >
                      <span>{lesson.title}</span>
                      {done && <Check className="h-4 w-4 text-[#F97316]" />}
                    </Link>
                    <p className="mt-0.5 text-[13px] text-[#737373]">{lesson.description}</p>
                  </td>
                  <td className="px-4 py-4 text-[14px] text-[#A3A3A3]">{lesson.difficulty}</td>
                  <td className="px-4 py-4 font-mono text-[13px] text-[#A3A3A3] tabular-nums">
                    {lesson.estimatedMinutes} min
                  </td>
                  <td className="px-4 py-4 text-right">
                    <Link
                      href={`/hld/${lesson.slug}`}
                      className="text-[14px] font-medium text-[#F97316] hover:text-[#FB923C]"
                    >
                      Study →
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}

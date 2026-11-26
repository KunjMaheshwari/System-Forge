"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Shuffle, Timer } from "lucide-react";
import { INTERVIEW_QUESTION_BANK } from "@/data/lessons";
import { SectionHeader } from "@/components/EditorialPrimitives";

export default function QuestionsPage() {
  const [catFilter, setCatFilter] = useState<string>("ALL");
  const [diffFilter, setDiffFilter] = useState<string>("ALL");
  const [query, setQuery] = useState("");
  const [mockActive, setMockActive] = useState(false);
  const [mockSeconds, setMockSeconds] = useState(45 * 60);
  const [randomSlug, setRandomSlug] = useState<string | null>(null);

  useEffect(() => {
    if (!mockActive) return;
    const id = setInterval(() => {
      setMockSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [mockActive]);

  const categories = ["ALL", ...Array.from(new Set(INTERVIEW_QUESTION_BANK.map((q) => q.category)))];

  const rows = INTERVIEW_QUESTION_BANK.filter((q) => {
    if (catFilter !== "ALL" && q.category !== catFilter) return false;
    if (diffFilter !== "ALL" && q.difficulty !== diffFilter) return false;
    if (query.trim() && !q.title.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  const pickRandom = () => {
    const pool = rows.length > 0 ? rows : INTERVIEW_QUESTION_BANK;
    const idx = Math.floor(Math.random() * pool.length);
    setRandomSlug(pool[idx].slug);
  };

  const mins = String(Math.floor(mockSeconds / 60)).padStart(2, "0");
  const secs = String(mockSeconds % 60).padStart(2, "0");

  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 px-5 py-10 sm:px-10">
      <SectionHeader
        eyebrow={`Interview Prep · Question Bank (${INTERVIEW_QUESTION_BANK.length} Structured Prompts)`}
        title="System Design & LLD Interview Questions"
        description="Every prompt opens a complete rubric with expected concepts, example answer structure, common mistakes, and interviewer follow-ups."
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={pickRandom}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[4px] border border-[#292929] bg-[#141414] px-3 py-1.5 text-[14px] text-[#F5F3EE] hover:border-[#737373]"
            >
              <Shuffle className="h-4 w-4 text-[#F97316]" />
              <span>Random</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMockActive((v) => !v);
                if (!mockActive) setMockSeconds(45 * 60);
              }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-[14px] font-medium ${
                mockActive
                  ? "border-[#F97316] bg-[#F97316] text-[#0A0A0A]"
                  : "border-[#292929] bg-[#141414] text-[#F5F3EE] hover:border-[#737373]"
              }`}
            >
              <Timer className="h-4 w-4" />
              <span className="font-mono tabular-nums">
                {mockActive ? `Mock: ${mins}:${secs}` : "Mock Timer (45m)"}
              </span>
            </button>
          </div>
        }
      />

      {randomSlug && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[#F97316]/60 bg-[#141414] px-4 py-3 text-[14px]">
          <span className="text-[#F5F3EE]">
            Random pick:{" "}
            <strong>{INTERVIEW_QUESTION_BANK.find((q) => q.slug === randomSlug)?.title}</strong>
          </span>
          <Link href={`/questions/${randomSlug}`} className="font-medium text-[#F97316] hover:underline">
            Open prompt →
          </Link>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`min-h-[34px] rounded-[4px] border px-2.5 py-1 text-[13px] ${
                catFilter === c
                  ? "border-[#F97316] bg-[#F97316]/10 font-medium text-[#F97316]"
                  : "border-[#292929] bg-[#141414] text-[#A3A3A3] hover:text-[#F5F3EE]"
              }`}
            >
              {c === "ALL" ? "All" : c}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Filter by difficulty"
            value={diffFilter}
            onChange={(e) => setDiffFilter(e.target.value)}
            className="h-9 rounded-[4px] border border-[#292929] bg-[#141414] px-2.5 text-[13px] text-[#F5F3EE]"
          >
            <option value="ALL">All difficulties</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search prompts..."
            className="h-9 w-44 rounded-[4px] border border-[#292929] bg-[#141414] px-3 text-[13px] text-[#F5F3EE] placeholder-[#737373] focus:border-[#F97316] focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-[6px] border border-[#292929] bg-[#0A0A0A]">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#292929] bg-[#141414] text-[13px] font-medium text-[#A3A3A3]">
              <th className="px-4 py-3">Question</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Difficulty</th>
              <th className="px-4 py-3 text-right">Rubric</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#292929] text-[15px]">
            {rows.map((q) => (
              <tr key={q.slug} className="transition-colors hover:bg-[#141414]">
                <td className="px-4 py-4">
                  <Link href={`/questions/${q.slug}`} className="font-medium text-[#F5F3EE] hover:text-[#F97316]">
                    {q.title}
                  </Link>
                  <p className="mt-0.5 text-[13px] text-[#737373]">{q.expectedConcepts.slice(0, 3).join(" · ")}</p>
                </td>
                <td className="px-4 py-4 font-mono text-[13px] text-[#A3A3A3]">{q.category}</td>
                <td className="px-4 py-4 text-[14px] text-[#A3A3A3]">{q.difficulty}</td>
                <td className="px-4 py-4 text-right">
                  <Link href={`/questions/${q.slug}`} className="text-[14px] font-medium text-[#F97316] hover:text-[#FB923C]">
                    Study →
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

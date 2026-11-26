"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { FUNDAMENTAL_LESSONS } from "@/data/lessons";
import { SectionHeader } from "@/components/EditorialPrimitives";
import { usePlatform } from "@/context/PlatformContext";

export default function FundamentalsPage() {
  const { completedSlugs } = usePlatform();

  return (
    <main className="mx-auto w-full max-w-5xl space-y-10 px-5 py-10 sm:px-10">
      <SectionHeader
        eyebrow={`Curriculum · Fundamentals (${FUNDAMENTAL_LESSONS.length} Modules)`}
        title="Distributed Systems & Architecture Fundamentals"
        description="Core modules covering networking, database internals, caching, distributed consensus, messaging, and reliability."
      />

      <div className="divide-y divide-[#292929]">
        {FUNDAMENTAL_LESSONS.map((lesson) => {
          const done = completedSlugs.includes(lesson.slug);
          return (
            <div
              key={lesson.slug}
              className="flex flex-col justify-between gap-4 py-6 first:pt-1 sm:flex-row sm:items-start"
            >
              <div className="max-w-2xl space-y-1.5">
                <p className="flex items-center gap-2 text-[13px] text-[#737373]">
                  <span>{lesson.module}</span>
                  <span>·</span>
                  <span>{lesson.difficulty}</span>
                  <span>·</span>
                  <span>{lesson.estimatedMinutes} min read</span>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-[#F97316]">
                      <Check className="h-3.5 w-3.5" /> Completed
                    </span>
                  )}
                </p>
                <h2 className="text-[19px] font-medium text-[#F5F3EE]">
                  <Link
                    href={`/fundamentals/${lesson.slug}`}
                    className="transition-colors hover:text-[#F97316]"
                  >
                    {lesson.title}
                  </Link>
                </h2>
                <p className="text-[15px] leading-[24px] text-[#A3A3A3]">
                  {lesson.description}
                </p>
              </div>
              <Link
                href={`/fundamentals/${lesson.slug}`}
                className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-medium text-[#F97316] hover:text-[#FB923C] sm:mt-6"
              >
                <span>Read lesson</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          );
        })}
      </div>
    </main>
  );
}

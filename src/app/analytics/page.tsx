"use client";

import Link from "next/link";
import { ALL_LESSONS, CURRICULUM_COUNTS } from "@/data/lessons";
import { SectionHeader } from "@/components/EditorialPrimitives";
import { usePlatform } from "@/context/PlatformContext";

export default function AnalyticsPage() {
  const { user, completedSlugs, bookmarkedSlugs, recentEntries } = usePlatform();

  const completedLessons = completedSlugs
    .map((s) => ALL_LESSONS.find((l) => l.slug === s))
    .filter((l): l is NonNullable<typeof l> => Boolean(l));

  return (
    <main className="mx-auto w-full max-w-5xl space-y-10 px-5 py-10 sm:px-10">
      <SectionHeader
        eyebrow="System · Study Progress"
        title="Study Activity & Progress"
        description={
          user
            ? `Real progress synced to ${user.email}.`
            : "Real progress stored locally in this browser. Sign in to sync across devices."
        }
      />

      <dl className="grid grid-cols-1 gap-6 border-y border-[#292929] py-6 sm:grid-cols-3">
        <div>
          <dt className="text-[14px] text-[#A3A3A3]">Lessons Completed</dt>
          <dd className="mt-1 font-mono text-[24px] font-semibold text-[#F5F3EE] tabular-nums">
            {completedSlugs.length} / {CURRICULUM_COUNTS.totalLessons}
          </dd>
        </div>
        <div>
          <dt className="text-[14px] text-[#A3A3A3]">Bookmarked Lessons</dt>
          <dd className="mt-1 font-mono text-[24px] font-semibold text-[#F97316] tabular-nums">
            {bookmarkedSlugs.length}
          </dd>
        </div>
        <div>
          <dt className="text-[14px] text-[#A3A3A3]">Lessons Visited</dt>
          <dd className="mt-1 font-mono text-[24px] font-semibold text-[#F5F3EE] tabular-nums">
            {recentEntries.length}
          </dd>
        </div>
      </dl>

      <section className="space-y-4">
        <h2 className="text-[20px] font-medium text-[#F5F3EE]">Completed Lessons</h2>
        {completedLessons.length === 0 ? (
          <p className="text-[15px] text-[#A3A3A3]">
            You have not marked any lessons complete yet. Visit{" "}
            <Link href="/fundamentals/consistent-hashing" className="text-[#F97316] hover:underline">
              Consistent Hashing
            </Link>{" "}
            or any blueprint in{" "}
            <Link href="/hld" className="text-[#F97316] hover:underline">
              High-Level Design
            </Link>{" "}
            to begin.
          </p>
        ) : (
          <ul className="divide-y divide-[#292929]">
            {completedLessons.map((l) => (
              <li key={l.slug} className="flex items-center justify-between py-3">
                <Link href={`/${l.category}/${l.slug}`} className="text-[15px] font-medium text-[#F5F3EE] hover:text-[#F97316]">
                  {l.title}
                </Link>
                <span className="text-[13px] text-[#737373]">{l.module}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  ALL_LESSONS,
  CURRICULUM_COUNTS,
  FUNDAMENTAL_LESSONS,
} from "@/data/lessons";
import { usePlatform } from "@/context/PlatformContext";

export default function DashboardPage() {
  const { user, completedSlugs, bookmarkedSlugs, recentEntries } = usePlatform();

  const nextLesson =
    FUNDAMENTAL_LESSONS.find((l) => !completedSlugs.includes(l.slug)) ??
    FUNDAMENTAL_LESSONS[0];

  const bookmarkedLessons = bookmarkedSlugs
    .map((s) => ALL_LESSONS.find((l) => l.slug === s))
    .filter((l): l is NonNullable<typeof l> => Boolean(l));

  const completionPct = Math.round(
    (completedSlugs.length / Math.max(CURRICULUM_COUNTS.totalLessons, 1)) * 100
  );

  return (
    <main className="mx-auto w-full max-w-5xl space-y-14 px-5 py-10 sm:px-10">
      <header className="space-y-4 border-b border-[#292929] pb-8">
        <h1 className="text-[32px] font-semibold leading-[1.2] tracking-[-0.025em] text-[#F5F3EE] sm:text-[36px]">
          {user ? `Welcome back, ${user.name}` : "SystemForge"}
        </h1>
        <p className="max-w-2xl text-[17px] leading-[28px] text-[#A3A3A3]">
          An engineering textbook and interactive laboratory for distributed
          systems, high-level architecture, Java 21 low-level design, and
          technical interview preparation.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href={`/${nextLesson.category}/${nextLesson.slug}`}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-[4px] bg-[#F97316] px-4 py-2 text-[14px] font-medium text-[#0A0A0A] transition-colors hover:bg-[#FB923C]"
          >
            <span>
              {completedSlugs.length === 0
                ? "Start First Lesson"
                : "Continue Learning"}
            </span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/playground"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-[4px] border border-[#292929] bg-[#141414] px-4 py-2 text-[14px] font-medium text-[#F5F3EE] transition-colors hover:border-[#737373]"
          >
            <span>Open Architecture Lab</span>
          </Link>
        </div>
      </header>

      {/* 1. Recommended Next Lesson */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-[#292929] pb-3">
          <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[#F5F3EE]">
            Recommended Next Lesson
          </h2>
          <Link href="/roadmap" className="text-[14px] text-[#A3A3A3] hover:text-[#F5F3EE]">
            View roadmap →
          </Link>
        </div>
        <div className="flex flex-col justify-between gap-4 py-2 sm:flex-row sm:items-start">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-[13px] text-[#737373]">
              {nextLesson.module} · {nextLesson.estimatedMinutes} min read · {nextLesson.difficulty}
            </p>
            <h3 className="text-[19px] font-medium text-[#F5F3EE]">
              <Link
                href={`/${nextLesson.category}/${nextLesson.slug}`}
                className="hover:text-[#F97316]"
              >
                {nextLesson.title}
              </Link>
            </h3>
            <p className="text-[15px] leading-[24px] text-[#A3A3A3]">
              {nextLesson.description}
            </p>
          </div>
          <Link
            href={`/${nextLesson.category}/${nextLesson.slug}`}
            className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-medium text-[#F97316] hover:text-[#FB923C] sm:mt-6"
          >
            <span>Open lesson</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 2. Honest Learning Progress (Derived purely from actual user activity) */}
      <section className="space-y-5 border-t border-[#292929] pt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[#F5F3EE]">
            Learning Progress
          </h2>
          <span className="text-[13px] text-[#737373]">
            {user ? "Synced to your account" : "Tracked locally in this browser (sign in to sync)"}
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-6 border-y border-[#292929] py-5 sm:grid-cols-4">
          <div>
            <dt className="text-[13px] text-[#737373]">Lessons Completed</dt>
            <dd className="mt-1 font-mono text-[22px] font-semibold text-[#F5F3EE] tabular-nums">
              {completedSlugs.length} / {CURRICULUM_COUNTS.totalLessons}
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-[#737373]">Overall Completion</dt>
            <dd className="mt-1 font-mono text-[22px] font-semibold text-[#F97316] tabular-nums">
              {completionPct}%
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-[#737373]">Bookmarked Lessons</dt>
            <dd className="mt-1 font-mono text-[22px] font-semibold text-[#F5F3EE] tabular-nums">
              {bookmarkedLessons.length}
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-[#737373]">Interview Questions</dt>
            <dd className="mt-1 font-mono text-[22px] font-semibold text-[#F5F3EE] tabular-nums">
              {CURRICULUM_COUNTS.questions}
            </dd>
          </div>
        </dl>

        <div className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: "Fundamentals", count: `${CURRICULUM_COUNTS.fundamentals} deep lessons`, href: "/fundamentals" },
            { label: "High-Level Design", count: `${CURRICULUM_COUNTS.hld} full blueprints`, href: "/hld" },
            { label: "LLD (Java 21)", count: `${CURRICULUM_COUNTS.lld} Java 21 systems`, href: "/lld" },
            { label: "Design Patterns", count: `${CURRICULUM_COUNTS.patterns} GoF patterns`, href: "/patterns" },
            { label: "Interview Questions", count: `${CURRICULUM_COUNTS.questions} structured rubrics`, href: "/questions" },
            { label: "Company Packs", count: `${CURRICULUM_COUNTS.companies} engineering guides`, href: "/companies" },
          ].map((track) => (
            <Link
              key={track.label}
              href={track.href}
              className="group border-b border-[#292929] py-3 transition-colors hover:border-[#737373]"
            >
              <p className="text-[15px] font-medium text-[#F5F3EE] group-hover:text-[#F97316]">
                {track.label}
              </p>
              <p className="mt-0.5 text-[14px] text-[#A3A3A3]">{track.count}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Recently Studied & Bookmarks (Honest empty states) */}
      <section className="grid grid-cols-1 gap-12 border-t border-[#292929] pt-10 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[#F5F3EE]">
            Recently Studied Topics
          </h2>
          {recentEntries.length === 0 ? (
            <p className="text-[15px] leading-[24px] text-[#A3A3A3]">
              No lessons visited yet. Open any Fundamentals, HLD, or LLD lesson
              to build your study history.
            </p>
          ) : (
            <ul className="divide-y divide-[#292929]">
              {recentEntries.slice(0, 5).map((item) => (
                <li key={item.href} className="py-3 first:pt-0">
                  <Link href={item.href} className="group flex items-baseline justify-between gap-4">
                    <div>
                      <p className="text-[15px] font-medium text-[#F5F3EE] group-hover:text-[#F97316]">
                        {item.title}
                      </p>
                      <p className="text-[13px] text-[#737373]">{item.category}</p>
                    </div>
                    <span className="text-[13px] text-[#737373] group-hover:text-[#F5F3EE]">Open →</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-4">
          <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[#F5F3EE]">
            Bookmarked Lessons
          </h2>
          {bookmarkedLessons.length === 0 ? (
            <p className="text-[15px] leading-[24px] text-[#A3A3A3]">
              No bookmarked lessons yet. Click{" "}
              <strong className="text-[#F5F3EE]">Bookmark</strong> inside any
              lesson to save it for revision.
            </p>
          ) : (
            <ul className="divide-y divide-[#292929]">
              {bookmarkedLessons.slice(0, 5).map((lesson) => (
                <li key={lesson.slug} className="py-3 first:pt-0">
                  <Link
                    href={`/${lesson.category}/${lesson.slug}`}
                    className="group flex items-baseline justify-between gap-4"
                  >
                    <div>
                      <p className="text-[15px] font-medium text-[#F5F3EE] group-hover:text-[#F97316]">
                        {lesson.title}
                      </p>
                      <p className="text-[13px] text-[#737373]">{lesson.module}</p>
                    </div>
                    <span className="text-[13px] text-[#737373] group-hover:text-[#F5F3EE]">Open →</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <footer className="flex flex-col justify-between gap-2 border-t border-[#292929] pb-8 pt-6 text-[13px] text-[#737373] sm:flex-row">
        <span>SystemForge Engineering Curriculum</span>
        <span>Editorial Engineering Design System</span>
      </footer>
    </main>
  );
}

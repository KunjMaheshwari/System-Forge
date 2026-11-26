"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Bookmark, Check, CheckCircle2 } from "lucide-react";
import type { Lesson } from "@/types/lesson";
import { CodeViewer } from "@/components/EditorialPrimitives";
import { ConsistentHashLab } from "@/components/ConsistentHashLab";
import { usePlatform } from "@/context/PlatformContext";

const CATEGORY_LABELS: Record<Lesson["category"], string> = {
  fundamentals: "Fundamentals",
  hld: "High-Level Design",
  lld: "LLD (Java 21)",
  patterns: "Design Patterns",
};

export function LessonLayout({
  lesson,
  prevLesson,
  nextLesson,
  interactiveLab,
}: {
  lesson: Lesson;
  prevLesson?: Lesson;
  nextLesson?: Lesson;
  interactiveLab?: "consistent-hashing";
}) {
  const { completedSlugs, bookmarkedSlugs, toggleComplete, toggleBookmark, recordVisit } =
    usePlatform();
  const [selectedQuiz, setSelectedQuiz] = useState<string | null>(null);
  const [quizChecked, setQuizChecked] = useState(false);

  const isCompleted = completedSlugs.includes(lesson.slug);
  const isBookmarked = bookmarkedSlugs.includes(lesson.slug);

  useEffect(() => {
    recordVisit({
      href: `/${lesson.category}/${lesson.slug}`,
      title: lesson.title,
      category: CATEGORY_LABELS[lesson.category],
    });
  }, [lesson.category, lesson.slug, lesson.title, recordVisit]);

  const tocItems: { id: string; label: string }[] = [
    { id: "objectives", label: "Learning objectives" },
    { id: "analogy", label: "Real-world analogy" },
    ...lesson.sections.map((s) => ({ id: s.id, label: s.heading })),
    ...(interactiveLab ? [{ id: "interactive-lab", label: "Interactive laboratory" }] : []),
    ...(lesson.comparisonTable ? [{ id: "comparison", label: "Comparison" }] : []),
    ...(lesson.codeExample ? [{ id: "java-code", label: "Java 21 implementation" }] : []),
    { id: "tradeoffs", label: "Advantages & disadvantages" },
    { id: "interview", label: "Interview insights" },
    { id: "knowledge-check", label: "Knowledge check" },
  ];

  return (
    <div className="mx-auto flex w-full max-w-[1160px] gap-12 px-5 py-10 sm:px-10">
      <article className="min-w-0 max-w-[780px] flex-1 space-y-12">
        {/* Breadcrumbs & Title */}
        <header className="space-y-4 border-b border-[#292929] pb-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[14px] text-[#737373]">
            <Link href="/roadmap" className="hover:text-[#F5F3EE]">
              Roadmap
            </Link>
            <span>/</span>
            <Link href={`/${lesson.category}`} className="hover:text-[#F5F3EE]">
              {CATEGORY_LABELS[lesson.category]}
            </Link>
            <span>/</span>
            <span className="text-[#F5F3EE]">{lesson.title}</span>
          </nav>

          <h1 className="text-[32px] font-semibold leading-[1.2] tracking-[-0.025em] text-[#F5F3EE] sm:text-[36px]">
            {lesson.title}
          </h1>

          <p className="text-[17px] leading-[28px] text-[#A3A3A3]">
            {lesson.description}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex flex-wrap items-center gap-3 text-[14px] text-[#737373]">
              <span>{lesson.estimatedMinutes} min read</span>
              <span>·</span>
              <span>{lesson.difficulty}</span>
              <span>·</span>
              <span>{lesson.module}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleBookmark(lesson.slug)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  isBookmarked
                    ? "border-[#F97316] bg-[#F97316]/10 text-[#F97316]"
                    : "border-[#292929] bg-[#141414] text-[#A3A3A3] hover:border-[#737373] hover:text-[#F5F3EE]"
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>{isBookmarked ? "Bookmarked" : "Bookmark"}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleComplete(lesson.slug)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  isCompleted
                    ? "border-[#F97316] bg-[#F97316] text-[#0A0A0A]"
                    : "border-[#292929] bg-[#141414] text-[#F5F3EE] hover:border-[#737373]"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{isCompleted ? "Completed" : "Mark Complete"}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Learning Objectives */}
        <section id="objectives" className="space-y-3 border-b border-[#292929] pb-10">
          <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[#F5F3EE]">
            Learning objectives
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-[16px] leading-[27px] text-[#A3A3A3]">
            {lesson.learningObjectives.map((obj) => (
              <li key={obj}>{obj}</li>
            ))}
          </ul>
          {lesson.prerequisites.length > 0 && (
            <p className="pt-2 text-[14px] text-[#737373]">
              Prerequisites: {lesson.prerequisites.join(" · ")}
            </p>
          )}
        </section>

        {/* Real-world analogy */}
        <section id="analogy" className="space-y-3 border-b border-[#292929] pb-10">
          <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[#F5F3EE]">
            Real-world analogy
          </h2>
          <div className="border-l-2 border-[#F97316] pl-5">
            <p className="text-[16px] leading-[28px] text-[#F5F3EE]">
              {lesson.realWorldAnalogy}
            </p>
          </div>
        </section>

        {/* Main Concept Sections */}
        {lesson.sections.map((sec) => (
          <section key={sec.id} id={sec.id} className="space-y-4 border-b border-[#292929] pb-10">
            <h2 className="text-[24px] font-medium tracking-[-0.02em] text-[#F5F3EE]">
              {sec.heading}
            </h2>
            {sec.paragraphs.map((p, i) => (
              <p key={i} className="text-[16px] leading-[28px] text-[#A3A3A3]">
                {p}
              </p>
            ))}
            {sec.diagram && (
              <div className="overflow-x-auto rounded-[6px] border border-[#292929] bg-[#141414] p-4">
                <pre className="font-mono text-[13px] leading-[22px] text-[#F5F3EE]">
                  {sec.diagram}
                </pre>
              </div>
            )}
            {sec.bullets && sec.bullets.length > 0 && (
              <ul className="list-disc space-y-2 pl-5 text-[15px] leading-[25px] text-[#A3A3A3]">
                {sec.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {/* Optional Interactive Laboratory */}
        {interactiveLab === "consistent-hashing" && <ConsistentHashLab />}

        {/* Comparison Table */}
        {lesson.comparisonTable && (
          <section id="comparison" className="space-y-4 border-b border-[#292929] pb-10">
            <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[#F5F3EE]">
              Comparison &amp; trade-offs
            </h2>
            <div className="overflow-x-auto rounded-[6px] border border-[#292929] bg-[#141414]">
              <table className="w-full border-collapse text-left text-[15px]">
                <thead>
                  <tr className="border-b border-[#292929] bg-[#0A0A0A] text-[13px] font-medium text-[#A3A3A3]">
                    {lesson.comparisonTable.headers.map((h) => (
                      <th key={h} className="px-4 py-3">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#292929] text-[#A3A3A3]">
                  {lesson.comparisonTable.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-4 py-3 ${cIdx === 0 ? "font-medium text-[#F5F3EE]" : ""}`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Java 21 Code Example */}
        {lesson.codeExample && (
          <section id="java-code" className="space-y-5 border-b border-[#292929] pb-10">
            <h2 className="text-[24px] font-medium tracking-[-0.02em] text-[#F5F3EE]">
              Java 21 implementation
            </h2>
            <CodeViewer
              filename={lesson.codeExample.filename}
              runtime={lesson.codeExample.runtime}
              code={lesson.codeExample.code}
              annotations={lesson.codeExample.annotations}
            />
          </section>
        )}

        {/* Advantages & Disadvantages */}
        <section id="tradeoffs" className="space-y-5 border-b border-[#292929] pb-10">
          <h2 className="text-[24px] font-medium tracking-[-0.02em] text-[#F5F3EE]">
            Advantages and disadvantages
          </h2>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            <div className="space-y-2.5">
              <h3 className="text-[17px] font-medium text-[#F5F3EE]">Advantages</h3>
              <ul className="list-disc space-y-2 pl-5 text-[15px] leading-[24px] text-[#A3A3A3]">
                {lesson.advantages.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2.5">
              <h3 className="text-[17px] font-medium text-[#F5F3EE]">Disadvantages</h3>
              <ul className="list-disc space-y-2 pl-5 text-[15px] leading-[24px] text-[#A3A3A3]">
                {lesson.disadvantages.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Interview Insights & Common Mistakes */}
        <section id="interview" className="space-y-6 border-b border-[#292929] pb-10">
          <h2 className="text-[24px] font-medium tracking-[-0.02em] text-[#F5F3EE]">
            Interview insights &amp; common mistakes
          </h2>
          <div className="divide-y divide-[#292929]">
            {lesson.interviewQuestions.map((iq) => (
              <div key={iq.question} className="space-y-1.5 py-4 first:pt-0">
                <h3 className="text-[17px] font-medium text-[#F5F3EE]">{iq.question}</h3>
                <p className="text-[15px] leading-[25px] text-[#A3A3A3]">{iq.keyPoints}</p>
              </div>
            ))}
          </div>
          {lesson.commonMistakes.length > 0 && (
            <div className="border-t border-[#292929] pt-4">
              <p className="mb-2 text-[14px] font-medium text-[#F5F3EE]">Common mistakes to avoid</p>
              <ul className="list-disc space-y-1.5 pl-5 text-[14px] leading-[23px] text-[#A3A3A3]">
                {lesson.commonMistakes.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Knowledge Check */}
        <section id="knowledge-check" className="space-y-5 border-b border-[#292929] pb-10">
          <h2 className="text-[24px] font-medium tracking-[-0.02em] text-[#F5F3EE]">
            Knowledge check
          </h2>
          <p className="text-[16px] leading-[26px] text-[#F5F3EE]">
            {lesson.knowledgeCheck.question}
          </p>
          <div className="space-y-2.5">
            {lesson.knowledgeCheck.options.map((opt) => {
              const selected = selectedQuiz === opt.id;
              const isCorrect = quizChecked && opt.id === lesson.knowledgeCheck.correctId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSelectedQuiz(opt.id);
                    setQuizChecked(false);
                  }}
                  className={`flex w-full items-start gap-3.5 rounded-[4px] border p-4 text-left text-[15px] leading-[23px] transition-colors ${
                    isCorrect
                      ? "border-[#F97316] bg-[#F97316]/10 text-[#F5F3EE]"
                      : selected
                      ? "border-[#F97316] bg-[#141414] text-[#F5F3EE]"
                      : "border-[#292929] bg-[#141414]/60 text-[#A3A3A3] hover:border-[#737373] hover:text-[#F5F3EE]"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] border font-mono text-[12px] ${
                      selected || isCorrect
                        ? "border-[#F97316] bg-[#F97316] text-[#0A0A0A]"
                        : "border-[#292929] text-[#737373]"
                    }`}
                  >
                    {isCorrect ? <Check className="h-3.5 w-3.5" /> : opt.id}
                  </span>
                  <span>{opt.text}</span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              disabled={!selectedQuiz}
              onClick={() => setQuizChecked(true)}
              className="min-h-[40px] rounded-[4px] bg-[#F97316] px-4 py-2 text-[14px] font-medium text-[#0A0A0A] transition-colors hover:bg-[#FB923C] disabled:opacity-40"
            >
              Verify Answer
            </button>
            {quizChecked && (
              <p className="text-[14px] font-medium text-[#F97316]">
                {selectedQuiz === lesson.knowledgeCheck.correctId
                  ? `CORRECT — ${lesson.knowledgeCheck.explanation}`
                  : `Not quite — ${lesson.knowledgeCheck.explanation}`}
              </p>
            )}
          </div>
        </section>

        {/* Previous / Next Navigation */}
        <nav aria-label="Lesson navigation" className="flex flex-col justify-between gap-4 pt-2 sm:flex-row">
          {prevLesson ? (
            <Link
              href={`/${prevLesson.category}/${prevLesson.slug}`}
              className="group flex flex-col gap-1 rounded-[6px] border border-[#292929] bg-[#141414] px-5 py-4 transition-colors hover:border-[#737373] sm:w-1/2"
            >
              <span className="inline-flex items-center gap-1.5 text-[13px] text-[#737373]">
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous
              </span>
              <span className="text-[15px] font-medium text-[#F5F3EE] group-hover:text-[#F97316]">
                {prevLesson.title}
              </span>
            </Link>
          ) : (
            <Link
              href={`/${lesson.category}`}
              className="group flex flex-col gap-1 rounded-[6px] border border-[#292929] bg-[#141414] px-5 py-4 transition-colors hover:border-[#737373] sm:w-1/2"
            >
              <span className="inline-flex items-center gap-1.5 text-[13px] text-[#737373]">
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Catalog
              </span>
              <span className="text-[15px] font-medium text-[#F5F3EE] group-hover:text-[#F97316]">
                {CATEGORY_LABELS[lesson.category]}
              </span>
            </Link>
          )}

          {nextLesson && (
            <Link
              href={`/${nextLesson.category}/${nextLesson.slug}`}
              className="group flex flex-col items-end gap-1 rounded-[6px] border border-[#292929] bg-[#141414] px-5 py-4 text-right transition-colors hover:border-[#737373] sm:w-1/2"
            >
              <span className="inline-flex items-center gap-1.5 text-[13px] text-[#737373]">
                Next
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <span className="text-[15px] font-medium text-[#F5F3EE] group-hover:text-[#F97316]">
                {nextLesson.title}
              </span>
            </Link>
          )}
        </nav>
      </article>

      {/* Sticky Right Table of Contents */}
      <aside className="hidden w-60 shrink-0 xl:block">
        <div className="sticky top-24 space-y-8 border-l border-[#292929] pl-6">
          <div className="space-y-3">
            <p className="text-[13px] font-medium text-[#F5F3EE]">On this page</p>
            <nav className="space-y-2 text-[14px]">
              {tocItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="block truncate text-[#A3A3A3] transition-colors hover:text-[#F5F3EE]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="space-y-2 border-t border-[#292929] pt-6">
            <p className="text-[13px] font-medium text-[#F5F3EE]">Key concepts</p>
            <div className="flex flex-wrap gap-1.5 font-mono text-[12px] text-[#A3A3A3]">
              {lesson.keyConcepts.map((c) => (
                <span key={c} className="rounded-[4px] border border-[#292929] px-2 py-0.5">
                  {c}
                </span>
              ))}
            </div>
          </div>

          {lesson.relatedSlugs.length > 0 && (
            <div className="space-y-2 border-t border-[#292929] pt-6">
              <p className="text-[13px] font-medium text-[#F5F3EE]">Related lessons</p>
              <ul className="space-y-1.5 text-[14px] text-[#A3A3A3]">
                {lesson.relatedSlugs.map((r) => (
                  <li key={`${r.category}-${r.slug}`}>
                    <Link href={`/${r.category}/${r.slug}`} className="hover:text-[#F97316]">
                      {r.title} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

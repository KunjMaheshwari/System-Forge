import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { INTERVIEW_QUESTION_BANK } from "@/data/lessons";

export function generateStaticParams() {
  return INTERVIEW_QUESTION_BANK.map((q) => ({ slug: q.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const q = INTERVIEW_QUESTION_BANK.find((item) => item.slug === slug);
  if (!q) return { title: "Question Not Found — SystemForge" };
  return { title: `${q.title} — SystemForge`, description: q.explanation };
}

export default async function QuestionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const q = INTERVIEW_QUESTION_BANK.find((item) => item.slug === slug);
  if (!q) notFound();

  return (
    <main className="mx-auto w-full max-w-[780px] space-y-10 px-5 py-10 sm:px-10">
      <header className="space-y-4 border-b border-[#292929] pb-8">
        <Link
          href="/questions"
          className="inline-flex items-center gap-1.5 text-[14px] text-[#737373] hover:text-[#F5F3EE]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Question Bank</span>
        </Link>

        <h1 className="text-[32px] font-semibold leading-[1.2] tracking-[-0.025em] text-[#F5F3EE]">
          {q.title}
        </h1>

        <p className="text-[16px] leading-[27px] text-[#A3A3A3]">{q.explanation}</p>

        <div className="flex flex-wrap items-center gap-3 text-[14px] text-[#737373]">
          <span className="font-mono text-[#F97316]">{q.category}</span>
          <span>·</span>
          <span>{q.difficulty}</span>
        </div>
      </header>

      <section className="space-y-3 border-b border-[#292929] pb-8">
        <h2 className="text-[22px] font-medium text-[#F5F3EE]">Expected concepts</h2>
        <div className="flex flex-wrap gap-2">
          {q.expectedConcepts.map((c) => (
            <span
              key={c}
              className="rounded-[4px] border border-[#292929] bg-[#141414] px-3 py-1 font-mono text-[13px] text-[#F5F3EE]"
            >
              {c}
            </span>
          ))}
        </div>
      </section>

      <section className="space-y-3 border-b border-[#292929] pb-8">
        <h2 className="text-[22px] font-medium text-[#F5F3EE]">Structured example answer</h2>
        <ol className="list-decimal space-y-2.5 pl-5 text-[16px] leading-[27px] text-[#A3A3A3]">
          {q.exampleAnswer.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="space-y-3 border-b border-[#292929] pb-8">
        <h2 className="text-[22px] font-medium text-[#F5F3EE]">Common mistakes</h2>
        <ul className="list-disc space-y-2 pl-5 text-[15px] leading-[25px] text-[#A3A3A3]">
          {q.commonMistakes.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-[22px] font-medium text-[#F5F3EE]">Interviewer follow-up questions</h2>
        <ul className="list-disc space-y-2 pl-5 text-[15px] leading-[25px] text-[#A3A3A3]">
          {q.followUpQuestions.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </section>
    </main>
  );
}

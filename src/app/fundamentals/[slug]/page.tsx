import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FUNDAMENTAL_LESSONS, getAdjacentLessons, getLesson } from "@/data/lessons";
import { LessonLayout } from "@/components/LessonLayout";

export function generateStaticParams() {
  return FUNDAMENTAL_LESSONS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lesson = getLesson("fundamentals", slug);
  if (!lesson) return { title: "Lesson Not Found — SystemForge" };
  return { title: `${lesson.title} — SystemForge`, description: lesson.description };
}

export default async function FundamentalLessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lesson = getLesson("fundamentals", slug);
  if (!lesson) notFound();
  const { prev, next } = getAdjacentLessons("fundamentals", slug);

  return (
    <LessonLayout
      lesson={lesson}
      prevLesson={prev}
      nextLesson={next}
      interactiveLab={slug === "consistent-hashing" ? "consistent-hashing" : undefined}
    />
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PATTERN_LESSONS, getAdjacentLessons, getLesson } from "@/data/lessons";
import { LessonLayout } from "@/components/LessonLayout";

export function generateStaticParams() {
  return PATTERN_LESSONS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lesson = getLesson("patterns", slug);
  if (!lesson) return { title: "Pattern Not Found — SystemForge" };
  return { title: `${lesson.title} — SystemForge`, description: lesson.description };
}

export default async function PatternLessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lesson = getLesson("patterns", slug);
  if (!lesson) notFound();
  const { prev, next } = getAdjacentLessons("patterns", slug);
  return <LessonLayout lesson={lesson} prevLesson={prev} nextLesson={next} />;
}

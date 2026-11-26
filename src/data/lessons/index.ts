import type { Lesson, LessonCategory } from "@/types/lesson";
import { FUNDAMENTAL_LESSONS } from "./fundamentals";
import { HLD_LESSONS } from "./hld";
import { LLD_LESSONS } from "./lld";
import { PATTERN_LESSONS } from "./patterns";
import { INTERVIEW_QUESTION_BANK } from "./questions";
import { COMPANY_GUIDES } from "./companies";

export {
  FUNDAMENTAL_LESSONS,
  HLD_LESSONS,
  LLD_LESSONS,
  PATTERN_LESSONS,
  INTERVIEW_QUESTION_BANK,
  COMPANY_GUIDES,
};

export const ALL_LESSONS: Lesson[] = [
  ...FUNDAMENTAL_LESSONS,
  ...HLD_LESSONS,
  ...LLD_LESSONS,
  ...PATTERN_LESSONS,
];

export function getLessonsByCategory(category: LessonCategory): Lesson[] {
  switch (category) {
    case "fundamentals":
      return FUNDAMENTAL_LESSONS;
    case "hld":
      return HLD_LESSONS;
    case "lld":
      return LLD_LESSONS;
    case "patterns":
      return PATTERN_LESSONS;
  }
}

export function getLesson(category: LessonCategory, slug: string): Lesson | undefined {
  return getLessonsByCategory(category).find((l) => l.slug === slug);
}

export function getAdjacentLessons(category: LessonCategory, slug: string): {
  prev?: Lesson;
  next?: Lesson;
} {
  const list = getLessonsByCategory(category);
  const idx = list.findIndex((l) => l.slug === slug);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? list[idx - 1] : undefined,
    next: idx < list.length - 1 ? list[idx + 1] : undefined,
  };
}

export const CURRICULUM_COUNTS = {
  fundamentals: FUNDAMENTAL_LESSONS.length,
  hld: HLD_LESSONS.length,
  lld: LLD_LESSONS.length,
  patterns: PATTERN_LESSONS.length,
  questions: INTERVIEW_QUESTION_BANK.length,
  companies: COMPANY_GUIDES.length,
  totalLessons: ALL_LESSONS.length,
};

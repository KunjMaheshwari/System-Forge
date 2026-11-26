export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export type LessonCategory =
  | "fundamentals"
  | "hld"
  | "lld"
  | "patterns";

export interface LessonSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  diagram?: string;
}

export interface ComparisonTableData {
  headers: string[];
  rows: string[][];
}

export interface CodeBlockData {
  filename: string;
  runtime: string;
  code: string;
  annotations: { lines: string; explanation: string }[];
}

export interface KnowledgeCheckData {
  question: string;
  options: { id: string; text: string }[];
  correctId: string;
  explanation: string;
}

export interface Lesson {
  id: string;
  slug: string;
  category: LessonCategory;
  module: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  learningObjectives: string[];
  prerequisites: string[];
  realWorldAnalogy: string;
  sections: LessonSection[];
  comparisonTable?: ComparisonTableData;
  codeExample?: CodeBlockData;
  complexity?: { operation: string; time: string; space: string; notes: string }[];
  advantages: string[];
  disadvantages: string[];
  commonMistakes: string[];
  interviewQuestions: { question: string; keyPoints: string }[];
  knowledgeCheck: KnowledgeCheckData;
  keyConcepts: string[];
  relatedSlugs: { category: LessonCategory; slug: string; title: string }[];
}

export interface InterviewQuestionItem {
  id: string;
  slug: string;
  title: string;
  category:
    | "HLD"
    | "LLD"
    | "Distributed Systems"
    | "Databases"
    | "Networking"
    | "Caching"
    | "Java"
    | "Design Patterns"
    | "Architecture Trade-offs";
  difficulty: Difficulty;
  expectedConcepts: string[];
  explanation: string;
  exampleAnswer: string[];
  commonMistakes: string[];
  followUpQuestions: string[];
}

export interface CompanyGuide {
  slug: string;
  name: string;
  targetLevels: string;
  overview: string;
  focusTopics: string[];
  evaluationCriteria: string[];
  communityReportedPrompts: { title: string; focus: string; linkedRoute?: string }[];
  commonFollowUps: string[];
  preparationGuidance: string[];
}

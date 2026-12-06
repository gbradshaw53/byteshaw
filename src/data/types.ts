export type StageId = 'ks3' | 'gcse' | 'alevel';
export type CodeLang = 'python' | 'csharp' | 'pseudo';

export interface Stage {
  id: StageId;
  tabLabel: string;
  image: string;
  imageAlt: string;
  ages: string;
  years: string;
  title: string;
  blurb: string;
  tags: string[];
}

export interface Topic {
  code: string;
  title: string;
  description: string;
  size?: string;
  level: string;
}

export interface StageTopics {
  title: string;
  subtitle: string;
  topics: Topic[];
}

export interface QuizQuestion {
  question: string;
  /** Text inside the question shown in monospace, e.g. a binary number. */
  highlight?: string;
  options: string[];
  correctIndex: number;
  correctFeedback: string;
  wrongFeedback: string;
}

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  badge: string;
  quiz: QuizQuestion;
}

export interface CodeSample {
  label: string;
  fileName: string;
  code: string;
  output: string;
}

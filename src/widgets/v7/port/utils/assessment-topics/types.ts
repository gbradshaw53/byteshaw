/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface McqTemplate {
  question: string;
  correctOption: string;
  distractors: string[];
  explanation: string;
  codeSnippet?: string;
  imageUrl?: string;
}

export interface TextTemplate {
  question: string;
  placeholder: string;
  sampleAnswer: string;
  codeSnippet?: string;
  imageUrl?: string;
}

export interface DragDropTemplate {
  instruction: string;
  zones: [string, string];
  items: Array<{ text: string; correctZone: string; codeSnippet?: string; imageUrl?: string }>;
  zoneExplanations?: Record<string, string>;
}

export interface MatchTemplate {
  instruction: string;
  pairs: Array<{ keyword: string; definition: string }>;
}

export interface TopicPool {
  name: string;
  mcqs: McqTemplate[];
  texts: TextTemplate[];
  dragDrops: DragDropTemplate[];
  matchers: MatchTemplate[];
}

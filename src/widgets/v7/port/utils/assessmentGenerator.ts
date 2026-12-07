/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TOPIC_POOLS, TopicPool } from './assessment-topics';

interface GeneratedMcqQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  codeSnippet?: string;
  imageUrl?: string;
}

interface GeneratedTextQuestion {
  id: string;
  question: string;
  placeholder: string;
  sampleAnswer: string;
  codeSnippet?: string;
  imageUrl?: string;
}

// Utility function to shuffle an array randomly (Fisher-Yates)
export function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Helper function to pick a pool based on prompt string
function getPoolForPrompt(prompt: string): TopicPool {
  const lower = (prompt || "").toLowerCase();
  if (lower.includes("scratch") || lower.includes("sprite") || lower.includes("block")) {
    return TOPIC_POOLS.scratch;
  }
  if (lower.includes("python") || lower.includes("coding") || lower.includes("variable") || lower.includes("loop") || lower.includes("algorithm") || lower.includes("sort") || lower.includes("search")) {
    return TOPIC_POOLS.python;
  }
  if (lower.includes("binary") || lower.includes("data rep") || lower.includes("hex") || lower.includes("compress") || lower.includes("ascii") || lower.includes("pixel") || lower.includes("denary") || lower.includes("bitmap")) {
    return TOPIC_POOLS.binary;
  }
  if (lower.includes("cyber") || lower.includes("security") || lower.includes("phish") || lower.includes("malware") || lower.includes("password") || lower.includes("safety")) {
    return TOPIC_POOLS.cybersecurity;
  }
  if (lower.includes("network") || lower.includes("internet") || lower.includes("lan") || lower.includes("wan") || lower.includes("ip") || lower.includes("dns") || lower.includes("protocol") || lower.includes("topolog")) {
    return TOPIC_POOLS.networks;
  }
  if (lower.includes("hardware") || lower.includes("cpu") || lower.includes("ram") || lower.includes("rom") || lower.includes("register") || lower.includes("fde") || lower.includes("von neumann") || lower.includes("architecture") || lower.includes("storage") || lower.includes("memory")) {
    return TOPIC_POOLS.hardware;
  }
  if (lower.includes("database") || lower.includes("sql") || lower.includes("table") || lower.includes("primary key") || lower.includes("foreign key") || lower.includes("relational")) {
    return TOPIC_POOLS.databases;
  }
  if (lower.includes("logic gate") || lower.includes("boolean") || lower.includes(" and gate") || lower.includes(" or gate") || lower.includes("not gate") || lower.includes("truth table")) {
    return TOPIC_POOLS.logic;
  }
  if (lower.includes("computational thinking") || lower.includes("decomposition") || lower.includes("abstraction") || lower.includes("pattern recognition") || lower.includes("flowchart") || lower.includes("pseudocode") || lower.includes("problem solving") || lower.includes("problem-solving")) {
    return TOPIC_POOLS.computational_thinking;
  }
  return TOPIC_POOLS.general;
}

/**
 * Generates dynamic, varied, non-deterministic assessment content locally.
 * Guarantees that consecutive calls (even for the same topic prompt) yield new, fresh questions.
 */
export function getLocalAssessment(
  prompt: string = '',
  yearGroup: string = 'Year 7',
  numMcqs: number = 3,
  numTexts: number = 2
) {
  const cleanPrompt = (prompt || '').trim();
  const topicPool = getPoolForPrompt(cleanPrompt);

  let displayTopic = topicPool.name;
  if (cleanPrompt && cleanPrompt.length < 40 && !cleanPrompt.toLowerCase().includes("generate")) {
    displayTopic = cleanPrompt;
  }

  const reqMcqsCount = Math.max(1, Number(numMcqs) || 3);
  const reqTextsCount = Math.max(1, Number(numTexts) || 2);

  // 1. Generate Multiple Choice Questions dynamically
  const shuffledMcqTemplates = shuffleArray(topicPool.mcqs);
  const mcqQuestions: GeneratedMcqQuestion[] = [];

  for (let i = 0; i < reqMcqsCount; i++) {
    const template = shuffledMcqTemplates[i % shuffledMcqTemplates.length];

    // Shuffle options so correct answer position is random (0, 1, 2, or 3)
    const options = shuffleArray([
      template.correctOption,
      ...shuffleArray(template.distractors).slice(0, 3)
    ]);
    const correctAnswer = options.indexOf(template.correctOption);

    const questionId = `mcq_${Date.now()}_${i + 1}_${Math.random().toString(36).substring(2, 7)}`;

    mcqQuestions.push({
      id: questionId,
      question: template.question,
      options,
      correctAnswer,
      explanation: template.explanation,
      codeSnippet: template.codeSnippet,
      imageUrl: template.imageUrl
    });
  }

  // 2. Generate Written Text Questions dynamically
  const shuffledTextTemplates = shuffleArray(topicPool.texts);
  const textQuestions: GeneratedTextQuestion[] = [];

  for (let i = 0; i < reqTextsCount; i++) {
    const template = shuffledTextTemplates[i % shuffledTextTemplates.length];
    const questionId = `text_${Date.now()}_${i + 1}_${Math.random().toString(36).substring(2, 7)}`;

    textQuestions.push({
      id: questionId,
      question: template.question,
      placeholder: template.placeholder,
      sampleAnswer: template.sampleAnswer,
      codeSnippet: template.codeSnippet,
      imageUrl: template.imageUrl
    });
  }

  // 3. Generate Drag & Drop Question dynamically
  const chosenDragDrop = shuffleArray(topicPool.dragDrops)[0];
  const dragDropQuestions = [
    {
      id: `dd_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      instruction: chosenDragDrop.instruction,
      zones: chosenDragDrop.zones,
      zoneExplanations: chosenDragDrop.zoneExplanations,
      // DragDropTemplate has no top-level imageUrl/codeSnippet of its own
      // (only per-item, below) — no topic pool ever sets either, so these
      // (chosenDragDrop as any) reads were always undefined at runtime.
      items: shuffleArray(chosenDragDrop.items).map((item, idx) => ({
        id: `dd_item_${Date.now()}_${idx + 1}_${Math.random().toString(36).substring(2, 5)}`,
        text: item.text,
        correctZone: item.correctZone,
        imageUrl: item.imageUrl,
        codeSnippet: item.codeSnippet
      }))
    }
  ];

  // 4. Generate Keyword Matching Question dynamically
  const chosenMatcher = shuffleArray(topicPool.matchers)[0];
  const matchQuestions = [
    {
      id: `match_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      instruction: chosenMatcher.instruction,
      pairs: shuffleArray(chosenMatcher.pairs).map((pair, idx) => ({
        id: `pair_${Date.now()}_${idx + 1}_${Math.random().toString(36).substring(2, 5)}`,
        keyword: pair.keyword,
        definition: pair.definition
      }))
    }
  ];

  return {
    title: `${displayTopic} Assessment`,
    mcqQuestions,
    textQuestions,
    youtubeQuestions: [],
    dragDropQuestions,
    matchQuestions
  };
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PY_BASICS_WEEKS, PyBasicsItem } from './pyBasicsContent';

/** The ideas Python Basics teaches, in teaching order. Each exercise belongs
 *  to one, so a teacher can see which ideas a pupil has practised. */
export const PY_CONCEPTS = [
  { id: 'output', name: 'Variables & output', week: 1 },
  { id: 'input', name: 'Input & data types', week: 1 },
  { id: 'arith', name: 'Arithmetic (incl. // and %)', week: 1 },
  { id: 'selection', name: 'Selection (if / elif / else)', week: 2 },
  { id: 'logic', name: 'Comparisons & logic (and / or)', week: 2 },
  { id: 'strings', name: 'Working with text', week: 2 },
  { id: 'for', name: 'for loops & range()', week: 3 },
  { id: 'while', name: 'while loops', week: 3 },
  { id: 'lists', name: 'Lists', week: 3 },
  { id: 'functions', name: 'Functions & parameters', week: 4 },
  { id: 'return', name: 'Return values', week: 4 },
  { id: 'debug', name: 'Debugging (Fix the bug)', week: 0 },
] as const;
export type ConceptId = (typeof PY_CONCEPTS)[number]['id'];

const MAP: Record<string, ConceptId> = {
  w1_ex1: 'output', w1_ex10: 'output', w1_bonus1: 'output',
  w1_ex2: 'input', w1_ex3: 'input', w1_ex9: 'input',
  w1_ex4: 'arith', w1_ex6: 'arith', w1_ex7: 'arith', w1_ex8: 'arith', w1_ex12: 'arith', w1_bonus2: 'arith', w1_bonus3: 'arith', w1_ext1: 'arith', w1_ext2: 'arith',
  w2_ex1: 'selection', w2_ex2: 'selection', w2_ex6: 'selection', w2_ex9: 'selection', w2_bonus1: 'selection', w2_bonus2: 'selection',
  w2_ex4: 'logic', w2_ex12: 'logic', w2_ext2: 'logic',
  w2_ex3: 'strings', w2_ex7: 'strings', w2_ex8: 'strings', w2_ex10: 'strings', w2_bonus3: 'strings', w2_ext1: 'strings',
  w3_ex1: 'for', w3_ex2: 'for', w3_ex6: 'for', w3_ex8: 'for', w3_ex9: 'for', w3_ex10: 'for', w3_bonus3: 'for', w3_ext1: 'for',
  w3_ex7: 'while', w3_bonus1: 'while',
  w3_ex3: 'lists', w3_ex4: 'lists', w3_ex12: 'lists', w3_bonus2: 'lists', w3_ext2: 'lists',
  w4_ex1: 'functions', w4_ex2: 'functions', w4_ex6: 'functions', w4_ex8: 'functions', w4_ex12: 'functions', w4_bonus1: 'functions', w4_bonus2: 'functions', w4_ext1: 'functions',
  w4_ex3: 'return', w4_ex4: 'return', w4_ex7: 'return', w4_ex9: 'return', w4_ex10: 'return', w4_bonus3: 'return', w4_ext2: 'return',
};

/** Every "Fix the bug" exercise counts towards Debugging. */
export function conceptOf(item: PyBasicsItem, weekNumber: number): ConceptId {
  if (item.title.includes('Fix the Bug')) return 'debug';
  return MAP[item.id] || (['output', 'selection', 'for', 'functions'][weekNumber - 1] as ConceptId);
}

export interface ConceptScore { id: ConceptId; name: string; done: number; total: number; doneTitles: string[]; todoTitles: string[] }

/** For each concept, how many of its exercises the pupil has passed. */
export function conceptScores(completed: Set<string>): ConceptScore[] {
  const scores = new Map<ConceptId, ConceptScore>(PY_CONCEPTS.map((c) => [c.id, { id: c.id, name: c.name, done: 0, total: 0, doneTitles: [], todoTitles: [] }]));
  for (const w of PY_BASICS_WEEKS) for (const item of w.items) {
    if (item.type === 'lesson') continue;
    const s = scores.get(conceptOf(item, w.weekNumber))!;
    s.total++;
    if (completed.has(item.id)) { s.done++; s.doneTitles.push(item.title); } else s.todoTitles.push(item.title);
  }
  return [...scores.values()].filter((s) => s.total > 0);
}

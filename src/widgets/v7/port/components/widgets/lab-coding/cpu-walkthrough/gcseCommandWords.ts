/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// GCSE exam "command words" — a student can know the Computer Science
// content perfectly and still lose marks because they didn't understand
// what the QUESTION was actually asking them to DO (e.g. writing a plain
// description when the question said "Explain", which needs reasons/
// cause-and-effect, not just what happens). This trips up EAL students in
// particular, independently of whether they know the subject content —
// the word itself is the barrier, not the Computer Science. `meaning` is
// written for a student new to English exam phrasing: what kind of answer
// this word actually requires, not a dictionary definition.
export interface GcseCommandWord {
  word: string;
  zh: string; // Simplified Chinese
  meaning: string;
}

export const GCSE_COMMAND_WORDS: GcseCommandWord[] = [
  { word: 'Describe', zh: '描述', meaning: 'Say WHAT happens, in order. You do NOT need to give reasons why.' },
  { word: 'Explain', zh: '解释', meaning: 'Give REASONS — say WHY or HOW something happens, not just what happens.' },
  { word: 'State', zh: '指出 / 说明', meaning: 'Give a short, direct fact. No detail or reasoning needed.' },
  { word: 'Identify', zh: '找出 / 识别', meaning: 'Pick out or name the correct thing from what you are given.' },
  { word: 'Give', zh: '给出', meaning: 'Provide an example or a short piece of information.' },
  { word: 'Justify', zh: '证明理由', meaning: 'Support your answer with a reason or evidence — say WHY it is correct.' },
  { word: 'Compare', zh: '比较', meaning: 'Say how two things are similar AND how they are different.' },
  { word: 'Outline', zh: '概述', meaning: 'Give the main points briefly — not full detail.' },
  { word: 'Discuss', zh: '讨论', meaning: 'Consider different sides or viewpoints, not just one answer.' },
  { word: 'Using', zh: '运用', meaning: 'You MUST refer to the specific example given in the question in your answer.' },
];

// Matches a command word only as a whole word (not inside another word),
// case-insensitive — "Using" should match "Using the MAR..." but this list
// is short enough that false positives inside normal sentences are
// vanishingly unlikely in practice.
export function findCommandWords(text: string): GcseCommandWord[] {
  return GCSE_COMMAND_WORDS.filter((c) => new RegExp(`\\b${c.word}\\b`, 'i').test(text));
}

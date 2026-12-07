/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PrepCodingData, PrepCodingQuestion, PrepDifficulty } from '../../../../typesPrepCoding';

// JSON import/export for Prep Coding tasks. Accepts either a full widget
// ({ title, instructions, questions, settings }) or just an array of
// questions, and is forgiving about field names a teacher (or another AI
// tool) might use: "task"/"question" for prompt, "marks" for maxMarks,
// "starter" for starterCode, "solution"/"answer" for modelAnswer.

export interface PrepImport {
  title?: string;
  instructions?: string;
  questions: PrepCodingQuestion[];
  settings?: PrepCodingData['settings'];
  warnings: string[];
}

// A list of lines (some AI tools send code that way) becomes one block of text.
const str = (v: unknown): string => (typeof v === 'string' ? v : Array.isArray(v) ? v.map(str).join(NL) : v == null ? '' : String(v));
const pick = (o: any, ...keys: string[]) => { for (const k of keys) if (o?.[k] != null && o[k] !== '') return o[k]; return undefined; };

function toQuestion(raw: any, i: number, warnings: string[]): PrepCodingQuestion | null {
  if (typeof raw === 'string') raw = { prompt: raw };
  if (!raw || typeof raw !== 'object') { warnings.push(`Item ${i + 1} isn't a question, so it was skipped.`); return null; }
  const prompt = str(pick(raw, 'prompt', 'task', 'question', 'description', 'text')).trim();
  if (!prompt) { warnings.push(`Question ${i + 1} has no task text ("prompt"), so it was skipped.`); return null; }
  const marks = Math.round(Number(pick(raw, 'maxMarks', 'marks', 'max', 'points')));
  if (!(marks >= 1)) warnings.push(`Question ${i + 1} had no valid marks, so it's worth 3.`);
  const diff = str(raw.difficulty).toLowerCase();
  return {
    id: `prep-q-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
    title: str(pick(raw, 'title', 'name', 'heading')).slice(0, 120) || undefined,
    prompt: prompt.slice(0, 6000),
    starterCode: str(pick(raw, 'starterCode', 'starter', 'starter_code', 'template')) || undefined,
    markScheme: str(pick(raw, 'markScheme', 'mark_scheme', 'rubric', 'criteria')) || undefined,
    maxMarks: marks >= 1 ? Math.min(50, marks) : 3,
    difficulty: (['easy', 'medium', 'hard'] as PrepDifficulty[]).includes(diff as PrepDifficulty) ? (diff as PrepDifficulty) : undefined,
    hint: str(pick(raw, 'hint', 'hints', 'tip')) || undefined,
    modelAnswer: str(pick(raw, 'modelAnswer', 'model_answer', 'model answer', 'modelSolution', 'model_solution', 'solution', 'sampleAnswer', 'exampleAnswer', 'answerCode', 'answer')) || undefined,
  };
}

const NL = String.fromCharCode(10);
const BACKSLASH = String.fromCharCode(92);

/** Fixes what chatbots usually get wrong when pasting JSON with code in it:
 *  ```json fences or chat text around it, real line breaks/tabs typed
 *  inside a string (instead of the escaped form), and curly "smart"
 *  quotes used as JSON quotes. */
export function repairJsonText(text: string): string {
  let t = text.trim().replace(/^```[a-z]*\s*/i, '').replace(/\s*```\s*$/, '');
  const start = t.search(/[[{]/);
  const end = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']'));
  if (start >= 0 && end > start) t = t.slice(start, end + 1);
  let out = '';
  let inStr = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (inStr) {
      if (c === BACKSLASH) { out += c + (t[i + 1] ?? ''); i++; continue; }
      if (c === '"') inStr = false;
      out += c === NL ? BACKSLASH + 'n' : c === '\r' ? '' : c === '\t' ? '    ' : c;
    } else {
      if (c === '"' || c === '“' || c === '”') { inStr = true; out += '"'; continue; }
      out += c;
    }
  }
  return out;
}

/** Parses pasted/uploaded JSON. Throws a teacher-readable message if it can't be used at all. */
export function parsePrepJson(text: string): PrepImport {
  let data: any;
  try { data = JSON.parse(text); } catch (first) {
    try { data = JSON.parse(repairJsonText(text)); } catch {
      throw new Error(`That isn't valid JSON (${first instanceof Error ? first.message : 'parse error'}). Check for missing commas or quotes.`);
    }
  }
  const warnings: string[] = [];
  const list = Array.isArray(data) ? data : Array.isArray(data?.questions) ? data.questions : Array.isArray(data?.tasks) ? data.tasks : null;
  if (!list) throw new Error('No questions found. Use a list of questions, or an object with a "questions" list.');
  const questions = list.map((q: unknown, i: number) => toQuestion(q, i, warnings)).filter(Boolean) as PrepCodingQuestion[];
  if (questions.length === 0) throw new Error('None of the questions could be read. Each needs at least a "prompt".');
  return {
    title: Array.isArray(data) ? undefined : str(data.title).slice(0, 200) || undefined,
    instructions: Array.isArray(data) ? undefined : str(data.instructions) || undefined,
    settings: !Array.isArray(data) && data.settings && typeof data.settings === 'object' ? data.settings : undefined,
    questions,
    warnings,
  };
}

/** The widget as JSON (ids dropped, so a re-import makes fresh ones). */
export function exportPrepJson(data: PrepCodingData): string {
  return JSON.stringify({
    title: data.title,
    instructions: data.instructions || '',
    settings: data.settings || {},
    questions: data.questions.map(({ id: _id, ...q }) => q),
  }, null, 2);
}

export const PREP_JSON_TEMPLATE = JSON.stringify({
  title: 'Python prep: loops',
  instructions: 'Answer **every** question. Run your code in your head before you submit!',
  questions: [
    {
      title: 'Countdown',
      difficulty: 'easy',
      prompt: 'Write a program that counts down from **10** to **1** using a `for` loop, then prints `Lift off!`.',
      starterCode: '# Your code here\n',
      hint: 'Look at `range(start, stop, step)`: the step can be negative.',
      markScheme: '1 mark: uses a for loop. 1 mark: counts 10 down to 1. 1 mark: prints Lift off! after the loop.',
      modelAnswer: 'for i in range(10, 0, -1):\n    print(i)\nprint("Lift off!")',
      maxMarks: 3,
    },
  ],
}, null, 2);

export function downloadText(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

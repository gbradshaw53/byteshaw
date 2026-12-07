/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getFreshIdToken } from '../../../../utils/firebaseClient';
import { checkOutputMatches, checkCodeMatches } from './sandboxUtils';

export interface SandboxJudgement {
  passed: boolean;
  outputPassed: boolean;
  codePassed: boolean;
  /** AI's comment to the student (absent when the quick check decided). */
  feedback?: string;
}

const NO_OUTPUT = '(Your code executed but produced no print output)';

/** Clear pass on the teacher's pattern: the output CONTAINS the expected
    text/pattern (not the looser "expected contains output" that let a
    one-letter print pass "Hello world"). */
function strictOutputMatch(actual: string, expected: string): boolean {
  try {
    if (new RegExp(expected.trim(), 'i').test(actual.trim())) return true;
  } catch { /* not a valid pattern: compare as text */ }
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').replace(/[.,\/#!$%\^&\*;:{}=\-_`~()'"?]/g, '').trim();
  const e = norm(expected);
  return !!e && norm(actual).includes(e);
}

/**
 * Marks a sandbox challenge. A clear match on the teacher's patterns passes
 * straight away (no AI call). Anything else - different wording, a pattern
 * that's too fussy - goes to the AI, which judges whether the task was
 * really done. If the AI can't be reached, the old pattern check decides.
 */
export async function judgeSandboxAnswer(opts: {
  language: string;
  exercise: { title?: string; instructions?: string; expectedOutput?: string; expectedCode?: string; solution?: string };
  code: string;
  output: string;
}): Promise<SandboxJudgement> {
  const { expectedOutput, expectedCode } = opts.exercise;
  const quickOutput = !expectedOutput || strictOutputMatch(opts.output, expectedOutput);
  const quickCode = !expectedCode || checkCodeMatches(opts.code, expectedCode);
  if (quickOutput && quickCode) return { passed: true, outputPassed: true, codePassed: true };

  const legacy = (): SandboxJudgement => {
    const outputPassed = !expectedOutput || checkOutputMatches(opts.output, expectedOutput);
    const codePassed = !expectedCode || checkCodeMatches(opts.code, expectedCode);
    return { passed: outputPassed && codePassed, outputPassed, codePassed };
  };

  // Nothing printed: no need to ask the AI.
  if (!opts.output.trim() || opts.output.trim() === NO_OUTPUT) return legacy();

  try {
    const token = await getFreshIdToken();
    const res = await fetch('/api/ai/check-sandbox-answer', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-school-id': localStorage.getItem('cs_school_id') || 'default-school',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        language: opts.language,
        title: opts.exercise.title,
        instructions: opts.exercise.instructions,
        expectedOutput,
        expectedCode,
        solution: opts.exercise.solution,
        studentCode: opts.code,
        output: opts.output,
      }),
    });
    if (!res.ok) return legacy();
    const r = await res.json();
    if (typeof r?.passed !== 'boolean') return legacy();
    return {
      passed: r.passed,
      outputPassed: r.passed || (!expectedOutput ? true : !!r.outputOk),
      codePassed: r.passed || (!expectedCode ? true : !!r.codeOk),
      feedback: typeof r.feedback === 'string' ? r.feedback : undefined,
    };
  } catch {
    return legacy();
  }
}

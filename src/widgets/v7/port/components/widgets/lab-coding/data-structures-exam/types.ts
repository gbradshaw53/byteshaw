/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DsExamQuestion {
  id: string;
  topic: 'Stacks' | 'Queues' | 'Linked Lists' | 'Trees' | 'Tree Traversal' | 'Hash Tables' | 'Graphs';
  marks: number;
  question: string;
  /** The technique for THIS TYPE of question, broken into the steps a
   * good answer works through — revealed one at a time via "Step Through
   * the Technique" rather than shown all at once, so a student has to
   * actually engage with each step (what to say, in what order) rather
   * than skim a wall of text and go straight to writing. Deliberately
   * teaches the STRUCTURE of a strong answer, not the final wording — the
   * model answer below is what wording actually looks like once you've
   * followed it. */
  steps: string[];
  /** Sent to /api/grade-written-response as the mark-scheme criteria the
   * AI compares a student's own answer against — see aiGradingRoutes.ts.
   * Also revealed to the student on request, after (or instead of)
   * attempting their own answer. */
  modelAnswer: string;
  /** AQA-style pseudocode for the algorithm being described — exam mark
   * schemes for these question types generally expect (or at minimum
   * reward) an actual algorithm, not just prose, so the model answer
   * alone was never really showing the full picture of what a top-mark
   * response looks like. */
  pseudocode: string;
  /** Which hand-built illustration (see DsDiagram.tsx) matches this
   * question's own worked example — one component per topic, not a
   * generic image, since a stack push/pop trace and a BST insertion look
   * nothing alike and a single reusable diagram couldn't honestly
   * represent both. */
  diagram: 'stack' | 'queue' | 'linkedList' | 'tree' | 'traversal' | 'hashTable';
}

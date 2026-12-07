/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// "Export 30-Minute Task Set to OneNote" — a fixed, hand-picked run of tasks
// from FLOWGORITHM_TASKS (the same bank FlowgorithmInstructionsModal.tsx's
// "Suggested Classroom Task" shuffles through), sized and ordered for a
// single Year 10 GCSE lesson slot rather than one random pick at a time.
// Copies as rich HTML via the same writeOneNoteClipboard plumbing every
// other "Copy for OneNote" button in this app uses (Scheme of Work, Q&A,
// the GCSE Python unit worksheet), so paste into OneNote/Word/Outlook/Teams
// preserves the layout.
//
// Spacing note: learned the hard way on the Python worksheet — OneNote's
// paste sanitiser strips margin/height set via table/td CSS, so gaps
// between tasks use real block-height <div> spacers, never table margin.
import { FLOWGORITHM_TASKS, FlowgorithmTask, FlowgorithmTaskDifficulty } from './flowgorithmTasks';
import { writeOneNoteClipboard, escapeHtml } from '../../../../utils/oneNoteClipboard';

const DIFFICULTY_COLORS: Record<FlowgorithmTaskDifficulty, { bg: string; text: string }> = {
  Beginner: { bg: '#d1fae5', text: '#065f46' },
  Intermediate: { bg: '#fef3c7', text: '#92400e' },
  Advanced: { bg: '#fee2e2', text: '#991b1b' },
};

interface TaskSetEntry {
  title: string;
  minutes: number;
  extension?: boolean;
}

/** A ~30-minute run for Year 10 GCSE: a quick warm-up, two build-up tasks
 * introducing loops and combined loop+selection, then an optional
 * extension for early finishers. Referenced by title against
 * FLOWGORITHM_TASKS rather than duplicating the description text, so it
 * always matches whatever that bank currently says. */
const DEFAULT_TASK_SET: TaskSetEntry[] = [
  { title: 'Even or Odd Checker', minutes: 5 },
  { title: 'Simple Calculator', minutes: 7 },
  { title: 'Times Table Generator', minutes: 8 },
  { title: 'FizzBuzz', minutes: 10 },
  { title: 'Grade Classifier', minutes: 10, extension: true },
];

function resolveTaskSet(entries: TaskSetEntry[]): (FlowgorithmTask & TaskSetEntry)[] {
  return entries
    .map((entry) => {
      const task = FLOWGORITHM_TASKS.find((t) => t.title === entry.title);
      return task ? { ...task, ...entry } : null;
    })
    .filter((t): t is FlowgorithmTask & TaskSetEntry => t !== null);
}

function spacerHtml(px: number): string {
  return `<div style="height: ${px}px; line-height: ${px}px; font-size: 1px;">&nbsp;</div>`;
}

function taskCardHtml(task: FlowgorithmTask & TaskSetEntry, number: number): string {
  const color = DIFFICULTY_COLORS[task.difficulty];
  return `
    <div style="border: 2px solid ${task.extension ? '#c4b5fd' : '#cbd5e1'}; border-radius: 10px; overflow: hidden;">
      <table style="width: 100%; border-collapse: collapse; background-color: ${task.extension ? '#4c1d95' : '#1e293b'};" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="padding: 10px 16px; color: #ffffff; font-size: 14px; font-weight: 800;">
            ${task.extension ? '&#11088; Extension &mdash; ' : `Task ${number}: `}${escapeHtml(task.title)}
          </td>
          <td style="padding: 10px 16px; text-align: right; white-space: nowrap;">
            <span style="background-color: ${color.bg}; color: ${color.text}; padding: 3px 10px; border-radius: 999px; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">${task.difficulty}</span>
            <span style="margin-left: 6px; background-color: #f1f5f9; color: #334155; padding: 3px 10px; border-radius: 999px; font-size: 10px; font-weight: 800;">~${task.minutes} mins</span>
          </td>
        </tr>
      </table>
      <div style="padding: 16px; background-color: #ffffff;">
        <p style="margin: 0 0 10px 0; font-size: 13px; color: #1e293b; line-height: 1.6;">${escapeHtml(task.description)}</p>
        <div style="margin-bottom: 12px;">
          <span style="font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-right: 6px;">Shapes You'll Need:</span>
          ${task.constructs.map((c) => `<span style="display: inline-block; background-color: #eef2ff; color: #4338ca; padding: 2px 9px; border-radius: 999px; font-size: 10px; font-weight: 700; margin: 2px 3px 0 0;">${escapeHtml(c)}</span>`).join(' ')}
        </div>
        <div style="font-size: 10px; font-weight: 800; color: #4f46e5; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Plan / Notes</div>
        <div style="border: 2px dashed #a5b4fc; background-color: #eef2ff; border-radius: 8px; padding: 10px 12px; font-size: 12px; color: #1e293b;">
          <br/><br/><br/>
        </div>
      </div>
    </div>
  `;
}

/** Builds the rich-HTML worksheet for a fixed ~30-minute Flowgorithm task
 * set (defaults to DEFAULT_TASK_SET; pass a custom list to build a
 * different run from the same task bank). */
export function buildFlowgorithmTaskSetHtml(entries: TaskSetEntry[] = DEFAULT_TASK_SET): string {
  const tasks = resolveTaskSet(entries);
  const totalMinutes = tasks.filter((t) => !t.extension).reduce((sum, t) => sum + t.minutes, 0);

  return `
    <div style="font-family: 'Segoe UI', Calibri, Arial, sans-serif; color: #0f172a; padding: 8px; max-width: 900px; line-height: 1.6;">
      <div style="border-bottom: 4px solid #1e293b; padding-bottom: 14px; margin-bottom: 20px;">
        <div style="font-size: 10px; font-weight: 800; color: #4f46e5; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;">Year 10 GCSE Computer Science &mdash; Flowgorithm</div>
        <h1 style="font-size: 24px; font-weight: 800; color: #0f172a; margin: 0;">Flowchart Building Task Set</h1>
        <p style="font-size: 12px; color: #64748b; margin: 4px 0 0 0; font-weight: 600;">Approx. ${totalMinutes} minutes, plus an extension task if you finish early</p>
      </div>
      <p style="font-size: 12px; color: #475569; margin: 0 0 20px 0;">
        Build each flowchart in Flowgorithm, one task at a time. Use the "Shapes You'll Need" hints if you get stuck, and jot your plan in the notes box before you start building.
      </p>
      ${tasks.map((task, i) => taskCardHtml(task, i + 1) + spacerHtml(28)).join('')}
    </div>
  `;
}

function buildFlowgorithmTaskSetPlainText(entries: TaskSetEntry[] = DEFAULT_TASK_SET): string {
  const tasks = resolveTaskSet(entries);
  const totalMinutes = tasks.filter((t) => !t.extension).reduce((sum, t) => sum + t.minutes, 0);
  const lines: string[] = [];
  lines.push('YEAR 10 GCSE COMPUTER SCIENCE — FLOWGORITHM TASK SET');
  lines.push(`Approx. ${totalMinutes} minutes, plus an extension task if you finish early`);
  lines.push('');
  tasks.forEach((task, i) => {
    lines.push('========================================');
    lines.push(`${task.extension ? 'EXTENSION — ' : `Task ${i + 1}: `}${task.title} [${task.difficulty}, ~${task.minutes} mins]`);
    lines.push('');
    lines.push(task.description);
    lines.push(`Shapes you'll need: ${task.constructs.join(', ')}`);
    lines.push('');
    lines.push('Plan / Notes:');
    lines.push('');
    lines.push('');
  });
  return lines.join('\n');
}

/** Copies the ~30-minute Flowgorithm task set to the clipboard as rich HTML
 * (paste directly into OneNote, Word, Outlook, or Teams). */
export function copyFlowgorithmTaskSetForOneNote(onCopied: () => void, entries: TaskSetEntry[] = DEFAULT_TASK_SET): void {
  const html = buildFlowgorithmTaskSetHtml(entries);
  const plainText = buildFlowgorithmTaskSetPlainText(entries);
  writeOneNoteClipboard(html, plainText, onCopied);
}

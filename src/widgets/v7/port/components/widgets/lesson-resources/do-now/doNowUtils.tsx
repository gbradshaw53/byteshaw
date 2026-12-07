/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export interface DoNowLine {
  id: string;
  kind: 'task' | 'heading';
  text: string;
}

/**
 * Splits the teacher's markdown source into display lines. A line starting
 * with "#" (any number of hashes) becomes a non-interactive section heading;
 * every other non-blank line becomes a tickable task, with a leading
 * "- ", "* ", "+ " or "1. " list marker stripped if the teacher typed one —
 * plain one-task-per-line text works just as well. Task ids are derived
 * from position among tasks only, so inserting/removing a heading line
 * doesn't reshuffle which stored tick belongs to which task.
 */
export function parseDoNowLines(markdown: string): DoNowLine[] {
  const rawLines = (markdown || '').split('\n');
  const lines: DoNowLine[] = [];
  let taskIdx = 0;
  let headingIdx = 0;
  rawLines.forEach((raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (/^#{1,6}\s*/.test(trimmed)) {
      lines.push({ id: `h${headingIdx}`, kind: 'heading', text: trimmed.replace(/^#{1,6}\s*/, '') });
      headingIdx += 1;
      return;
    }
    const text = trimmed.replace(/^([-*+]|\d+[.)])\s+/, '');
    lines.push({ id: `t${taskIdx}`, kind: 'task', text });
    taskIdx += 1;
  });
  return lines;
}

/** Renders a line's inline markdown (bold, italic, and inline code spans) as React nodes. */
export function renderInlineMarkdown(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern = /(\*\*(.+?)\*\*)|(`([^`]+)`)|(\*(.+?)\*)|(_(.+?)_)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));
    if (match[2] !== undefined) nodes.push(<strong key={key++}>{match[2]}</strong>);
    else if (match[4] !== undefined) nodes.push(
      <code key={key++} className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[0.9em]">{match[4]}</code>
    );
    else if (match[6] !== undefined) nodes.push(<em key={key++}>{match[6]}</em>);
    else if (match[8] !== undefined) nodes.push(<em key={key++}>{match[8]}</em>);
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

/** The logged-in user's display name — same localStorage key every other
 * student-facing widget reads, set at login to their username or email
 * (see ModalsStack.tsx: setLoggedInUser(user.username || user.email)). */
export function getLoggedInDisplayName(): string {
  try {
    return localStorage.getItem('cs_logged_in_user') || '';
  } catch {
    return '';
  }
}

function sanitizeUserKey(name: string): string {
  return (name || 'guest').trim().toLowerCase().replace(/[^a-z0-9_@-]/g, '_');
}

/** Per-student, per-widget progress storage key — mirrors the Dictionary widget's pattern. */
export function getDoNowProgressKey(blockId: string): string {
  return `cs_do_now_progress_${sanitizeUserKey(getLoggedInDisplayName())}_${blockId}`;
}

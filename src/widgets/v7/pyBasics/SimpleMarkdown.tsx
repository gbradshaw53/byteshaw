/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

/** Just enough markdown for this widget's own hand-written instructions
 * (bold, inline code, fenced code blocks, paragraphs) — not a general
 * markdown renderer, so no library dependency for a handful of patterns
 * only ever used by content authored inside this same widget.
 *
 * `protectCode`: when a code block is AI-generated HELP (PyBasicsAiHelp.tsx
 * — its later stages can include substantial code, up to a fill-in-the-
 * blanks outline) rather than the exercise's own instructions, this blocks
 * copy/cut/right-click on it, same reasoning and exact pattern as Sandbox's
 * "Show Solution" (SandboxModals.tsx): seeing the code to learn from is
 * fine, pasting it straight into the editor to pass without typing it
 * themselves isn't. Left false (the default) for instructions text, which
 * has no reason to be copy-protected. */
export function SimpleMarkdown({ text, protectCode = false }: { text: string; protectCode?: boolean }) {
  const blocks = text.split(/```/);
  return (
    <div className="space-y-2.5">
      {blocks.map((block, i) =>
        i % 2 === 1 ? (
          <pre
            key={i}
            onCopy={protectCode ? (e) => e.preventDefault() : undefined}
            onCut={protectCode ? (e) => e.preventDefault() : undefined}
            onContextMenu={protectCode ? (e) => e.preventDefault() : undefined}
            className={`bg-slate-100 dark:bg-slate-950 text-emerald-700 dark:text-emerald-300 text-sm font-mono rounded-xl p-3 overflow-x-auto border border-slate-300 dark:border-slate-800 ${protectCode ? 'select-none' : ''}`}
          >
            {block.trim()}
          </pre>
        ) : (
          <React.Fragment key={i}>
            {block
              .split(/\n{2,}/)
              .filter((p) => p.trim())
              .map((para, j) => <InlineMarkdown key={`${i}-${j}`} text={para.trim()} />)}
          </React.Fragment>
        )
      )}
    </div>
  );
}

const InlineMarkdown: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <p className="text-base leading-relaxed whitespace-pre-line text-slate-900 dark:text-slate-100">
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i} className="font-black">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return (
            <code key={i} className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-rose-700 dark:text-rose-300 text-sm font-mono">
              {part.slice(1, -1)}
            </code>
          );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </p>
  );
};

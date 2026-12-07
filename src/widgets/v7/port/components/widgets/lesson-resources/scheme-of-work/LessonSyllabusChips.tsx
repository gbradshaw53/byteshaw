/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BookMarked } from 'lucide-react';
import { SyllabusReference } from '../../../../typesWidgetData';
import { SyllabusReferenceInfoPopup } from './SyllabusReferenceInfoPopup';

interface LessonSyllabusChipsProps {
  refs: SyllabusReference[] | undefined;
  className?: string;
}

/** Small labelled pill row for a lesson's tagged syllabus references — same
 * shape as LessonSkillsChips, used right alongside it in the read-only
 * Scheme of Work view. Renders nothing when the lesson has none tagged.
 * Grouped by exam board (usually just one) so the board name is shown once
 * rather than repeated on every single chip. */
export function LessonSyllabusChips({ refs, className = '' }: LessonSyllabusChipsProps) {
  const [openInfoFor, setOpenInfoFor] = useState<string | null>(null);
  if (!refs || refs.length === 0) return null;

  const groups: { board: string; items: SyllabusReference[] }[] = [];
  refs.forEach((ref) => {
    const group = groups.find((g) => g.board === ref.examBoard);
    if (group) group.items.push(ref); else groups.push({ board: ref.examBoard, items: [ref] });
  });

  return (
    // Board label + every chip are flat siblings in this one flex-wrap
    // container (not nested per-board inline-flex groups) — nesting each
    // board's chips inside their own `inline-flex` wrapper meant that
    // wrapper had to fit on one line or get squeezed (flex-shrink) to
    // fit, since it had no flex-wrap of its own: a long label like
    // "Topic 6: Problem solving with programming" got crushed down to a
    // fraction of its natural width instead of just wrapping onto the
    // next line the way the Skills chips beside it already do.
    <div className={`flex flex-wrap items-center gap-1 mt-1.5 ${className}`}>
      <span className="inline-flex items-center gap-0.5 text-[9px] font-black uppercase tracking-wider text-sky-600 dark:text-sky-400 mr-0.5">
        <BookMarked className="w-2.5 h-2.5" /> Syllabus:
      </span>
      {groups.map((group) => (
        <React.Fragment key={group.board}>
          <span className="text-[8.5px] font-black uppercase text-sky-500 dark:text-sky-500">{group.board}</span>
          {group.items.map((ref) => (
            <span key={ref.id} className="relative inline-flex items-center">
              <button
                type="button"
                onClick={() => setOpenInfoFor(openInfoFor === ref.id ? null : ref.id)}
                className="px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 text-[9.5px] font-bold border border-sky-200 dark:border-sky-800 underline decoration-dotted decoration-sky-400 hover:bg-sky-200 dark:hover:bg-sky-900 cursor-pointer"
                title="View what this reference covers"
              >
                {ref.code ? `${ref.code} ` : ''}{ref.label}
              </button>
              {openInfoFor === ref.id && (
                <SyllabusReferenceInfoPopup reference={ref} onClose={() => setOpenInfoFor(null)} />
              )}
            </span>
          ))}
        </React.Fragment>
      ))}
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BookMarked, Plus, X } from 'lucide-react';
import { SyllabusReference } from '../../../../typesWidgetData';
import { SyllabusReferenceModal } from './SyllabusReferenceModal';
import { SyllabusReferenceInfoPopup } from './SyllabusReferenceInfoPopup';

interface LessonSyllabusReferenceFieldProps {
  value: SyllabusReference[];
  onChange: (refs: SyllabusReference[]) => void;
  /** What the AI bases its suggestions on — the lesson's title + objectives. */
  aiTitle: string;
  aiContext: string;
}

/** A "Syllabus Reference" field for the SOW editor — existing references as
 * removable chips, plus an "Add Reference" button that opens
 * SyllabusReferenceModal.tsx (pick an exam board, tick AI-suggested
 * specification sections). Combines both pieces so SchemeOfWorkEditor.tsx
 * only needs one line, matching how SkillFieldWithSuggestions.tsx does the
 * same for the Skills field right above it. */
export function LessonSyllabusReferenceField({ value, onChange, aiTitle, aiContext }: LessonSyllabusReferenceFieldProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  // Which reference's info popup is open, if any — opened the instant a
  // reference is added (see SyllabusReferenceModal's onAdd below) so a
  // teacher lands straight on "why does this apply here?" for the thing
  // they just tagged, rather than having to hunt for it afterwards.
  const [openInfoFor, setOpenInfoFor] = useState<string | null>(null);

  const handleRemove = (id: string) => {
    onChange(value.filter((r) => r.id !== id));
    if (openInfoFor === id) setOpenInfoFor(null);
  };
  const handleNoteChange = (id: string, note: string) => {
    onChange(value.map((r) => (r.id === id ? { ...r, note } : r)));
  };

  // Grouped by exam board (usually just one) so it's shown once rather than
  // repeated on every chip.
  const groups: { board: string; items: SyllabusReference[] }[] = [];
  value.forEach((ref) => {
    const group = groups.find((g) => g.board === ref.examBoard);
    if (group) group.items.push(ref); else groups.push({ board: ref.examBoard, items: [ref] });
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
          <BookMarked className="w-3 h-3 text-sky-500" />
          Syllabus Reference
        </label>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-600 hover:text-sky-800 bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/40 dark:hover:bg-sky-950/70 dark:text-sky-400 px-2 py-0.5 rounded-md cursor-pointer"
        >
          <Plus className="w-3 h-3" /> Add Reference
        </button>
      </div>

      {value.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 bg-white dark:bg-slate-900">
          {groups.map((group) => (
            <span key={group.board} className="inline-flex flex-wrap items-center gap-1.5">
              <span className="text-[9px] font-black uppercase text-sky-500 dark:text-sky-500">{group.board}</span>
              {group.items.map((ref) => (
                <span key={ref.id} className="relative inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10.5px] font-bold bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800">
                  <button
                    type="button"
                    onClick={() => setOpenInfoFor(openInfoFor === ref.id ? null : ref.id)}
                    className="underline decoration-dotted decoration-sky-400 hover:text-sky-950 dark:hover:text-sky-100 cursor-pointer"
                    title="View what this reference covers"
                  >
                    {ref.code ? `${ref.code} ` : ''}{ref.label}
                  </button>
                  <button type="button" onClick={() => handleRemove(ref.id)} className="hover:opacity-70 cursor-pointer" title={`Remove "${ref.label}"`}>
                    <X className="w-2.5 h-2.5" />
                  </button>

                  {openInfoFor === ref.id && (
                    <SyllabusReferenceInfoPopup
                      reference={ref}
                      onClose={() => setOpenInfoFor(null)}
                      onNoteChange={(note) => handleNoteChange(ref.id, note)}
                    />
                  )}
                </span>
              ))}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-[10.5px] text-slate-400 dark:text-slate-500 italic">No syllabus sections tagged yet.</p>
      )}

      {isModalOpen && (
        <SyllabusReferenceModal
          aiTitle={aiTitle}
          aiContext={aiContext}
          existingRefs={value}
          onAdd={(refs) => {
            onChange([...value, ...refs]);
            setIsModalOpen(false);
            // Land straight on the new reference's "why does this apply
            // here?" popup — only when exactly one was added; a multi-select
            // add doesn't have one obvious reference to jump to.
            if (refs.length === 1) setOpenInfoFor(refs[0].id);
          }}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookMarked, Loader2, X, Check, Search } from 'lucide-react';
import { SyllabusReference } from '../../../../typesWidgetData';
import { ExamBoard, QualificationLevel, SuggestedSection, useSyllabusSuggestions } from './useSyllabusSuggestions';

const EXAM_BOARDS: ExamBoard[] = ['Edexcel', 'AQA', 'OCR', 'CIE'];
const QUALIFICATION_LEVELS: QualificationLevel[] = ['GCSE', 'A-Level'];

interface SyllabusReferenceModalProps {
  /** What the section list is ranked against — the lesson's title + objectives. */
  aiTitle: string;
  aiContext: string;
  /** Already-added references, filtered out of the list so the modal only
   * ever offers genuinely new ones to add. */
  existingRefs: SyllabusReference[];
  onAdd: (refs: SyllabusReference[]) => void;
  onClose: () => void;
}

const genId = () => `syl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/**
 * "Add Syllabus Reference" — pick an exam board (defaults to Edexcel), see
 * that board's real specification content (server/data/
 * examBoardSyllabusData.ts, transcribed from each board's own published
 * specification — not AI-generated) in the specification's own document
 * order, tick one or more, add them. A full modal rather than the small
 * inline popup Skills
 * suggestions use (SkillSuggestionsPopup.tsx), since picking an exam board
 * first is its own step before the list even makes sense — this needs the
 * room, and a whole board's content list can run 20-35 sections.
 */
export function SyllabusReferenceModal({ aiTitle, aiContext, existingRefs, onAdd, onClose }: SyllabusReferenceModalProps) {
  const ai = useSyllabusSuggestions('Edexcel');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');

  // Fetch as soon as the modal opens (for the default board/level), and
  // again whenever a different board or qualification level is picked.
  useEffect(() => {
    ai.fetchSuggestions('Edexcel', aiTitle, aiContext, 'GCSE');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sectionKey = (s: SuggestedSection) => `${s.code || ''}|${s.label}`;
  const availableSections = ai.sections.filter(
    (s) => !existingRefs.some((r) => r.examBoard === ai.examBoard && r.label.toLowerCase() === s.label.toLowerCase())
  );
  const visibleSections = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return availableSections;
    return availableSections.filter((s) => s.label.toLowerCase().includes(q) || (s.code || '').toLowerCase().includes(q));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availableSections, search]);

  // Switching board (or reopening) clears any selection — this is the
  // board's whole content list, not a small curated set, so pre-ticking
  // everything the way the old AI-suggestion popup did would mean one
  // click adds 20-35 tags at once.
  useEffect(() => {
    setSelected(new Set());
    setSearch('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ai.sections]);

  const toggle = (key: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  const handleAdd = () => {
    const toAdd: SyllabusReference[] = availableSections
      .filter((s) => selected.has(sectionKey(s)))
      .map((s) => ({ id: genId(), examBoard: ai.examBoard, code: s.code, label: s.label }));
    if (toAdd.length === 0) return;
    onAdd(toAdd);
  };

  return createPortal(
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[100020] flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 p-4 shrink-0">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <div className="p-1.5 bg-sky-500/10 text-sky-600 dark:text-sky-400 rounded-lg">
              <BookMarked className="w-4 h-4" />
            </div>
            <span>Add Syllabus Reference</span>
          </h3>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 overflow-y-auto flex-1">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Qualification Level</label>
            <div className="flex flex-wrap gap-1.5">
              {QUALIFICATION_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => ai.fetchSuggestions(ai.examBoard, aiTitle, aiContext, lvl)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    ai.level === lvl
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Exam Board</label>
            <div className="flex flex-wrap gap-1.5">
              {EXAM_BOARDS.map((board) => (
                <button
                  key={board}
                  type="button"
                  onClick={() => ai.fetchSuggestions(board, aiTitle, aiContext, ai.level)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    ai.examBoard === board
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {board}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {ai.examBoard} {ai.level} Specification Sections
              </label>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">
                In specification order
              </span>
            </div>

            <div className="relative mb-2">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (search.trim()) {
                      const trimmed = search.trim();
                      const parts = trimmed.split(/\s+(.*)/s);
                      const code = parts.length > 1 && /^[\d.]+$/.test(parts[0]) ? parts[0] : undefined;
                      const label = code ? parts[1] : trimmed;
                      onAdd([{ id: genId(), examBoard: ai.examBoard, code, label }]);
                    }
                  }
                }}
                placeholder="Filter sections or type custom reference..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>

            {search.trim() && (
              <button
                type="button"
                onClick={() => {
                  const trimmed = search.trim();
                  const parts = trimmed.split(/\s+(.*)/s);
                  const code = parts.length > 1 && /^[\d.]+$/.test(parts[0]) ? parts[0] : undefined;
                  const label = code ? parts[1] : trimmed;
                  onAdd([{ id: genId(), examBoard: ai.examBoard, code, label }]);
                }}
                className="w-full mb-2 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-dashed border-sky-300 dark:border-sky-700 text-sky-700 dark:text-sky-300 text-xs font-bold hover:bg-sky-100 dark:hover:bg-sky-900/60 cursor-pointer transition-colors"
              >
                <span className="truncate">Add custom reference: <span className="font-extrabold text-sky-900 dark:text-sky-100">"{search.trim()}"</span></span>
                <span className="text-[10px] bg-sky-600 text-white font-black px-2 py-0.5 rounded-lg shrink-0">+ Add</span>
              </button>
            )}

            {ai.loading ? (
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 py-6 justify-center">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading {ai.examBoard} specification...
              </div>
            ) : visibleSections.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-slate-500 py-4 text-center">
                {ai.sections.length === 0
                  ? `No ${ai.examBoard} ${ai.level} specification is loaded yet — type a reference above and add it as custom.`
                  : availableSections.length === 0
                  ? `Every ${ai.examBoard} ${ai.level} section is already added.`
                  : 'No sections match that filter. You can add it as a custom reference above.'}
              </p>
            ) : (
              <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                {visibleSections.map((s) => {
                  const key = sectionKey(s);
                  const isSelected = selected.has(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggle(key)}
                      className={`w-full flex items-start gap-2 text-left px-3 py-2 rounded-xl border text-xs transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-sky-50 dark:bg-sky-950/70 border-sky-400 dark:border-sky-600 text-sky-900 dark:text-sky-200 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-100/80 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        isSelected
                          ? 'bg-sky-600 border-sky-600 text-white'
                          : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                      }`}>
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                      <span className="leading-snug">
                        {s.code && <span className="font-black mr-1.5 text-sky-600 dark:text-sky-400">{s.code}</span>}
                        <span className="font-semibold">{s.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 p-4 border-t border-slate-100 dark:border-slate-800 shrink-0 bg-slate-50/50 dark:bg-slate-900/50">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {selected.size} section{selected.size === 1 ? '' : 's'} selected
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAdd}
              disabled={selected.size === 0}
              className="px-4 py-2 bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold cursor-pointer transition-all shadow-sm flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Add Selected ({selected.size})</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

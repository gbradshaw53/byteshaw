/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, NotebookPen, Check, Sparkles } from 'lucide-react';
import { FLOWGORITHM_TASKS, FlowgorithmTaskDifficulty } from './flowgorithmTasks';
import { copyFlowgorithmTaskSetForOneNote } from './flowgorithmOneNoteExport';

interface FlowgorithmOneNoteExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DIFFICULTY_STYLES: Record<FlowgorithmTaskDifficulty, string> = {
  Beginner: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
  Intermediate: 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400',
  Advanced: 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400',
};

// Kept in sync by hand with DEFAULT_TASK_SET in flowgorithmOneNoteExport.ts
// — just for the preview list below, so a teacher can see what's in the
// pack before copying without duplicating the export logic itself.
const PREVIEW_ENTRIES: { title: string; minutes: number; extension?: boolean }[] = [
  { title: 'Even or Odd Checker', minutes: 5 },
  { title: 'Simple Calculator', minutes: 7 },
  { title: 'Times Table Generator', minutes: 8 },
  { title: 'FizzBuzz', minutes: 10 },
  { title: 'Grade Classifier', minutes: 10, extension: true },
];

export const FlowgorithmOneNoteExportModal: React.FC<FlowgorithmOneNoteExportModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  const handleExport = () => {
    copyFlowgorithmTaskSetForOneNote(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  if (!isOpen) return null;

  const previewTasks = PREVIEW_ENTRIES
    .map((entry) => {
      const task = FLOWGORITHM_TASKS.find((t) => t.title === entry.title);
      return task ? { ...task, ...entry } : null;
    })
    .filter((t): t is NonNullable<typeof t> => t !== null);
  const totalMinutes = previewTasks.filter((t) => !t.extension).reduce((sum, t) => sum + t.minutes, 0);

  return createPortal(
    <div className="fixed inset-0 z-[100010] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg max-h-[85vh] shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4 shrink-0">
          <h3 className="text-base font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <NotebookPen className="w-4 h-4 text-violet-500" /> Export to OneNote
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 space-y-4 text-xs">
          <div className="bg-violet-50/70 dark:bg-violet-950/20 border border-violet-100 dark:border-violet-900/40 rounded-2xl p-4 space-y-1.5">
            <h4 className="font-black text-violet-900 dark:text-violet-300 flex items-center gap-1.5 text-sm">
              <Sparkles className="w-4 h-4 text-violet-500" /> 30-Minute Lesson Task Set
            </h4>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              A ready-made run of tasks for Year 10 GCSE Computer Science (~{totalMinutes} mins) plus an extension challenge for early finishers — building from a warm-up through to loops and combined loop/selection logic. Copies as a formatted worksheet, ready to paste straight into OneNote.
            </p>
          </div>

          <div className="space-y-2">
            <h5 className="text-[10px] font-black uppercase tracking-wider text-slate-400">What's In This Pack</h5>
            {previewTasks.map((task, i) => (
              <div key={task.title} className={`flex items-center justify-between gap-3 p-2.5 rounded-xl border ${task.extension ? 'border-violet-200 bg-violet-50/50 dark:border-violet-900/40 dark:bg-violet-950/20' : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40'}`}>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[10px] font-black text-slate-400 shrink-0">{task.extension ? '★' : i + 1}</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200 truncate">{task.title}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${DIFFICULTY_STYLES[task.difficulty]}`}>{task.difficulty}</span>
                  <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full text-[10px] font-bold">~{task.minutes}m</span>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={handleExport}
            className={`w-full flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-black rounded-xl shadow-xs transition-all cursor-pointer ${
              copied ? 'bg-emerald-600 text-white' : 'bg-violet-600 hover:bg-violet-700 text-white'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <NotebookPen className="w-3.5 h-3.5" />}
            {copied ? 'Copied! Paste into OneNote (Ctrl+V)' : 'Export Task Set to OneNote'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

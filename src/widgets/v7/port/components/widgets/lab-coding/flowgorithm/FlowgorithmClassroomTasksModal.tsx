/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Shuffle, Sparkles } from 'lucide-react';
import { FLOWGORITHM_TASKS, FlowgorithmTaskDifficulty, pickRandomFlowgorithmTask } from './flowgorithmTasks';

interface FlowgorithmClassroomTasksModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DIFFICULTY_STYLES: Record<FlowgorithmTaskDifficulty, string> = {
  Beginner: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
  Intermediate: 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400',
  Advanced: 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400',
};

export const FlowgorithmClassroomTasksModal: React.FC<FlowgorithmClassroomTasksModalProps> = ({ isOpen, onClose }) => {
  const [difficulty, setDifficulty] = useState<FlowgorithmTaskDifficulty | 'All'>('All');
  const [task, setTask] = useState(() => pickRandomFlowgorithmTask('All'));

  const handleShuffle = (nextDifficulty?: FlowgorithmTaskDifficulty | 'All') => {
    const d = nextDifficulty ?? difficulty;
    setTask(pickRandomFlowgorithmTask(d, task.title));
  };

  if (!isOpen) return null;

  return createPortal(
    // z-[100010]: matches the app's own convention for portal-rendered
    // dialogs that must always be visible/clickable above everything else
    // on the page (ModalsStack.tsx, the export modals, etc. all use
    // 100000+) — plain z-50 could end up visually buried behind other
    // layered widget UI on a busy curriculum page.
    <div className="fixed inset-0 z-[100010] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-xl max-h-[85vh] shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4 shrink-0">
          <h3 className="text-base font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500" /> Classroom Tasks
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 text-xs">
          <section className="bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h4 className="font-black text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5 text-sm">
                <Sparkles className="w-4 h-4 text-indigo-500" /> Suggested Classroom Task
              </h4>
              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-900/50 rounded-lg p-0.5">
                {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => { setDifficulty(d); handleShuffle(d); }}
                    className={`px-2 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                      difficulty === d ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/40 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h5 className="font-black text-slate-800 dark:text-slate-100 text-sm">{task.title}</h5>
                <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${DIFFICULTY_STYLES[task.difficulty]}`}>
                  {task.difficulty}
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{task.description}</p>
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Uses:</span>
                {task.constructs.map((c) => (
                  <span key={c} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full text-[10px] font-bold">
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <button
              onClick={() => handleShuffle()}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl shadow-xs transition-all cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" /> Suggest Another Task
            </button>
            <p className="text-[10px] text-slate-400 text-center">{FLOWGORITHM_TASKS.length} tasks in the bank — picked at random each time.</p>
          </section>
        </div>
      </div>
    </div>,
    document.body
  );
};

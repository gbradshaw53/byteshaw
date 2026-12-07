/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ListChecks, RotateCcw, User } from 'lucide-react';
import { DoNowData } from '../../../../types';
import { parseDoNowLines, renderInlineMarkdown, getDoNowProgressKey, getLoggedInDisplayName } from './doNowUtils';
import { DoNowCelebration } from './DoNowCelebration';

interface DoNowStudentViewProps {
  blockId: string;
  data: DoNowData;
}

export function DoNowStudentView({ blockId, data }: DoNowStudentViewProps) {
  const lines = useMemo(() => parseDoNowLines(data.markdownTasks), [data.markdownTasks]);
  const tasks = useMemo(() => lines.filter((l) => l.kind === 'task'), [lines]);
  const displayName = useMemo(() => getLoggedInDisplayName(), []);

  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [celebrationTrigger, setCelebrationTrigger] = useState(0);
  const wasAllComplete = useRef(false);

  // Load this student's saved progress for this widget.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(getDoNowProgressKey(blockId));
      const parsed = saved ? JSON.parse(saved) : {};
      setCompleted(parsed);
      const doneCount = tasks.filter((t) => parsed[t.id]).length;
      wasAllComplete.current = tasks.length > 0 && doneCount === tasks.length;
    } catch {
      setCompleted({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blockId]);

  const completedCount = tasks.filter((t) => completed[t.id]).length;
  const isAllComplete = tasks.length > 0 && completedCount === tasks.length;

  const persist = (next: Record<string, boolean>) => {
    setCompleted(next);
    try {
      localStorage.setItem(getDoNowProgressKey(blockId), JSON.stringify(next));
    } catch {
      // ignore quota/private-mode errors — ticking still works this session
    }
  };

  const toggleTask = (taskId: string) => {
    const next = { ...completed, [taskId]: !completed[taskId] };
    persist(next);

    const doneCount = tasks.filter((t) => next[t.id]).length;
    const nowAllComplete = tasks.length > 0 && doneCount === tasks.length;
    if (nowAllComplete && !wasAllComplete.current) {
      setCelebrationTrigger((c) => c + 1);
    }
    wasAllComplete.current = nowAllComplete;
  };

  const handleReset = () => {
    wasAllComplete.current = false;
    persist({});
  };

  const progressPercent = tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <div className="px-5 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <ListChecks className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-black leading-tight truncate">{data.topicTitle || 'Do Now'}</h3>
              {displayName && (
                <p className="text-[11px] text-emerald-50/90 flex items-center gap-1 truncate">
                  <User className="w-3 h-3 shrink-0" />
                  {displayName}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-black bg-white/15 px-2.5 py-1 rounded-full">
              {completedCount} / {tasks.length}
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold transition-colors cursor-pointer"
              title="Untick everything and start again"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="mt-3 h-1.5 bg-white/20 rounded-full overflow-hidden">
          <div className="h-full bg-white rounded-full transition-all duration-500 ease-out" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>

      <div className="p-4 space-y-2">
        {tasks.length === 0 && (
          <p className="text-sm font-semibold text-slate-400 italic py-6 text-center">No tasks set for this Do Now yet.</p>
        )}
        {lines.map((line) => {
          if (line.kind === 'heading') {
            return (
              <div key={line.id} className="pt-3 first:pt-0 pb-0.5">
                <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  {renderInlineMarkdown(line.text)}
                </span>
              </div>
            );
          }
          const isChecked = !!completed[line.id];
          return (
            <div
              key={line.id}
              onClick={() => toggleTask(line.id)}
              className={`group/task border rounded-2xl p-3.5 flex items-center gap-3.5 cursor-pointer transition-all duration-200 ${
                isChecked
                  ? 'bg-gradient-to-r from-emerald-50/60 via-white to-emerald-50/30 dark:from-emerald-950/30 dark:via-slate-900 dark:to-slate-900 border-emerald-300/90 dark:border-emerald-800'
                  : 'bg-white dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 hover:border-emerald-300 hover:shadow-sm hover:-translate-y-0.5'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-all ${
                  isChecked
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs shadow-emerald-600/30'
                    : 'border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 group-hover/task:border-emerald-500'
                }`}
              >
                {isChecked && <Check className="w-4 h-4 stroke-[3px]" />}
              </div>
              <span
                className={`text-sm font-bold leading-snug break-words transition-all ${
                  isChecked ? 'line-through opacity-60 text-emerald-900 dark:text-emerald-300' : 'text-slate-800 dark:text-slate-200'
                }`}
              >
                {renderInlineMarkdown(line.text)}
              </span>
            </div>
          );
        })}
      </div>

      <DoNowCelebration
        trigger={celebrationTrigger}
        message={data.celebrationMessage || "Every task ticked off — brilliant work!"}
        onDismiss={() => setCelebrationTrigger(0)}
      />
    </div>
  );
}

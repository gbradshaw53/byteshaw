/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Trash2, Copy, ArrowUp, ArrowDown, FileText, Code2, Lightbulb, ClipboardCheck, KeyRound } from 'lucide-react';
import { PrepCodingQuestion, PrepDifficulty } from '../../../../typesPrepCoding';
import { AssessmentCodeSnippetEditor } from '../../assessments/assessment-block/AssessmentCodeSnippetEditor';
import { AutoGrowTextarea } from '../../assessments/assessment-block/AutoGrowTextarea';
import { PrepMarkdownField } from './PrepMarkdownField';
import { DIFFICULTY } from './prepCodingTheme';

type Tab = 'task' | 'starter' | 'hint' | 'scheme' | 'answer';

const DIFF_ON: Record<PrepDifficulty, string> = {
  easy: 'bg-emerald-500 text-white border-emerald-500',
  medium: 'bg-amber-500 text-white border-amber-500',
  hard: 'bg-rose-500 text-white border-rose-500',
};
const DIFF_BAR: Record<PrepDifficulty | 'none', string> = { easy: 'bg-emerald-500', medium: 'bg-amber-500', hard: 'bg-rose-500', none: 'bg-slate-300 dark:bg-slate-600' };

/** One question: a clean header (number, title, difficulty, marks, actions)
 * and tabs for the task and its extras, so the card stays compact. */
export function PrepCodingQuestionEditor({ q, index, total, onChange, onDelete, onDuplicate, onMove }: {
  q: PrepCodingQuestion;
  index: number;
  total: number;
  onChange: (patch: Partial<PrepCodingQuestion>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onMove: (dir: -1 | 1) => void;
}) {
  const [tab, setTab] = useState<Tab>('task');
  const filled: Record<Tab, boolean> = {
    task: !!q.prompt.trim(), starter: !!q.starterCode?.trim(), hint: !!q.hint?.trim(), scheme: !!q.markScheme?.trim(), answer: !!q.modelAnswer?.trim(),
  };
  const tabs: { id: Tab; label: string; icon: typeof FileText }[] = [
    { id: 'task', label: 'Task', icon: FileText },
    { id: 'starter', label: 'Starter code', icon: Code2 },
    { id: 'hint', label: 'Hint', icon: Lightbulb },
    { id: 'scheme', label: 'Mark scheme', icon: ClipboardCheck },
    { id: 'answer', label: 'Model answer', icon: KeyRound },
  ];
  const iconBtn = 'p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default';

  return (
    <div className="relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <span className={`absolute left-0 inset-y-0 w-1 ${DIFF_BAR[q.difficulty || 'none']}`} />
      <div className="flex flex-wrap items-center gap-3 pl-5 pr-3 py-3 border-b border-slate-100 dark:border-slate-800">
        <span className="shrink-0 w-7 h-7 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold flex items-center justify-center">{index + 1}</span>
        <input
          value={q.title || ''}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder={`Question ${index + 1} title`}
          className="flex-1 min-w-[10rem] bg-transparent outline-none text-[15px] font-semibold text-slate-900 dark:text-white placeholder-slate-400"
        />
        <div className="flex items-center gap-1" role="group" aria-label="Difficulty">
          {(Object.keys(DIFFICULTY) as PrepDifficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onChange({ difficulty: q.difficulty === d ? undefined : d })}
              className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold cursor-pointer transition-colors ${q.difficulty === d ? DIFF_ON[d] : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-300'}`}
            >{DIFFICULTY[d].label}</button>
          ))}
        </div>
        <label className="flex items-center gap-1.5 text-xs text-slate-500">
          <input
            type="number" min={1} max={50} value={q.maxMarks}
            onChange={(e) => { const v = parseInt(e.target.value, 10); onChange({ maxMarks: isNaN(v) ? 1 : Math.max(1, Math.min(50, v)) }); }}
            className="w-14 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-sm font-semibold text-center text-slate-900 dark:text-white"
          />
          marks
        </label>
        <div className="flex items-center border-l border-slate-200 dark:border-slate-700 pl-2">
          <button type="button" onClick={() => onMove(-1)} disabled={index === 0} className={iconBtn} title="Move up"><ArrowUp className="w-4 h-4" /></button>
          <button type="button" onClick={() => onMove(1)} disabled={index === total - 1} className={iconBtn} title="Move down"><ArrowDown className="w-4 h-4" /></button>
          <button type="button" onClick={onDuplicate} className={iconBtn} title="Duplicate"><Copy className="w-4 h-4" /></button>
          <button type="button" onClick={onDelete} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer" title="Delete"><Trash2 className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="flex gap-1 pl-5 pr-3 pt-2 overflow-x-auto">
        {tabs.map((t) => {
          const Icon = t.icon;
          const on = tab === t.id;
          return (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 whitespace-nowrap cursor-pointer transition-colors ${on ? 'border-cyan-600 text-cyan-700 dark:text-cyan-300' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>
              <Icon className="w-3.5 h-3.5" />{t.label}
              {filled[t.id] && t.id !== 'task' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="Filled in" />}
            </button>
          );
        })}
      </div>

      <div className="pl-5 pr-4 py-4">
        {tab === 'task' && (
          <PrepMarkdownField value={q.prompt} onChange={(v) => onChange({ prompt: v })} minRows={4} placeholder="Describe what the student's program should do. Put example input/output in a ``` block." />
        )}
        {tab === 'starter' && (
          <div className="space-y-1.5">
            <p className="text-xs text-slate-500">Code the student starts with. Leave empty for a blank editor.</p>
            <AssessmentCodeSnippetEditor value={q.starterCode || ''} onChange={(v) => onChange({ starterCode: v })} placeholder="# Write your code here" />
          </div>
        )}
        {tab === 'hint' && (
          <PrepMarkdownField value={q.hint || ''} onChange={(v) => onChange({ hint: v || undefined })} minRows={2} label="Students can reveal this if they get stuck (if hints are on in Settings)." placeholder="A nudge in the right direction, not the answer." />
        )}
        {tab === 'scheme' && (
          <div className="space-y-1.5">
            <p className="text-xs text-slate-500">What earns each mark. The AI marks against this, and you see it when reviewing.</p>
            <AutoGrowTextarea
              value={q.markScheme || ''}
              onChange={(e) => onChange({ markScheme: e.target.value })}
              rows={3}
              placeholder={'1 mark: uses input()\n1 mark: converts to int()\n1 mark: prints the total'}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-3 text-sm leading-relaxed text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500"
            />
          </div>
        )}
        {tab === 'answer' && (
          <div className="space-y-1.5">
            <p className="text-xs text-slate-500">A working solution. Students only see it if Settings allow.</p>
            <AssessmentCodeSnippetEditor value={q.modelAnswer || ''} onChange={(v) => onChange({ modelAnswer: v || undefined })} placeholder="# One working solution" />
          </div>
        )}
      </div>
    </div>
  );
}

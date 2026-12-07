/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { BarChart3, Settings2, RotateCcw, Plus, Trash2 } from 'lucide-react';
import { CurriculumBlock, QuickPollData, QuickPollOption } from '../../../types';
import { safeLocalStorageSet, safeLocalStorageGet } from '../../../utils/safeStorage';

interface QuickPollBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
}

function makeOption(label: string): QuickPollOption {
  return { id: `opt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, label, votes: 0 };
}

function getUserKey(): string {
  const loggedInUser = safeLocalStorageGet('cs_logged_in_user') || '';
  return loggedInUser && loggedInUser.trim() ? loggedInUser.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_') : 'guest_student';
}

/** A live one-question class vote — students vote once per ROUND, enforced
 * via a round-scoped localStorage flag. Teachers can edit question/options,
 * toggle visibility of running percentages, or start a new round (clears
 * counts and re-opens voting for all students). */
export function QuickPollBlock({ block, isTeacherMode, onUpdateBlock }: QuickPollBlockProps) {
  const data: QuickPollData = useMemo(() => {
    return block.quickPollData || {
      title: 'Quick Poll',
      question: 'What do you think?',
      options: [makeOption('Option A'), makeOption('Option B')],
      round: 1,
    };
  }, [block.quickPollData]);

  const [showEditor, setShowEditor] = useState(false);
  const options = data.options || [];

  const voteFlagKey = `cs_poll_voted_${getUserKey()}_${block.id}_r${data.round || 1}`;
  const [myVoteId, setMyVoteId] = useState<string | null>(() => safeLocalStorageGet(voteFlagKey));

  const persist = (updates: Partial<QuickPollData>) => {
    onUpdateBlock({ ...block, quickPollData: { ...data, ...updates } });
  };

  const totalVotes = options.reduce((sum, o) => sum + (o.votes || 0), 0);

  const castVote = (optionId: string) => {
    if (myVoteId || isTeacherMode) return;
    const next = options.map((o) => (o.id === optionId ? { ...o, votes: (o.votes || 0) + 1 } : o));
    persist({ options: next });
    safeLocalStorageSet(voteFlagKey, optionId);
    setMyVoteId(optionId);
  };

  const newRound = () => {
    persist({ options: options.map((o) => ({ ...o, votes: 0 })), round: data.round + 1 });
    setMyVoteId(null);
  };

  const updateOptionLabel = (id: string, label: string) => {
    persist({ options: options.map((o) => (o.id === id ? { ...o, label } : o)) });
  };

  const addOption = () => {
    if (options.length >= 6) return;
    persist({ options: [...options, makeOption(`Option ${options.length + 1}`)] });
  };

  const removeOption = (id: string) => {
    if (options.length <= 2) return;
    persist({ options: options.filter((o) => o.id !== id) });
  };

  return (
    <div className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
      <div className="bg-gradient-to-r from-sky-600 to-cyan-600 text-white p-4 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-black uppercase tracking-wide text-sky-100 block leading-tight">Quick Poll</span>
            <span className="text-sm font-bold">{data.title || 'Quick Poll'}</span>
          </div>
        </div>
        {isTeacherMode && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowEditor((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer transition-colors"
            >
              <Settings2 className="w-3.5 h-3.5" /> {showEditor ? 'Hide Editor' : 'Edit Poll'}
            </button>
            <button
              type="button"
              onClick={newRound}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer transition-colors"
              title="Clear votes and start a new round"
            >
              <RotateCcw className="w-3.5 h-3.5" /> New Round
            </button>
          </div>
        )}
      </div>

      {isTeacherMode && showEditor && (
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 space-y-3">
          <div>
            <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1">Question</label>
            <input
              type="text"
              value={data.question}
              onChange={(e) => persist({ question: e.target.value })}
              className="w-full text-sm font-semibold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Options</label>
            {options.map((opt) => (
              <div key={opt.id} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={opt.label}
                  onChange={(e) => updateOptionLabel(opt.id, e.target.value)}
                  className="flex-1 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <button
                  type="button"
                  onClick={() => removeOption(opt.id)}
                  disabled={options.length <= 2}
                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-30 cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addOption}
              disabled={options.length >= 6}
              className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-sky-400 disabled:opacity-40 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add option
            </button>
          </div>
        </div>
      )}

      <div className="p-6 space-y-4">
        <h3 className="text-lg font-black text-slate-900 dark:text-white text-center">{data.question}</h3>

        <div className="space-y-2.5 max-w-lg mx-auto">
          {options.map((opt) => {
            const pct = totalVotes > 0 ? Math.round(((opt.votes || 0) / totalVotes) * 100) : 0;
            const isMine = myVoteId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isTeacherMode || !!myVoteId}
                onClick={() => castVote(opt.id)}
                className={`relative w-full text-left rounded-xl border-2 overflow-hidden transition-all ${
                  isMine ? 'border-sky-500' : 'border-slate-200 dark:border-slate-800'
                } ${!isTeacherMode && !myVoteId ? 'cursor-pointer hover:border-sky-400' : 'cursor-default'}`}
              >
                <div
                  className={`absolute inset-y-0 left-0 ${isMine ? 'bg-sky-200 dark:bg-sky-900/50' : 'bg-slate-100 dark:bg-slate-800/60'} transition-all duration-500`}
                  style={{ width: `${pct}%` }}
                />
                <div className="relative flex items-center justify-between px-4 py-3">
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{opt.label}</span>
                  <span className="text-xs font-black text-slate-500 dark:text-slate-400">{pct}% ({opt.votes || 0})</span>
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-center text-[11px] font-semibold text-slate-400">
          {totalVotes} vote{totalVotes === 1 ? '' : 's'} · Round {data.round}
          {!isTeacherMode && myVoteId ? ' · You voted' : ''}
        </p>
      </div>
    </div>
  );
}

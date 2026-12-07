/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Trash2, AlertTriangle, Check } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';

interface ClearPlannerButtonProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
}

export function ClearPlannerButton({ block, onUpdateBlock }: ClearPlannerButtonProps) {
  const [confirmState, setConfirmState] = useState<'idle' | 'confirm' | 'success'>('idle');

  useEffect(() => {
    if (confirmState === 'confirm') {
      const timer = setTimeout(() => {
        setConfirmState('idle');
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [confirmState]);

  const handleClear = () => {
    if (confirmState === 'idle') {
      setConfirmState('confirm');
      return;
    }

    if (confirmState === 'confirm') {
      if (!block.weeklyPlannerData) return;

      onUpdateBlock({
        ...block,
        weeklyPlannerData: {
          ...block.weeklyPlannerData,
          weeks: [],
          terms: undefined,
          topics: undefined,
          useTerms: false,
          useTopics: false,
        },
      });

      setConfirmState('success');
      setTimeout(() => {
        setConfirmState('idle');
      }, 2000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClear}
      className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold transition-all duration-200 cursor-pointer ${
        confirmState === 'confirm'
          ? 'bg-rose-600 border-rose-500 text-white hover:bg-rose-700 animate-pulse'
          : confirmState === 'success'
          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
          : 'bg-white border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-700'
      }`}
      title="Clear all weeks, terms, and topics to start fresh."
    >
      {confirmState === 'confirm' ? (
        <AlertTriangle className="w-3.5 h-3.5" />
      ) : confirmState === 'success' ? (
        <Check className="w-3.5 h-3.5" />
      ) : (
        <Trash2 className="w-3.5 h-3.5" />
      )}
      <span>
        {confirmState === 'confirm'
          ? 'Click again to Clear All Data'
          : confirmState === 'success'
          ? 'Cleared!'
          : 'Clear Planner Data'}
      </span>
    </button>
  );
}

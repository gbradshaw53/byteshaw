/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChevronUp, ChevronDown, ListOrdered } from 'lucide-react';
import { CurriculumBlock } from '../../../types';
import { getWidgetTypeGroupLabel, getWidgetTypeGroupIcon } from './widgetLinkTypeOrder';

interface WidgetTypeOrderPanelProps {
  order: string[];
  onChange: (next: string[]) => void;
  allBlocks: CurriculumBlock[];
}

export function WidgetTypeOrderPanel({ order, onChange, allBlocks }: WidgetTypeOrderPanelProps) {
  const move = (idx: number, direction: -1 | 1) => {
    const swapWith = idx + direction;
    if (swapWith < 0 || swapWith >= order.length) return;
    const next = [...order];
    [next[idx], next[swapWith]] = [next[swapWith], next[idx]];
    onChange(next);
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 p-2.5 space-y-1.5">
      <div className="flex items-center gap-1.5 px-1 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
        <ListOrdered className="w-3.5 h-3.5" />
        Widget Type Order
      </div>
      <div className="space-y-1 max-h-40 overflow-y-auto pr-0.5">
        {order.map((groupKey, idx) => {
          const Icon = getWidgetTypeGroupIcon(groupKey);
          return (
            <div
              key={groupKey}
              className="flex items-center justify-between gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1"
            >
              <div className="flex items-center gap-1.5 min-w-0 text-xs font-bold text-slate-700 dark:text-slate-200">
                <Icon className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className="truncate">{getWidgetTypeGroupLabel(groupKey, allBlocks)}</span>
              </div>
              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  className="p-0.5 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  title="Move earlier"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === order.length - 1}
                  className="p-0.5 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  title="Move later"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

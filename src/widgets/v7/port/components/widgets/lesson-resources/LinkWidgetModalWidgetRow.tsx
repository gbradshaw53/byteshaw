/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Split out of LinkWidgetModal.tsx (which was over the project's 500-line
// convention) — the widget row rendered both in Search Results mode and
// in the "widgets inside this folder" list. The two call sites differed
// only in icon/text sizing (search results render slightly larger),
// preserved here via the `compact` prop.

import React from 'react';
import { CurriculumBlock } from '../../../types';
import { getWidgetIcon } from '../../../utils/widgetUtils';

interface LinkWidgetModalWidgetRowProps {
  widget: CurriculumBlock;
  isAlreadyLinked: boolean;
  pathTag: string;
  compact?: boolean;
  onLinkWidget: (blockId: string, customTitle?: string) => void;
}

export function LinkWidgetModalWidgetRow({ widget: w, isAlreadyLinked, pathTag, compact, onLinkWidget }: LinkWidgetModalWidgetRowProps) {
  const WidgetIcon = getWidgetIcon(w.type);

  return (
    <button
      type="button"
      disabled={isAlreadyLinked}
      // Deliberately doesn't close the modal — lets a teacher link
      // several widgets in one sitting instead of reopening this picker
      // after every single one. The row itself flips to its "Already
      // Linked" disabled state right away (alreadyLinkedBlockIds), so
      // each click's effect is still immediately visible without a toast.
      onClick={() => onLinkWidget(w.id, w.title)}
      className={`flex items-center justify-between p-2.5 border rounded-xl transition-all text-left ${isAlreadyLinked ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60 cursor-not-allowed' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-sm cursor-pointer group'}`}
    >
      <div className="flex items-center gap-2.5 overflow-hidden pr-2">
        <div className={`${compact ? 'p-1.5' : 'p-2'} bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg shrink-0`}>
          <WidgetIcon className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        </div>
        <div className="truncate">
          <span className={`font-bold text-slate-900 dark:text-slate-100 block ${compact ? 'text-[11px]' : 'text-xs'} truncate`}>{w.title || 'Untitled Widget'}</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className={`text-[9px] font-black ${compact ? 'text-indigo-500 tracking-widest' : 'text-indigo-600 tracking-wider'} dark:text-indigo-400 uppercase`}>{w.type}</span>
            <span className="text-[9px] font-medium text-slate-400 truncate">{pathTag}</span>
          </div>
        </div>
      </div>
      <div className="shrink-0">
        {isAlreadyLinked ? (
          <span className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-1 rounded-md uppercase">Already Linked</span>
        ) : (
          <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950 group-hover:bg-indigo-600 group-hover:text-white px-2.5 py-1 rounded-lg transition-all">Link</span>
        )}
      </div>
    </button>
  );
}

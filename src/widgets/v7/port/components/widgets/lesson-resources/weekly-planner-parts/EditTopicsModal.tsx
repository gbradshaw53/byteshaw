/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { createPortal } from 'react-dom';
import { X, BookOpen } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { WeeklyPlannerTermHandlers } from './useWeeklyPlannerTermHandlers';
import { WeeklyPlannerTopicHandlers } from './useWeeklyPlannerTopicHandlers';
import { WeeklyPlannerTermsTopicsTab } from './WeeklyPlannerTermsTopicsTab';

interface EditTopicsModalProps {
  isOpen: boolean;
  onClose: () => void;
  block: CurriculumBlock;
  termHandlers: WeeklyPlannerTermHandlers;
  topicHandlers: WeeklyPlannerTopicHandlers;
}

export function EditTopicsModal({ isOpen, onClose, block, termHandlers, topicHandlers }: EditTopicsModalProps) {
  if (!isOpen) return null;

  // Portal straight to <body>, at a z-index above every other widget on the
  // page — this modal renders nested inside the Weekly Planner widget, and
  // without a portal a `fixed` element here is only escaping ITS OWN
  // ancestors' stacking, not every sibling widget on the curriculum page
  // (several of which set up their own stacking context via hover-scale
  // transforms etc.). At the previous z-50 with no portal, other widgets'
  // own content (a Scheme of Work editor's units list, a Tech Spotlight
  // card) could render visually on top of / interleaved with this modal,
  // which also silently ate clicks meant for its own inputs.
  return createPortal(
    <div className="fixed inset-0 z-[100010] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in text-left">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-purple-100 text-purple-700 rounded-xl flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">Edit Academic Topics & Units</h3>
              <p className="text-[11px] text-slate-500 font-semibold">Organize and customize thematic units and terms for this planner.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          <WeeklyPlannerTermsTopicsTab
            block={block}
            termHandlers={termHandlers}
            topicHandlers={topicHandlers}
          />
        </div>

        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black shadow-sm transition-all cursor-pointer"
          >
            Done Editing Topics
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

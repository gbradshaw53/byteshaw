/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, Check } from 'lucide-react';
import RichTextRenderer from '../../../../utils/formatRenderer';
import { AiModalState } from './types';

interface SchemeOfWorkAiModalProps {
  aiModalData: AiModalState;
  onClose: () => void;
  onApply: () => void;
}

export function SchemeOfWorkAiModal({ aiModalData, onClose, onApply }: SchemeOfWorkAiModalProps) {
  return createPortal(
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-[100020] animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full p-6 space-y-5 shadow-2xl border border-slate-200 dark:border-slate-800 text-left max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-tr from-fuchsia-500 to-indigo-600 rounded-xl text-white">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-slate-100">AI Pedagogical Suggestions</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{aiModalData.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 rounded-lg text-xs font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4 text-xs">
          {aiModalData.targetType === 'unit' ? (
            <>
              {aiModalData.summaryOfTopic && (
                <div className="bg-indigo-50/50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 rounded-2xl p-3.5 space-y-1">
                  <span className="font-black text-indigo-900 dark:text-indigo-200 text-xs uppercase tracking-wider block">Suggested Topic Summary</span>
                  <div className="text-slate-700 dark:text-slate-200">
                    <RichTextRenderer content={aiModalData.summaryOfTopic} compact />
                  </div>
                </div>
              )}

              {aiModalData.priorKnowledge && (
                <div className="bg-amber-50/50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/60 rounded-2xl p-3.5 space-y-1">
                  <span className="font-black text-amber-900 dark:text-amber-200 text-xs uppercase tracking-wider block">Suggested Prior Knowledge</span>
                  <div className="text-slate-700 dark:text-slate-200">
                    <RichTextRenderer content={aiModalData.priorKnowledge} compact />
                  </div>
                </div>
              )}

              {aiModalData.coreVocabulary && (
                <div className="bg-emerald-50/50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60 rounded-2xl p-3.5 space-y-1">
                  <span className="font-black text-emerald-900 dark:text-emerald-200 text-xs uppercase tracking-wider block">Suggested Core Vocabulary</span>
                  <div className="text-slate-700 dark:text-slate-200">
                    <RichTextRenderer content={aiModalData.coreVocabulary} compact />
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              {aiModalData.suggestedResources && (
                <div className="bg-indigo-50/50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 rounded-2xl p-3.5 space-y-1">
                  <span className="font-black text-indigo-900 dark:text-indigo-200 text-xs uppercase tracking-wider block">Suggested Key Resources</span>
                  <div className="text-slate-700 dark:text-slate-200">
                    <RichTextRenderer content={aiModalData.suggestedResources} />
                  </div>
                </div>
              )}

              {aiModalData.suggestedActivities && (
                <div className="bg-fuchsia-50/50 dark:bg-fuchsia-950/40 border border-fuchsia-100 dark:border-fuchsia-900/60 rounded-2xl p-3.5 space-y-1">
                  <span className="font-black text-fuchsia-900 dark:text-fuchsia-200 text-xs uppercase tracking-wider block">Suggested Activities</span>
                  <div className="text-slate-700 dark:text-slate-200">
                    <RichTextRenderer content={aiModalData.suggestedActivities} />
                  </div>
                </div>
              )}

              {aiModalData.differentiationSupport && (
                <div className="bg-emerald-50/50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60 rounded-2xl p-3.5 space-y-1">
                  <span className="font-black text-emerald-900 dark:text-emerald-200 text-xs uppercase tracking-wider block">Differentiation & Support</span>
                  <div className="text-slate-700 dark:text-slate-200">
                    <RichTextRenderer content={aiModalData.differentiationSupport} />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={onApply}
            className="px-5 py-2 bg-fuchsia-600 hover:bg-fuchsia-700 text-white rounded-xl text-xs font-black transition-all shadow-md cursor-pointer flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Apply to {aiModalData.targetType === 'unit' ? 'Unit Overview' : 'Lesson'}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

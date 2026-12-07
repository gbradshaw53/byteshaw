/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle2 } from 'lucide-react';

interface FinishAssessmentConfirmModalProps {
  isOpen: boolean;
  earned: number;
  max: number;
  canRetry: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

// Replaces the plain window.confirm() previously used here — a bare native
// dialog gave no sense of what was actually about to happen (what mark, if
// any recovery is possible), which is part of why clicking Finish wasn't
// registering as a deliberate, considered action for students.
export default function FinishAssessmentConfirmModal({
  isOpen,
  earned,
  max,
  canRetry,
  onCancel,
  onConfirm,
}: FinishAssessmentConfirmModalProps) {
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100010] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md overflow-y-auto animate-fade-in" id="finish-assessment-confirm-modal">
      <div className="my-auto bg-white border border-gray-200 rounded-2xl w-full max-w-md p-6 relative shadow-2xl text-slate-800 animate-scale-up">
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onCancel(); }}
          className="absolute top-4 right-4 text-gray-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-4 text-left">
          <div className="p-3 rounded-full shrink-0 bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1.5 flex-1">
            <h3 className="text-lg font-black text-slate-950 leading-tight">
              Finish this Assessment?
            </h3>
            <p className="text-sm text-slate-500 font-semibold leading-relaxed">
              Your current mark of <span className="text-slate-900 font-black">{earned} / {max}</span> will be submitted to your teacher's Markbook.
            </p>
          </div>
        </div>

        <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-3.5">
          <p className="text-xs text-amber-800 font-semibold leading-relaxed">
            {canRetry
              ? "You won't be able to change any answers afterwards, but you'll have another attempt available to reset into if you want to try again."
              : "You won't be able to change any answers afterwards, and you have no further attempts left to reset into."}
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onCancel(); }}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition-colors cursor-pointer border border-slate-200/50"
          >
            Keep Working
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onConfirm(); }}
            className="px-4 py-2 text-white rounded-xl text-xs font-black transition-colors cursor-pointer bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-200"
          >
            Submit {earned} / {max}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

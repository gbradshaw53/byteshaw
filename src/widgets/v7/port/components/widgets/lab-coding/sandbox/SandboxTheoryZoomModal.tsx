/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { createPortal } from 'react-dom';
import {
  X, Minimize2, BookOpen, Lightbulb, HelpCircle, Award, Info, Terminal, Sparkles
} from 'lucide-react';
import { Exercise, ExerciseSet } from '../../../../types';
import RichTextRenderer from '../../../../utils/formatRenderer';

interface SandboxTheoryZoomModalProps {
  isTheoryZoomed: boolean;
  setIsTheoryZoomed: (zoomed: boolean) => void;
  selectedExercise: Exercise;
  selectedExerciseIndex: number;
  selectedSet: ExerciseSet;
}

export function SandboxTheoryZoomModal({
  isTheoryZoomed,
  setIsTheoryZoomed,
  selectedExercise,
  selectedExerciseIndex,
  selectedSet,
}: SandboxTheoryZoomModalProps) {
  if (!isTheoryZoomed) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-fade-in" id="theory-guide-zoom-modal">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full h-[85vh] shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden text-slate-900 dark:text-slate-100 animate-fade-in">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 text-white px-6 py-4 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2.5">
            {(() => {
              switch (selectedExercise.guideIcon) {
                case 'Lightbulb': return <Lightbulb className="w-5 h-5 text-indigo-200 animate-pulse" />;
                case 'HelpCircle': return <HelpCircle className="w-5 h-5 text-indigo-200 animate-pulse" />;
                case 'Award': return <Award className="w-5 h-5 text-indigo-200 animate-pulse" />;
                case 'Info': return <Info className="w-5 h-5 text-indigo-200 animate-pulse" />;
                case 'Terminal': return <Terminal className="w-5 h-5 text-indigo-200 animate-pulse" />;
                case 'Sparkles': return <Sparkles className="w-5 h-5 text-indigo-200 animate-pulse" />;
                default: return <BookOpen className="w-5 h-5 text-indigo-200 animate-pulse" />;
              }
            })()}
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-indigo-200">
                Step {selectedExerciseIndex + 1} of {selectedSet?.exercises?.length || 1} • Theory & Concepts
              </div>
              <h3 className="font-extrabold text-base md:text-lg tracking-tight">{selectedExercise.title}</h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsTheoryZoomed(false)}
              className="text-white/85 hover:text-white hover:bg-white/15 p-1.5 rounded-lg transition-all cursor-pointer"
              title="Close distraction-free view"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-6 md:p-8 space-y-6 bg-slate-50 dark:bg-slate-950/20 text-slate-800 dark:text-slate-200">
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="leading-relaxed text-gray-800 dark:text-slate-200 prose prose-slate dark:prose-invert max-w-none text-sm md:text-base">
              <RichTextRenderer content={selectedExercise.guideContent || ''} />
            </div>

            {selectedExercise.guideImages && selectedExercise.guideImages.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                {selectedExercise.guideImages.map((imgUrl, imgIdx) => (
                  <div key={imgIdx} className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-md bg-white dark:bg-slate-900/80 p-2 flex items-center justify-center">
                    <img
                      src={imgUrl}
                      alt={`Theory Illustration ${imgIdx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-auto max-h-[300px] object-contain rounded-xl"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-100 dark:bg-slate-950/60 px-6 py-4 flex items-center justify-between border-t border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium select-none">
            Distraction-free learning mode
          </span>
          <button
            type="button"
            onClick={() => setIsTheoryZoomed(false)}
            className="flex items-center gap-1.5 py-2 px-5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white text-xs shadow-md transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
          >
            <Minimize2 size={13} />
            <span>Close Zoom View</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

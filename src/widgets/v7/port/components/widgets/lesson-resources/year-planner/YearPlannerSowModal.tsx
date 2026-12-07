import React from 'react';
import { createPortal } from 'react-dom';
import { Layers, X } from 'lucide-react';
import { CurriculumBlock, SectionConfig } from '../../../../types';
import { SchemeOfWorkBlock } from '../SchemeOfWorkBlock';

interface YearPlannerSowModalProps {
  activeSowModal: { topic: string; block: CurriculumBlock } | null;
  onClose: () => void;
  sowModalMode: 'editor' | 'preview';
  setSowModalMode: (mode: 'editor' | 'preview') => void;
  handleUpdateEmbeddedSowBlock: (updated: any) => void;
  allBlocks?: CurriculumBlock[];
  getBlockPathInfo?: (id: string) => string;
  sections?: SectionConfig[];
  /** Without this, SchemeOfWorkBlock's "New Lesson Plan" button silently
   * does nothing when the SOW is opened from here — its confirm handler
   * bails out as soon as curriculumActions.handleInsertBlockIntoPage is
   * missing, with no error surfaced anywhere. */
  curriculumActions?: { handleInsertBlockIntoPage?: (block: CurriculumBlock, targetYearGroup: string) => void };
}

export const YearPlannerSowModal: React.FC<YearPlannerSowModalProps> = ({
  activeSowModal,
  onClose,
  sowModalMode,
  setSowModalMode,
  handleUpdateEmbeddedSowBlock,
  allBlocks = [],
  getBlockPathInfo = () => '',
  sections = [],
  curriculumActions,
}) => {
  if (!activeSowModal) return null;

  return createPortal(
    <div className="fixed inset-0 z-[11000] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-slate-900 text-white border-b border-slate-800 flex items-center justify-between shrink-0 flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600/30 border border-indigo-500/40 rounded-2xl text-indigo-400">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 flex-wrap">
                <span>Scheme of Work: {activeSowModal.topic}</span>
                <span className="px-2 py-0.5 rounded-md bg-indigo-500/30 text-indigo-300 text-[10px] uppercase font-mono font-bold">
                  Window Editor
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Edit units, lessons, learning objectives & resources for this topic
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700 text-xs">
              <button
                type="button"
                onClick={() => setSowModalMode('editor')}
                className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  sowModalMode === 'editor' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                ✏️ Editor
              </button>
              <button
                type="button"
                onClick={() => setSowModalMode('preview')}
                className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  sowModalMode === 'preview' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                👁️ Preview
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
              title="Close window"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-50 dark:bg-slate-950">
          <SchemeOfWorkBlock
            block={activeSowModal.block}
            // Was hardcoded true regardless of mode — SchemeOfWorkView.tsx
            // gates its own teacher-only write actions (Link Lesson
            // Widget, New Lesson Plan, link an assessment widget, remove/
            // reorder links) on isTeacherMode alone, not isEditingSettings,
            // so "Preview" mode (meant to show what a student sees) was
            // still letting a teacher make and save real edits through
            // those buttons even though the full Editor UI itself was
            // correctly hidden.
            isTeacherMode={sowModalMode === 'editor'}
            isEditingSettings={sowModalMode === 'editor'}
            onUpdateBlock={handleUpdateEmbeddedSowBlock}
            getBlockPathInfo={getBlockPathInfo}
            sections={sections}
            allBlocks={allBlocks}
            curriculumActions={curriculumActions}
          />
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <span className="text-xs text-slate-400 font-medium">
            Changes are saved automatically to your Academic Year Planner.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer"
          >
            ✓ Save & Close Window
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
};

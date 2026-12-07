/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Split out of LessonPlannerBlock.tsx (which was over the project's
// 500-line convention) — the "Top Banner Header with Cover Image"
// section (title/edit-title, location/SOW-link chips, and the row of
// mode/export/import/run action buttons), extracted verbatim.

import React from 'react';
import { ClipboardList, Download, Upload, RotateCcw, Play, StopCircle, Folder, Link as LinkIcon, Sun, Moon, Edit3, Eye } from 'lucide-react';
import { CurriculumBlock, LessonPlannerData } from '../../../../types';
import lessonPlanningBanner from '../../../../assets/images/lesson_planning_banner_1785747588175.jpg';
import { LinkedSowSummary } from './lessonPlanSowLink';

interface LessonPlannerBannerHeaderProps {
  isLight: boolean;
  block: CurriculumBlock;
  data: LessonPlannerData;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  updateData: (fields: Partial<LessonPlannerData>) => void;
  blockLocation: string;
  sowContext: LinkedSowSummary | null;
  effectiveEditMode: boolean;
  isTeacherMode: boolean;
  isRunning: boolean;
  onStartRun: () => void;
  onStopRun: () => void;
  onSetIsEditing: React.Dispatch<React.SetStateAction<boolean>>;
  onOpenExportModal: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onImportJsonFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onImportJsonClick: () => void;
  onExportJson: () => void;
  onResetToDefault: () => void;
}

export function LessonPlannerBannerHeader({
  isLight, block, data, onUpdateBlock, updateData, blockLocation, sowContext, effectiveEditMode,
  isTeacherMode, isRunning, onStartRun, onStopRun, onSetIsEditing, onOpenExportModal,
  fileInputRef, onImportJsonFile, onImportJsonClick, onExportJson, onResetToDefault,
}: LessonPlannerBannerHeaderProps) {
  return (
    <div className={`relative overflow-hidden border-b ${isLight ? 'border-amber-300' : 'border-amber-500/30'} bg-gradient-to-r ${isLight ? 'from-amber-100 via-amber-50 to-white' : 'from-amber-950/90 via-amber-900/90 to-slate-900'} min-h-[150px]`}>
      <img
        src={lessonPlanningBanner}
        alt="Lesson Planning Topic Banner"
        referrerPolicy="no-referrer"
        className={`absolute inset-0 w-full h-full object-cover object-center pointer-events-none ${isLight ? 'opacity-15 mix-blend-multiply' : 'opacity-30 mix-blend-overlay'}`}
      />
      <div className={`absolute inset-0 pointer-events-none bg-gradient-to-r ${isLight ? 'from-amber-100/90 via-white/70 to-white/90' : 'from-amber-950/90 via-slate-900/70 to-slate-950/90'}`} />

      <div className={`relative z-10 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 ${isLight ? 'text-slate-900' : 'text-white'}`}>
        <div className="space-y-1.5 max-w-xl">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`p-2 backdrop-blur-md rounded-xl border shadow-xs ${isLight ? 'bg-amber-500/10 text-amber-700 border-amber-400/40' : 'bg-amber-500/20 text-amber-200 border-amber-400/30'}`}>
              <ClipboardList className="w-5 h-5" />
            </span>
            <span className={`text-xs font-black uppercase tracking-widest px-2.5 py-1 rounded-lg border ${isLight ? 'text-amber-800 bg-amber-100 border-amber-300' : 'text-amber-200 bg-black/40 border-amber-500/30'}`}>
              Lesson Planning Framework
            </span>
            {blockLocation && (
              <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1.5 shadow-xs ${isLight ? 'text-amber-800 bg-amber-100 border-amber-300' : 'text-amber-200 bg-black/50 border-amber-500/40'}`}>
                <Folder className={`w-3.5 h-3.5 shrink-0 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
                <span>Stored in: <strong className={`font-black ${isLight ? 'text-amber-900' : 'text-amber-100'}`}>{blockLocation}</strong></span>
              </span>
            )}
            {sowContext && (
              <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1.5 shadow-xs ${isLight ? 'text-teal-800 bg-teal-100 border-teal-300' : 'text-teal-200 bg-teal-950/70 border-teal-500/40'}`}>
                <LinkIcon className={`w-3.5 h-3.5 shrink-0 ${isLight ? 'text-teal-600' : 'text-teal-400'}`} />
                <span>Linked SOW: <strong className={`font-black ${isLight ? 'text-teal-900' : 'text-teal-100'}`}>{sowContext.lessonTitle || sowContext.unitTitle}</strong></span>
              </span>
            )}
          </div>

          {effectiveEditMode ? (
            <div className="space-y-1 pt-0.5">
              <label className={`text-[10px] font-black uppercase tracking-wider ${isLight ? 'text-amber-700' : 'text-amber-300/80'}`}>Widget Title:</label>
              <input
                type="text"
                value={block.title || ''}
                onChange={(e) => {
                  const newTitle = e.target.value;
                  onUpdateBlock({
                    ...block,
                    title: newTitle,
                    lessonPlannerData: { ...data, subjectTopic: newTitle }
                  });
                }}
                placeholder="Enter Widget Title..."
                className={`w-full border rounded-xl px-3.5 py-1.5 text-lg sm:text-xl font-black focus:outline-none shadow-inner ${isLight ? 'bg-white border-amber-300 focus:border-amber-500 text-slate-900' : 'bg-black/60 border-amber-400/60 focus:border-amber-300 text-white'}`}
              />
            </div>
          ) : (
            <h2 className={`text-xl sm:text-2xl font-black tracking-tight drop-shadow-xs ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {block.title || data.subjectTopic || 'Structured Lesson Plan'}
            </h2>
          )}

          <p className={`text-xs font-medium leading-relaxed drop-shadow-xs ${isLight ? 'text-amber-900/80' : 'text-amber-100/90'}`}>
            Pedagogical lesson delivery framework: Context, Intent, Phase Sequencing with Linked Widgets, Inclusivity, and Reflective Impact.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode / Edit Mode Toggle for Teachers */}
          {isTeacherMode && !isRunning && (
            <button
              type="button"
              onClick={() => onSetIsEditing((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition-all border cursor-pointer shadow-sm backdrop-blur-md active:scale-95 ${
                effectiveEditMode
                  ? isLight
                    ? 'bg-amber-600 hover:bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-950/20'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-400 shadow-md shadow-amber-950/40'
                  : isLight
                    ? 'bg-white/80 hover:bg-white text-slate-900 border-amber-300'
                    : 'bg-black/40 hover:bg-black/60 text-white border-white/20'
              }`}
              title={effectiveEditMode ? 'Switch to normal presentation view (read-only on page)' : 'Switch to edit mode to customize sections, text, and phases'}
            >
              {effectiveEditMode ? (
                <>
                  <Eye className={`w-3.5 h-3.5 ${isLight ? 'text-white' : 'text-slate-950'}`} />
                  <span>Normal View</span>
                </>
              ) : (
                <>
                  <Edit3 className={`w-3.5 h-3.5 ${isLight ? 'text-amber-600' : 'text-amber-300'}`} />
                  <span>Edit Plan</span>
                </>
              )}
            </button>
          )}

          <button
            onClick={() => updateData({ theme: isLight ? 'dark' : 'light' })}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer shadow-sm backdrop-blur-md ${isLight ? 'bg-white/70 hover:bg-white text-slate-900 border-amber-300' : 'bg-black/40 hover:bg-black/60 text-white border-white/20'}`}
            title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {isLight ? <Moon className="w-3.5 h-3.5 text-amber-600" /> : <Sun className="w-3.5 h-3.5 text-amber-300" />}
            <span>{isLight ? 'Dark Mode' : 'Light Mode'}</span>
          </button>

          {!isRunning ? (
            <button
              onClick={onStartRun}
              disabled={(data.phases || []).length === 0}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-black rounded-xl text-xs transition-all cursor-pointer shadow-md shadow-emerald-950/40 active:scale-95"
              title="Run this lesson live: times each phase and beeps when it's time to move on"
            >
              <Play className="w-3.5 h-3.5 text-slate-950" />
              <span>Run Lesson</span>
            </button>
          ) : (
            <button
              onClick={onStopRun}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-black rounded-xl text-xs transition-all cursor-pointer shadow-md active:scale-95"
              title="Stop the live lesson run"
            >
              <StopCircle className="w-3.5 h-3.5" />
              <span>Stop Run</span>
            </button>
          )}

          <button
            onClick={onOpenExportModal}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs transition-all cursor-pointer shadow-md shadow-amber-950/40 active:scale-95"
            title="Export lesson plan for OneNote, Word, or PDF"
          >
            <Download className="w-3.5 h-3.5 text-slate-950" />
            <span>Export Lesson Plan</span>
          </button>

          {isTeacherMode && (
            <>
              <input ref={fileInputRef} type="file" accept="application/json" onChange={onImportJsonFile} className="hidden" />
              <button
                onClick={onImportJsonClick}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer shadow-sm backdrop-blur-md ${isLight ? 'bg-white/70 hover:bg-white text-slate-900 border-amber-300' : 'bg-black/40 hover:bg-black/60 text-white border-white/20'}`}
                title="Import a lesson plan from a JSON file — replaces the current plan"
              >
                <Upload className={`w-3.5 h-3.5 ${isLight ? 'text-amber-600' : 'text-amber-300'}`} />
                <span>Import JSON</span>
              </button>
              <button
                onClick={onExportJson}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer shadow-sm backdrop-blur-md ${isLight ? 'bg-white/70 hover:bg-white text-slate-900 border-amber-300' : 'bg-black/40 hover:bg-black/60 text-white border-white/20'}`}
                title="Download this lesson plan's full data as a JSON file"
              >
                <Download className={`w-3.5 h-3.5 ${isLight ? 'text-amber-600' : 'text-amber-300'}`} />
                <span>Export JSON</span>
              </button>
              {effectiveEditMode && (
                <button
                  onClick={onResetToDefault}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer shadow-sm backdrop-blur-md ${isLight ? 'bg-white/70 hover:bg-white text-slate-900 border-amber-300' : 'bg-black/40 hover:bg-black/60 text-white border-white/20'}`}
                  title="Reset plan to standard framework template"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${isLight ? 'text-amber-600' : 'text-amber-300'}`} />
                  <span>Reset Template</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Eye, PenSquare, ClipboardCheck, KeyRound, Smartphone, RotateCcw } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { PrepCodingEditorPanel } from './PrepCodingEditorPanel';
import { PrepCodingStudentView } from './PrepCodingStudentView';
import { PrepCodingTeacherReviewModal } from './PrepCodingTeacherReviewModal';
import { clearPrepProgress } from './usePrepCodingState';
import { isStaffRole } from '../../../../utils/userRoles';
import { getImpersonationState } from '../../../../utils/viewAsStudent';

interface PrepCodingBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange: (points: number) => void;
  themeMode?: 'light' | 'dark' | 'sepia';
  sectionId?: string;
  userRole?: string;
}

/** Prep Coding: a teacher sets coding prep/homework questions, students
 * write and submit code per question, and (if switched on) the AI gives an
 * instant suggested mark + feedback. The teacher reviews the real code in
 * Review Submissions, gives the final mark and written feedback, which the
 * student then sees. "Preview" shows the real student view — side-effect
 * free, since every score-saving path checks isStaffRole(userRole) — with
 * extra teacher-only options (answers, phone width, reset). */
export function PrepCodingBlock({ block, isTeacherMode, onUpdateBlock, onStudentScoreChange, themeMode = 'light', sectionId, userRole }: PrepCodingBlockProps) {
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [isReviewing, setIsReviewing] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [phone, setPhone] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);

  if (!block.prepCodingData) return null;
  const isPreviewing = isTeacherMode && mode === 'preview';
  // Teachers/admins (not while viewing the site as a student).
  const isStaff = isStaffRole(userRole) && !getImpersonationState();
  const seg = (on: boolean) => `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${on ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`;
  const chip = (on: boolean) => `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${on ? 'bg-amber-500 border-amber-500 text-white' : 'border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-200 hover:bg-amber-100/60 dark:hover:bg-amber-950/40'}`;

  const studentView = (
    <PrepCodingStudentView
      key={previewKey}
      block={block}
      onStudentScoreChange={onStudentScoreChange}
      userRole={userRole}
      sectionId={sectionId}
      themeMode={themeMode}
      previewShowAnswers={isPreviewing && showAnswers}
    />
  );

  return (
    <div className="space-y-4 text-left" id={`block-prep-coding-${block.id}`}>
      {isTeacherMode && (
        <div className="max-w-5xl mx-auto space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              <button type="button" onClick={() => setMode('edit')} className={seg(mode === 'edit')}><PenSquare className="w-4 h-4" /> Edit</button>
              <button type="button" onClick={() => setMode('preview')} className={seg(mode === 'preview')}><Eye className="w-4 h-4" /> Preview as student</button>
            </div>
            <button type="button" onClick={() => setIsReviewing(true)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 text-white text-sm font-semibold shadow-sm cursor-pointer">
              <ClipboardCheck className="w-4 h-4" /> Review submissions
            </button>
          </div>
          {isPreviewing && (
            <div className="flex flex-wrap items-center gap-2 px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30">
              <span className="text-xs font-semibold text-amber-900 dark:text-amber-200 mr-1">Student preview, nothing is saved or marked against a student.</span>
              <button type="button" onClick={() => setShowAnswers((v) => !v)} className={chip(showAnswers)}><KeyRound className="w-3.5 h-3.5" /> Show answers &amp; mark schemes</button>
              <button type="button" onClick={() => setPhone((v) => !v)} className={chip(phone)}><Smartphone className="w-3.5 h-3.5" /> Phone width</button>
              <button type="button" onClick={() => { clearPrepProgress(block.id); setPreviewKey((k) => k + 1); }} className={chip(false)}><RotateCcw className="w-3.5 h-3.5" /> Reset my preview answers</button>
            </div>
          )}
        </div>
      )}

      {/* Staff outside the page builder still get to the submissions. */}
      {!isTeacherMode && isStaff && (
        <div className="max-w-4xl mx-auto flex items-center justify-end gap-2">
          <span className="text-xs text-slate-500">You're seeing the student view.</span>
          <button type="button" onClick={() => setIsReviewing(true)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 text-white text-sm font-semibold shadow-sm cursor-pointer">
            <ClipboardCheck className="w-4 h-4" /> Review submissions
          </button>
        </div>
      )}

      {isReviewing && <PrepCodingTeacherReviewModal block={block} sectionId={sectionId} onClose={() => setIsReviewing(false)} />}

      {isTeacherMode && mode === 'edit' ? (
        <PrepCodingEditorPanel block={block} onUpdateBlock={onUpdateBlock} />
      ) : isPreviewing && phone ? (
        <div className="mx-auto w-[390px] max-w-full rounded-[2rem] border-[10px] border-slate-900 dark:border-slate-700 shadow-2xl overflow-hidden bg-slate-50 dark:bg-slate-950">
          <div className="max-h-[760px] overflow-y-auto p-3">{studentView}</div>
        </div>
      ) : (
        studentView
      )}
    </div>
  );
}

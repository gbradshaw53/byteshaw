/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { X, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { fetchProgressForBlocks, StudentProgressRecord } from '../../../../utils/widgetProgressSync';
import { CPU_COMPONENTS, VON_NEUMANN_QUIZ, FETCH_EXECUTE_STEPS_MAX } from './cpuWalkthroughContent';

interface CpuWalkthroughTeacherReviewProps {
  blockId: string;
  onClose: () => void;
}

interface PageData {
  matchedIds?: string[];
  quizAnswers?: Record<string, number>;
  correctCount?: number;
  writtenAnswers?: Record<string, string>;
  writtenGrades?: Record<string, { score: number; feedback: string }>;
}

/** Staff-facing "check progress and work produced" panel for the CPU
 * walkthrough — reads every student's saved work across all three pages
 * (widgetProgressSync.ts's generic backup, not just the rolled-up
 * Markbook mark) so a teacher can see actual written answers and activity
 * progress, not just a number. */
export function CpuWalkthroughTeacherReview({ blockId, onClose }: CpuWalkthroughTeacherReviewProps) {
  const [records, setRecords] = useState<StudentProgressRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedStudent, setExpandedStudent] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchProgressForBlocks([
      `${blockId}_cpu_components`,
      `${blockId}_cpu_von_neumann`,
      `${blockId}_cpu_fetch_execute`,
    ]).then((result) => {
      if (active) { setRecords(result); setLoading(false); }
    });
    return () => { active = false; };
  }, [blockId]);

  const byStudent = new Map<string, { studentName: string; pages: Record<string, PageData> }>();
  records.forEach((r) => {
    const entry = byStudent.get(r.studentId) || { studentName: r.studentName, pages: {} };
    const pageKey = r.blockId.endsWith('_cpu_components') ? 'components' : r.blockId.endsWith('_cpu_von_neumann') ? 'von_neumann' : 'fetch_execute';
    entry.pages[pageKey] = (r.data as PageData) || {};
    byStudent.set(r.studentId, entry);
  });
  const students = [...byStudent.entries()].sort((a, b) => a[1].studentName.localeCompare(b[1].studentName));

  return (
    <div className="fixed inset-0 z-[100010] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl max-h-[85vh] rounded-2xl flex flex-col shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-base font-black text-white">CPU Walkthrough — Student Work</h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-3">
          {loading && (
            <div className="flex items-center justify-center gap-2 text-slate-400 text-sm py-8">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading student work...
            </div>
          )}
          {!loading && students.length === 0 && (
            <p className="text-sm text-slate-500 text-center py-8">No student has started this yet.</p>
          )}
          {students.map(([studentId, { studentName, pages }]) => {
            const isOpen = expandedStudent === studentId;
            return (
              <div key={studentId} className="bg-slate-800/60 border border-slate-700 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedStudent(isOpen ? null : studentId)}
                  className="w-full flex items-center justify-between px-4 py-3 text-left cursor-pointer hover:bg-slate-800"
                >
                  <span className="text-sm font-bold text-white">{studentName}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 space-y-4 border-t border-slate-700 pt-3">
                    <ReviewSection
                      title="Part 1 — Components"
                      progressLabel={`${pages.components?.matchedIds?.length || 0}/${CPU_COMPONENTS.length} matched`}
                      page={pages.components}
                    />
                    <ReviewSection
                      title="Part 2 — Von Neumann"
                      progressLabel={`${Object.values(pages.von_neumann?.quizAnswers || {}).length}/${VON_NEUMANN_QUIZ.length} quiz answers`}
                      page={pages.von_neumann}
                    />
                    <ReviewSection
                      title="Part 3 — Fetch-Execute"
                      progressLabel={`${pages.fetch_execute?.correctCount || 0}/${FETCH_EXECUTE_STEPS_MAX} steps ordered`}
                      page={pages.fetch_execute}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ReviewSection({ title, progressLabel, page }: { title: string; progressLabel: string; page?: PageData }) {
  if (!page) {
    return (
      <div>
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">{title}</h4>
        <p className="text-xs text-slate-600 mt-1">Not started</p>
      </div>
    );
  }
  const answers = page.writtenAnswers || {};
  const grades = page.writtenGrades || {};
  const answeredIds = Object.keys(answers).filter((id) => answers[id]?.trim());

  return (
    <div>
      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">{title}</h4>
      <p className="text-xs text-slate-500 mt-0.5">{progressLabel}</p>
      {answeredIds.map((id) => (
        <div key={id} className="mt-2 bg-slate-900 border border-slate-700 rounded-lg p-3">
          <p className="text-xs text-slate-300 whitespace-pre-wrap">{answers[id]}</p>
          {grades[id] ? (
            <p className="text-xs text-emerald-400 font-bold mt-2">{grades[id].score}/5 &middot; {grades[id].feedback}</p>
          ) : (
            <p className="text-xs text-amber-400 font-bold mt-2">Not yet AI-marked</p>
          )}
        </div>
      ))}
    </div>
  );
}

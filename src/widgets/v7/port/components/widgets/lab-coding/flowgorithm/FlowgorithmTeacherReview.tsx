/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { X, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { fetchProgressForBlocks, StudentProgressRecord } from '../../../../utils/widgetProgressSync';
import { Subroutine, generatePseudocode } from './evaluator';

interface FlowgorithmTeacherReviewProps {
  blockId: string;
  onClose: () => void;
}

interface PageData {
  subroutines?: Subroutine[];
}

/** A flowchart counts as "real work" once it has more than the bare
 * Start/End canvas a brand-new widget starts with, or more than one
 * subroutine — matches how a teacher would eyeball it, without needing a
 * pass/fail target the way a graded exercise would (this is a free-form
 * practice tool, not a scored one). */
function hasRealWork(subroutines: Subroutine[] | undefined): boolean {
  if (!subroutines || subroutines.length === 0) return false;
  return subroutines.length > 1 || subroutines.some((s) => s.blocks.length > 2);
}

/** Staff-facing "what have students actually built" panel — reads every
 * student's saved flowchart via widgetProgressSync.ts's generic per-student
 * backup (see useFlowgorithmData.ts), the same mechanism CPU Walkthrough's
 * own review panel uses. Shows each subroutine's pseudocode rather than
 * re-rendering the full interactive canvas for arbitrary student data —
 * enough to see the actual logic without the risk of embedding a live,
 * editable canvas in read-only mode. */
export function FlowgorithmTeacherReview({ blockId, onClose }: FlowgorithmTeacherReviewProps) {
  const [records, setRecords] = useState<StudentProgressRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedStudent, setExpandedStudent] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchProgressForBlocks([`${blockId}_flowgorithm`]).then((result) => {
      if (active) { setRecords(result); setLoading(false); }
    });
    return () => { active = false; };
  }, [blockId]);

  const students = records
    .map((r) => ({ studentId: r.studentId, studentName: r.studentName, data: (r.data as PageData) || {}, savedAt: r.savedAt }))
    .sort((a, b) => a.studentName.localeCompare(b.studentName));

  return (
    <div className="fixed inset-0 z-[100010] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl max-h-[85vh] rounded-2xl flex flex-col shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-base font-black text-white">Flowgorithm — Student Work</h3>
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
            <p className="text-sm text-slate-500 text-center py-8">No student has saved any work here yet.</p>
          )}
          {students.map(({ studentId, studentName, data, savedAt }) => {
            const isOpen = expandedStudent === studentId;
            const completed = hasRealWork(data.subroutines);
            return (
              <div key={studentId} className="bg-slate-800/60 border border-slate-700 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedStudent(isOpen ? null : studentId)}
                  className="w-full flex items-center justify-between px-4 py-3 text-left cursor-pointer hover:bg-slate-800"
                >
                  <span className="text-sm font-bold text-white flex items-center gap-2">
                    {studentName}
                    <span className={`text-[10px] font-black uppercase px-1.5 py-0.5 rounded ${completed ? 'bg-emerald-950/60 text-emerald-400' : 'bg-slate-700 text-slate-400'}`}>
                      {completed ? 'Has work' : 'Blank / not started'}
                    </span>
                  </span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 space-y-3 border-t border-slate-700 pt-3">
                    <p className="text-[11px] text-slate-500">Last saved: {savedAt ? new Date(savedAt).toLocaleString() : 'unknown'}</p>
                    {(data.subroutines || []).map((sub, i) => (
                      <div key={i}>
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">{sub.name}</h4>
                        <pre className="mt-1 text-[11px] text-slate-300 bg-slate-950 border border-slate-700 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
                          {generatePseudocode(sub.blocks) || '(empty)'}
                        </pre>
                      </div>
                    ))}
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

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Loader2, CheckCircle2, XCircle, Pencil, Save, Users } from 'lucide-react';
import { FlowchartPracticeQuestionItem } from '../../../../types';
import { FlowchartCanvas } from '../../lesson-resources/flowchart/FlowchartCanvas';
import {
  fetchFlowchartPracticeSubmissions, overrideFlowchartPracticeScore,
  FlowchartPracticeStudentSubmission,
} from '../../../../utils/flowchartPracticeSubmissions';

interface FlowchartPracticeReviewModalProps {
  blockId: string;
  blockTitle: string;
  questions: FlowchartPracticeQuestionItem[];
  onClose: () => void;
}

/**
 * Teacher-only review panel — lets a teacher actually SEE what a student
 * built for each Flowchart Practice question, alongside the AI's own
 * score/feedback, and correct that score if the AI marked it wrong (it
 * sometimes does). Previously there was no way to see a student's canvas
 * at all outside sitting at their own device — it only ever lived in that
 * browser's localStorage. Reads/writes via
 * server/routes/flowchartPracticeSubmissionRoutes.ts.
 */
export function FlowchartPracticeReviewModal({ blockId, blockTitle, questions, onClose }: FlowchartPracticeReviewModalProps) {
  const [loading, setLoading] = useState(true);
  const [submissions, setSubmissions] = useState<FlowchartPracticeStudentSubmission[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [draftScore, setDraftScore] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchFlowchartPracticeSubmissions(blockId)
      .then((data) => {
        if (cancelled) return;
        setSubmissions(data);
        if (data.length > 0) setSelectedStudentId((prev) => prev || data[0].studentId);
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [blockId]);

  const selectedSubmission = useMemo(
    () => submissions.find((s) => s.studentId === selectedStudentId) || null,
    [submissions, selectedStudentId],
  );

  const totalsFor = (s: FlowchartPracticeStudentSubmission) => {
    const values = Object.values(s.questions || {});
    const earned = values.reduce((sum, q) => sum + (q.score || 0), 0);
    const max = questions.reduce((sum, q) => sum + (q.marks || 5), 0);
    return { earned, max };
  };

  const handleStartEdit = (questionId: string, currentScore: number) => {
    setEditingQuestionId(questionId);
    setDraftScore(String(currentScore));
    setSaveError(null);
  };

  const handleSaveOverride = async (questionId: string) => {
    if (!selectedSubmission) return;
    const score = Number(draftScore);
    if (Number.isNaN(score) || score < 0) return;
    setSaving(true);
    setSaveError(null);
    const result = await overrideFlowchartPracticeScore({ studentId: selectedSubmission.studentId, blockId, questionId, score });
    if (result.success) {
      setSubmissions((prev) => prev.map((s) => (
        s.studentId !== selectedSubmission.studentId ? s : {
          ...s,
          questions: {
            ...s.questions,
            [questionId]: {
              ...s.questions[questionId],
              score,
              correct: score >= (s.questions[questionId]?.maxScore || 5),
              teacherOverridden: true,
            },
          },
        }
      )));
      setEditingQuestionId(null);
    } else {
      // Previously a rejected save just silently left the edit box open
      // with no explanation — reported as "review not recording results",
      // indistinguishable from the save having actually worked but the UI
      // forgetting to reflect it.
      setSaveError(result.error || 'Could not save — please try again.');
    }
    setSaving(false);
  };

  return createPortal(
    <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-fade-in" onClick={onClose}>
      <div
        className="w-full max-w-5xl h-[85vh] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-cyan-600 dark:text-cyan-400">Review Student Work</span>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">{blockTitle}</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 flex">
          {/* Student list */}
          <div className="w-56 shrink-0 border-r border-slate-200 dark:border-slate-800 overflow-y-auto p-2 space-y-1">
            {loading ? (
              <div className="flex items-center justify-center py-8 text-slate-400"><Loader2 className="w-4 h-4 animate-spin" /></div>
            ) : submissions.length === 0 ? (
              <div className="text-center py-8 px-2 text-xs text-slate-400 font-medium flex flex-col items-center gap-2">
                <Users className="w-5 h-5" />
                No submissions yet.
              </div>
            ) : (
              submissions.map((s) => {
                const { earned, max } = totalsFor(s);
                const isActive = s.studentId === selectedStudentId;
                return (
                  <button
                    key={s.studentId}
                    type="button"
                    onClick={() => { setSelectedStudentId(s.studentId); setEditingQuestionId(null); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      isActive ? 'bg-cyan-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="truncate">{s.studentName}</div>
                    <div className={`text-[10px] font-semibold ${isActive ? 'text-cyan-100' : 'text-slate-400'}`}>{earned} / {max} marks</div>
                  </button>
                );
              })
            )}
          </div>

          {/* Selected student's questions */}
          <div className="flex-1 min-w-0 overflow-y-auto p-4 space-y-4">
            {!selectedSubmission ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400 font-medium">
                {loading ? '' : 'Select a student to review their work.'}
              </div>
            ) : (
              questions.map((q, idx) => {
                const submission = selectedSubmission.questions[q.id];
                return (
                  <div key={q.id} className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                    <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Q{idx + 1}. {q.question}</span>
                      {editingQuestionId === q.id && saveError && (
                        <span className="w-full text-[10px] text-rose-600 dark:text-rose-400 font-semibold">⚠ {saveError}</span>
                      )}
                      {submission ? (
                        <div className="flex items-center gap-2 shrink-0">
                          {submission.correct ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <XCircle className="w-4 h-4 text-amber-500" />
                          )}
                          {editingQuestionId === q.id ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min={0}
                                max={submission.maxScore}
                                value={draftScore}
                                onChange={(e) => setDraftScore(e.target.value)}
                                className="w-14 text-xs font-bold border border-slate-300 dark:border-slate-700 rounded-lg px-1.5 py-0.5 bg-white dark:bg-slate-900"
                                autoFocus
                              />
                              <span className="text-[10px] text-slate-400">/ {submission.maxScore}</span>
                              <button
                                type="button"
                                onClick={() => handleSaveOverride(q.id)}
                                disabled={saving}
                                className="p-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:opacity-50"
                                title="Save corrected score"
                              >
                                <Save className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleStartEdit(q.id, submission.score)}
                              className="flex items-center gap-1 text-xs font-black text-slate-700 dark:text-slate-200 hover:text-cyan-600 dark:hover:text-cyan-400 cursor-pointer"
                              title="Override this score"
                            >
                              {submission.score} / {submission.maxScore}
                              <Pencil className="w-3 h-3 opacity-50" />
                            </button>
                          )}
                          {submission.teacherOverridden && (
                            <span className="text-[9px] font-black uppercase tracking-wider text-cyan-600 bg-cyan-50 dark:bg-cyan-950/40 px-1.5 py-0.5 rounded">Overridden</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Not attempted</span>
                      )}
                    </div>

                    {submission ? (
                      <>
                        <div className="h-64 border-b border-slate-200 dark:border-slate-800 pointer-events-none select-none bg-slate-50/50 dark:bg-slate-950/30">
                          <FlowchartCanvas
                            data={{ shapes: submission.shapes, connectors: submission.connectors }}
                            setData={() => {}}
                            selectedIds={[]}
                            setSelectedIds={() => {}}
                            editingShapeId={null}
                            setEditingShapeId={() => {}}
                            isConnecting={false}
                            setIsConnecting={() => {}}
                            connectorType="straight"
                            pushState={() => {}}
                            onAddShapeAt={() => {}}
                            canvasTheme="light"
                          />
                        </div>
                        <p className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{submission.feedback}</p>
                      </>
                    ) : (
                      <div className="h-16 flex items-center justify-center text-xs text-slate-400">This student hasn't submitted this question yet.</div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

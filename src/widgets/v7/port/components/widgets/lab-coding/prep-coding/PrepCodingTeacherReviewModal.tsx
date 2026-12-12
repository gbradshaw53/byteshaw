/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Users, X, Loader2, Search, RefreshCw, Check, Save, Undo2, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiFetch } from '../../../../utils/api';
import { getFreshIdToken } from '../../../../utils/firebaseClient';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../../utils/safeStorage';
import { CurriculumBlock } from '../../../../types';
import { saveTeacherReview, TeacherReview, unsubmitPrep } from './prepCodingApi';
import { AutoGrowTextarea } from '../../assessments/assessment-block/AutoGrowTextarea';
import { PrepReviewQuestionCard, PrepAiMark } from './PrepReviewQuestionCard';
import { StudentFace } from './PrepCodeView';
import { appConfirm } from '../../../../utils/appDialog';

interface Work {
  studentId: string;
  studentName: string;
  classId: string | null;
  yearGroupId: string | null;
  updatedAt: string | null;
  photoUrl?: string | null;
  aiMarks: PrepAiMark[];
  teacherReview?: TeacherReview | null;
}
interface WorkResponse {
  work: Work[];
  yearGroups: Record<string, { name: string; sectionId: string | null }>;
  classes: Record<string, string>;
}

const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—');

/** The most recent submission per question for one student — aiMarks is a
 * flat, time-ordered log (every resubmission appends, same as HTML
 * widgets' own aiMarks), so a question answered twice has two entries;
 * only the latest one is what the teacher should actually be marking. */
function latestPerQuestion(marks: PrepAiMark[]): Map<string, PrepAiMark> {
  const out = new Map<string, PrepAiMark>();
  for (const m of marks) {
    const existing = out.get(m.question);
    if (!existing || m.at > existing.at) out.set(m.question, m);
  }
  return out;
}

/** Staff: every student's submitted code for one Prep Coding widget, the
 * AI's suggested mark/feedback per question, and an editable "final mark"
 * per question the teacher allocates — reuses the exact same per-student
 * "work" record and GET /api/html-widget-work/:blockId endpoint HTML
 * widgets already use for teacher review (see HtmlAppStudentWorkModal.tsx,
 * which this is adapted from), since recordAiMark's storage shape isn't
 * specific to HTML widgets despite the route's name. Saving calls the
 * staff-only PATCH /api/assessment-scores/:studentId/:blockId route
 * (assessmentScoreRoutes.ts) to overwrite whatever AI-suggested total is
 * currently recorded with the teacher's own allocated total. */
export function PrepCodingTeacherReviewModal({ block, sectionId, onClose }: { block: CurriculumBlock; sectionId?: string; onClose: () => void }) {
  const blockId = block.id;
  const blockTitle = block.title || block.prepCodingData?.title || 'Prep Coding';
  const questions = block.prepCodingData?.questions || [];

  const [resp, setResp] = useState<WorkResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const prefKey = `cs_student_work_year_${blockId}`;
  const [year, setYear] = useState<string | null>(() => safeLocalStorageGet(prefKey));
  const [cls, setCls] = useState('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [allocated, setAllocated] = useState<Record<string, number>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [overall, setOverall] = useState('');
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [unsubmitting, setUnsubmitting] = useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const token = await getFreshIdToken();
      const res = await apiFetch(`/api/html-widget-work/${encodeURIComponent(blockId)}`, { headers: { 'Authorization': `Bearer ${token || ''}`, 'x-school-id': localStorage.getItem('cs_school_id') || 'default-school' } });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not load student submissions.');
      setResp(data);
      setYear((y) => {
        if (y) return y;
        const here = Object.entries(data.yearGroups || {}).find(([, g]: any) => g.sectionId && g.sectionId === sectionId);
        return here ? here[0] : 'all';
      });
    } catch (e) { setError(e instanceof Error ? e.message : String(e)); } finally { setLoading(false); }
  }, [blockId, sectionId]);
  useEffect(() => { load(); }, [load]);

  const chooseYear = (y: string) => { setYear(y); setCls('all'); safeLocalStorageSet(prefKey, y); };
  const yearName = (id: string | null) => (id && resp?.yearGroups[id]?.name) || 'No year group';
  const className = (id: string | null) => (id && resp?.classes[id]) || 'No class';

  const work = resp?.work || [];
  const shown = work.filter((w) =>
    (year === 'all' || !year || w.yearGroupId === year) &&
    (cls === 'all' || w.classId === cls) &&
    (!query || w.studentName.toLowerCase().includes(query.toLowerCase())));
  const classesHere = [...new Set(work.filter((w) => year === 'all' || !year || w.yearGroupId === year).map((w) => w.classId).filter(Boolean) as string[])];
  const current = shown.find((w) => w.studentId === selected) || shown[0] || null;
  const currentLatest = useMemo(() => (current ? latestPerQuestion(current.aiMarks) : new Map<string, PrepAiMark>()), [current]);
  const sel = 'px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-bold text-slate-800 dark:text-white';

  // Seed the editable "allocated marks" from the AI's own suggestion
  // whenever the selected student changes, so a teacher who agrees with
  // every suggestion can just hit Save without touching anything.
  useEffect(() => {
    if (!current) { setAllocated({}); setComments({}); setOverall(''); return; }
    // Feedback already given wins; otherwise start from the AI's suggestion.
    const prior = current.teacherReview?.byQuestion || {};
    const seeded: Record<string, number> = {};
    const seededComments: Record<string, string> = {};
    questions.forEach((q) => {
      const m = currentLatest.get(q.prompt);
      const given = prior[q.id];
      seeded[q.id] = given && given.marks !== null ? given.marks : m ? m.marks : 0;
      seededComments[q.id] = given?.comment || '';
    });
    setAllocated(seeded);
    setComments(seededComments);
    setOverall(current.teacherReview?.overall || '');
    setSaveState('idle');
    setSaveError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.studentId]);

  const combinedMax = questions.reduce((sum, q) => sum + q.maxMarks, 0);
  const combinedAllocated = questions.reduce((sum, q) => sum + (allocated[q.id] || 0), 0);

  const handleSave = async () => {
    if (!current) return;
    setSaveState('saving');
    setSaveError(null);
    try {
      const token = await getFreshIdToken();
      const res = await apiFetch(`/api/assessment-scores/${encodeURIComponent(current.studentId)}/${encodeURIComponent(blockId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token || ''}`, 'x-school-id': localStorage.getItem('cs_school_id') || 'default-school' },
        body: JSON.stringify({ earned: combinedAllocated, max: combinedMax, blockTitle, blockType: 'quiz', sectionId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not save the allocated mark.');
      // Written feedback (and the per-question marks) for the student to see.
      const byQuestion = Object.fromEntries(questions.map((q) => [q.id, { marks: allocated[q.id] ?? null, comment: comments[q.id] || '' }]));
      const review = await saveTeacherReview(blockId, current.studentId, { byQuestion, overall });
      setResp((r) => r && ({ ...r, work: r.work.map((w) => (w.studentId === current.studentId ? { ...w, teacherReview: review } : w)) }));
      setSaveState('saved');
    } catch (e) {
      setSaveState('error');
      setSaveError(e instanceof Error ? e.message : String(e));
    }
  };

  // Let the student redo one question (by its task text) or all of them.
  const handleUnsubmit = async (questionPrompt: string | null) => {
    if (!current) return;
    const what = questionPrompt ? 'this question' : 'every question';
    if (!(await appConfirm(`Unsubmit ${what} for ${current.studentName}? They'll be able to edit their code and submit again. Their old attempt is kept on record.`, { confirmLabel: 'Unsubmit' }))) return;
    setUnsubmitting(questionPrompt || 'all');
    setSaveError(null);
    try {
      const r = await unsubmitPrep(blockId, current.studentId, questionPrompt ? { questions: [questionPrompt] } : { all: true });
      setResp((prev) => prev && ({ ...prev, work: prev.work.map((w) => (w.studentId === current.studentId ? { ...w, aiMarks: r.aiMarks as PrepAiMark[] } : w)) }));
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : String(e));
    } finally {
      setUnsubmitting(null);
    }
  };

  // Everyone in the current selection (year / class / search) redoes everything.
  const handleUnsubmitSelection = async () => {
    const targets = shown.filter((w) => w.aiMarks.length > 0);
    if (targets.length === 0) return;
    if (!(await appConfirm(`Unsubmit every question for all ${targets.length} student${targets.length === 1 ? '' : 's'} shown? They'll all be able to edit and submit again. Old attempts are kept on record.`, { confirmLabel: 'Unsubmit' }))) return;
    setUnsubmitting('selection');
    setError(null);
    const failed: string[] = [];
    const done = new Map<string, PrepAiMark[]>();
    for (const w of targets) {
      try { const r = await unsubmitPrep(blockId, w.studentId, { all: true }); done.set(w.studentId, r.aiMarks as PrepAiMark[]); } catch { failed.push(w.studentName); }
    }
    setResp((prev) => prev && ({ ...prev, work: prev.work.map((w) => (done.has(w.studentId) ? { ...w, aiMarks: done.get(w.studentId)! } : w)) }));
    if (failed.length) setError(`Couldn't unsubmit: ${failed.join(', ')}. Try again.`);
    setUnsubmitting(null);
  };

  const reviewedIds = new Set(work.filter((w) => w.teacherReview).map((w) => w.studentId));
  const shownWithWork = shown.filter((w) => w.aiMarks.length > 0).length;
  const idx = current ? shown.findIndex((w) => w.studentId === current.studentId) : -1;
  const go = (d: number) => { const n = shown[idx + d]; if (n) setSelected(n.studentId); };

  return createPortal(
    <div className="fixed inset-0 z-[12000] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6" onClick={onClose}>
      <div className="w-full max-w-7xl h-[92vh] bg-slate-50 dark:bg-slate-950 rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white flex items-center justify-center shadow"><Users className="w-5 h-5" /></div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">Review submissions · {blockTitle}</h3>
              <p className="text-xs text-slate-500">{shown.length} student{shown.length === 1 ? '' : 's'} shown · {reviewedIds.size} reviewed · {questions.length} question{questions.length === 1 ? '' : 's'}, {combinedMax} marks</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={load} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title="Refresh"><RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /></button>
            <button onClick={onClose} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title="Close"><X className="w-5 h-5" /></button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 px-5 py-2.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <select value={year || 'all'} onChange={(e) => chooseYear(e.target.value)} className={sel} title="Year group (remembered for this widget)">
            <option value="all">All years</option>
            {Object.entries(resp?.yearGroups || {}).sort((a, b) => a[1].name.localeCompare(b[1].name)).map(([id, g]) => <option key={id} value={id}>{g.name}{g.sectionId === sectionId ? ' (this page)' : ''}</option>)}
          </select>
          <select value={cls} onChange={(e) => setCls(e.target.value)} className={sel} title="Class / group">
            <option value="all">All classes</option>
            {classesHere.sort((a, b) => className(a).localeCompare(className(b))).map((id) => <option key={id} value={id}>{className(id)}</option>)}
          </select>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a student…" className={`${sel} pl-8 font-normal`} />
          </div>
          {shownWithWork > 0 && (
            <button onClick={handleUnsubmitSelection} disabled={!!unsubmitting} className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 disabled:opacity-50 rounded-lg text-xs font-bold cursor-pointer" title="Let every student shown here edit and resubmit all questions">
              {unsubmitting === 'selection' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Undo2 className="w-3.5 h-3.5" />} Unsubmit all for {shownWithWork} shown
            </button>
          )}
        </div>

        {error && <p className="px-5 py-2 text-xs font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/30">{error}</p>}
        <div className="flex-1 min-h-0 flex">
          <aside className="w-72 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-y-auto">
            {loading && !resp ? <div className="flex items-center gap-2 p-4 text-xs text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading…</div>
              : shown.length === 0 ? <p className="p-4 text-xs text-slate-500">No submissions{year && year !== 'all' ? ` in ${yearName(year)}` : ''} yet.</p>
              : shown.map((w) => {
                const latest = latestPerQuestion(w.aiMarks);
                const submittedCount = questions.filter((q) => latest.has(q.prompt)).length;
                const reviewed = reviewedIds.has(w.studentId);
                const total = reviewed ? Object.values(w.teacherReview!.byQuestion).reduce((s, v) => s + (v.marks || 0), 0) : questions.reduce((s, q) => s + (latest.get(q.prompt)?.marks || 0), 0);
                const active = current?.studentId === w.studentId;
                return (
                  <button key={w.studentId} onClick={() => setSelected(w.studentId)} className={`w-full flex items-center gap-3 text-left px-3.5 py-2.5 border-l-4 cursor-pointer transition-colors ${active ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-950/40' : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}>
                    <StudentFace name={w.studentName} photoUrl={w.photoUrl} size={40} />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">{w.studentName}</div>
                      <div className="text-[11px] text-slate-500 truncate">{className(w.classId)}</div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className="h-1.5 w-14 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"><span className="block h-full bg-cyan-500" style={{ width: `${questions.length ? (submittedCount / questions.length) * 100 : 0}%` }} /></span>
                        <span className="text-[10px] text-slate-500">{submittedCount}/{questions.length}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className={`text-xs font-bold ${reviewed ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}>{total}/{combinedMax}</div>
                      <div className={`text-[10px] font-semibold ${reviewed ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>{reviewed ? '✓ Reviewed' : 'AI only'}</div>
                    </div>
                  </button>
                );
              })}
          </aside>

          <main className="flex-1 min-w-0 overflow-y-auto">
            {!current ? <p className="p-8 text-sm text-slate-500">Pick a student to review their code.</p> : (
              <div>
                <div className="sticky top-0 z-10 flex flex-wrap items-center gap-4 px-6 py-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
                  <StudentFace name={current.studentName} photoUrl={current.photoUrl} size={64} />
                  <div className="flex-1 min-w-[10rem]">
                    <div className="text-lg font-bold text-slate-900 dark:text-white">{current.studentName}</div>
                    <div className="text-xs text-slate-500">{yearName(current.yearGroupId)} · {className(current.classId)} · last submitted {when(current.updatedAt)}</div>
                    <div className="mt-1 flex items-center gap-1">
                      <button onClick={() => go(-1)} disabled={idx <= 0} className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[11px] font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"><ChevronLeft className="w-3.5 h-3.5" /> Previous</button>
                      <button onClick={() => go(1)} disabled={idx < 0 || idx >= shown.length - 1} className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[11px] font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer">Next <ChevronRight className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                  <div className="text-center px-4">
                    <div className="text-3xl font-black tabular-nums text-slate-900 dark:text-white">{combinedAllocated}<span className="text-base font-bold text-slate-400">/{combinedMax}</span></div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Your mark</div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <div className="flex gap-1.5">
                      {currentLatest.size > 0 && (
                        <button onClick={() => handleUnsubmit(null)} disabled={!!unsubmitting} className="inline-flex items-center gap-1.5 px-3 py-2 border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 disabled:opacity-50 rounded-xl text-xs font-bold cursor-pointer" title="Let this student edit and resubmit every question">
                          {unsubmitting === 'all' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Undo2 className="w-3.5 h-3.5" />} Unsubmit all
                        </button>
                      )}
                      <button onClick={handleSave} disabled={saveState === 'saving'} className={`inline-flex items-center gap-1.5 px-4 py-2 ${saveState === 'saved' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-cyan-600 hover:bg-cyan-700'} disabled:opacity-50 text-white rounded-xl text-sm font-bold shadow-sm cursor-pointer`}>
                        {saveState === 'saving' ? <Loader2 className="w-4 h-4 animate-spin" /> : saveState === 'saved' ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                        {saveState === 'saved' ? 'Saved' : 'Save marks & feedback'}
                      </button>
                    </div>
                    {saveError && <p className="text-[11px] text-rose-600 font-semibold max-w-[260px] text-right">{saveError}</p>}
                  </div>
                </div>

                <div className="max-w-4xl mx-auto p-6 space-y-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Overall comment <span className="font-normal text-slate-400">(shown to the student at the top of the prep)</span></label>
                    <AutoGrowTextarea
                      value={overall}
                      onChange={(e) => { setOverall(e.target.value); setSaveState('idle'); }}
                      rows={2}
                      placeholder="e.g. Great effort. Have another look at the loop condition in Q2."
                      className="w-full rounded-xl border border-violet-200 dark:border-violet-900 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
                    />
                  </div>
                  {questions.map((q, i) => (
                    <PrepReviewQuestionCard
                      key={q.id}
                      q={q}
                      index={i}
                      mark={currentLatest.get(q.prompt)}
                      allocated={allocated[q.id] ?? 0}
                      onAllocate={(n) => { setAllocated((prev) => ({ ...prev, [q.id]: n })); setSaveState('idle'); }}
                      comment={comments[q.id] || ''}
                      onComment={(v) => { setComments((c) => ({ ...c, [q.id]: v })); setSaveState('idle'); }}
                      onUnsubmit={() => handleUnsubmit(q.prompt)}
                      unsubmitting={unsubmitting === q.prompt}
                      busy={!!unsubmitting}
                    />
                  ))}
                  {questions.length === 0 && <p className="text-sm text-slate-500">This widget has no questions yet.</p>}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Sparkles, Send, AlertTriangle, Loader2, Lightbulb, Code2, CheckCircle2, MessageSquareQuote, ClipboardCheck, Play, Square, RotateCcw, ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { AssessmentCodeSnippetEditor } from '../../assessments/assessment-block/AssessmentCodeSnippetEditor';
import { useQuestionNav } from '../../assessments/assessment-block/AssessmentQuestionNav';
import { AssessmentCorrectCelebration } from '../../assessments/assessment-block/AssessmentCorrectCelebration';
import { usePrepCodingState } from './usePrepCodingState';
import { markPrepCodingAnswer, usePrepCodingScoreSync } from './usePrepCodingGrading';
import { useMyTeacherReview } from './prepCodingApi';
import { PrepMarkdown } from './PrepMarkdown';
import { PrepCodingResultPanel } from './PrepCodingResultPanel';
import { PrepRunConsole } from './PrepRunConsole';
import { usePrepPythonRun } from './usePrepPythonRun';
import { PrepSubmitModal } from './PrepSubmitModal';
import { appConfirm } from '../../../../utils/appDialog';
import { ACCENTS, DIFFICULTY, resolvedSettings } from './prepCodingTheme';

interface PrepCodingStudentViewProps {
  block: CurriculumBlock;
  onStudentScoreChange: (points: number) => void;
  userRole?: string;
  sectionId?: string;
  themeMode?: 'light' | 'dark' | 'sepia';
  /** Teacher preview only: also show each mark scheme and model answer. */
  previewShowAnswers?: boolean;
}

/** Student view: a header with progress and a question strip, then the
 * question itself as a two-column workspace: the task (with hint and
 * feedback) on the left; the code editor, Run button and output on the
 * right. Students can run and test as often as they like; submitting is
 * once per question. The teacher's mark in Review Submissions is what
 * Markbook shows. */
export function PrepCodingStudentView({ block, onStudentScoreChange, userRole, sectionId, themeMode = 'light', previewShowAnswers = false }: PrepCodingStudentViewProps) {
  // Hooks first, in a fixed order, before any early return.
  const data = block.prepCodingData;
  const questions = data?.questions || [];
  const nav = useQuestionNav(questions.length);
  const { progress, setStudentCode, setResult, clearResults } = usePrepCodingState(block);
  const { combinedEarned, combinedMax } = usePrepCodingScoreSync(block, questions, progress.results, userRole, sectionId);
  const { review: teacherReview, submitted: serverSubmitted } = useMyTeacherReview(block.id, userRole);
  const runner = usePrepPythonRun();
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [hintOpen, setHintOpen] = useState<Record<string, boolean>>({});
  const [celebrateTrigger, setCelebrateTrigger] = useState(0);
  const [reopenedCount, setReopenedCount] = useState(0);
  // The exact code last run per question, to nudge "run it first" before submitting.
  const [lastRun, setLastRun] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);

  // A teacher "unsubmitted" a question (Review submissions): the server no
  // longer holds it, so unlock it here so the student can try again.
  useEffect(() => {
    if (!serverSubmitted) return;
    const reopened = questions.filter((x) => progress.results[x.id] && !serverSubmitted.includes(x.prompt)).map((x) => x.id);
    if (reopened.length) { clearResults(reopened); setReopenedCount(reopened.length); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverSubmitted]);

  // Each question starts with a clean output box.
  useEffect(() => { runner.stop(); runner.clear(); setSubmitError(null); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [nav.index]);

  if (!data) return null;
  const settings = resolvedSettings(data.settings);
  const accent = ACCENTS[settings.accent];
  if (questions.length === 0) {
    return <div className="max-w-4xl mx-auto text-center py-10 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-sm text-slate-500">No coding questions have been added to this prep yet.</div>;
  }

  const q = questions[nav.index];
  const code = progress.studentCode[q.id] ?? q.starterCode ?? '';
  const result = progress.results[q.id];
  const isSubmitting = submittingId === q.id;
  const teacherQ = teacherReview?.byQuestion?.[q.id];
  const submittedCount = questions.filter((x) => progress.results[x.id]).length;
  // One submission per question, no resubmitting (the server enforces it too).
  const locked = !!result;
  const canSeeAnswer = previewShowAnswers
    || (settings.revealModelAnswer === 'after_submit' && !!result)
    || (settings.revealModelAnswer === 'after_full_marks' && !!result && !result.pending && result.marks >= result.max);
  const surface = themeMode === 'dark' ? 'bg-slate-900 border-slate-800' : themeMode === 'sepia' ? 'bg-[#fcf7ed] border-[#e7d9b8]' : 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-800';
  const testedThisVersion = lastRun[q.id] === code;

  const handleRun = () => {
    setLastRun((r) => ({ ...r, [q.id]: code }));
    void runner.run(code);
  };

  const openSubmit = () => {
    if (!code.trim() || isSubmitting || locked || runner.running) return;
    setConfirmOpen(true);
  };

  const handleSubmit = async () => {
    setConfirmOpen(false);
    if (!code.trim() || isSubmitting || locked) return;
    const isFirstSubmission = !result;
    setSubmittingId(q.id);
    setSubmitError(null);
    const outcome = await markPrepCodingAnswer({
      code, prompt: q.prompt, markScheme: q.markScheme, maxMarks: q.maxMarks,
      blockId: block.id, blockTitle: block.title || data.title, sectionId, aiMarking: settings.aiMarking,
    });
    setSubmittingId(null);
    if ('error' in outcome) { setSubmitError(outcome.error); return; }
    setResult(q.id, outcome);
    // XP only on a question's first AI mark, never for resubmitting.
    if (isFirstSubmission && !outcome.pending && outcome.marks > 0) onStudentScoreChange(outcome.marks * 5);
    if (!outcome.pending && outcome.marks >= Math.ceil(outcome.max * 0.7)) setCelebrateTrigger((t) => t + 1);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <AssessmentCorrectCelebration trigger={celebrateTrigger} />
      {confirmOpen && (
        <PrepSubmitModal
          title={q.title || `Question ${nav.index + 1}`}
          marks={q.maxMarks}
          code={code}
          tested={testedThisVersion}
          lastRunFailed={testedThisVersion && runner.lines.some((l) => l.kind === 'err')}
          aiMarking={settings.aiMarking}
          gradient={accent.gradient}
          button={accent.button}
          onRunFirst={() => { setConfirmOpen(false); handleRun(); }}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={handleSubmit}
        />
      )}

      {/* Header: title, progress, instructions, teacher's overall comment. */}
      <div className={`rounded-2xl border shadow-sm overflow-hidden ${surface}`}>
        <div className={`h-1.5 bg-gradient-to-r ${accent.gradient}`} />
        <div className="p-5 space-y-3">
          <div className="flex flex-wrap items-center gap-4">
            <div className={`shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br ${accent.gradient} text-white flex items-center justify-center shadow-md`}><Code2 className="w-6 h-6" /></div>
            <div className="flex-1 min-w-[12rem]">
              <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">{data.title}</h3>
              <p className="text-xs text-slate-500">{questions.length} question{questions.length === 1 ? '' : 's'} · {combinedMax} marks · {settings.aiMarking ? 'instant AI feedback' : 'marked by your teacher'}</p>
            </div>
            <div className="w-48">
              <div className="flex justify-between text-[11px] font-semibold text-slate-500 mb-1"><span>{submittedCount} of {questions.length} submitted</span>{settings.aiMarking && submittedCount > 0 && <span>{combinedEarned}/{combinedMax}</span>}</div>
              <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"><div className={`h-full rounded-full bg-gradient-to-r ${accent.gradient} transition-all`} style={{ width: `${(submittedCount / questions.length) * 100}%` }} /></div>
            </div>
          </div>
          {data.instructions && <div className="text-sm text-slate-600 dark:text-slate-300"><PrepMarkdown text={data.instructions} /></div>}
          {teacherReview?.overall && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-900 text-sm">
              <MessageSquareQuote className="w-4 h-4 shrink-0 mt-0.5 text-violet-600" />
              <div><b className="text-violet-900 dark:text-violet-200">{teacherReview.by}:</b> <span className="text-slate-700 dark:text-slate-200">{teacherReview.overall}</span></div>
            </div>
          )}
        </div>
      </div>

      {reopenedCount > 0 && (
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 text-sm text-sky-900 dark:text-sky-100">
          <Send className="w-4 h-4 shrink-0 mt-0.5 text-sky-600" />
          <span>Your teacher has reopened {reopenedCount} question{reopenedCount === 1 ? '' : 's'} so you can try again. Your code is still there to fix, then submit it again.</span>
        </div>
      )}

      {/* Question strip. */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {questions.map((x, i) => {
          const done = !!progress.results[x.id];
          const active = i === nav.index;
          return (
            <button key={x.id} type="button" onClick={() => nav.setIndex(i)} className={`shrink-0 flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-xl border text-left cursor-pointer transition-all hover:-translate-y-0.5 ${active ? `${accent.soft} ${accent.ring} ring-2 border-transparent` : `${surface} hover:border-slate-300`}`}>
              <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${done ? 'lab-pop bg-emerald-500 text-white' : active ? `bg-gradient-to-br ${accent.gradient} text-white` : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>{done ? <CheckCircle2 className="w-4 h-4" /> : i + 1}</span>
              <span className="max-w-[10rem] truncate text-xs font-semibold text-slate-700 dark:text-slate-200">{x.title || `Question ${i + 1}`}</span>
            </button>
          );
        })}
      </div>

      {/* Workspace: task on the left, code + run on the right. */}
      <div key={q.id} className="lab-rise grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-4 items-start">
        <div className="space-y-4 lg:sticky lg:top-4">
          <div className={`rounded-2xl border shadow-sm ${surface}`}>
            <div className="flex flex-wrap items-center gap-2.5 px-5 py-3.5 border-b border-slate-100 dark:border-slate-800">
              <span className={`shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br ${accent.gradient} text-white text-sm font-bold flex items-center justify-center`}>{nav.index + 1}</span>
              <h4 className="flex-1 min-w-0 text-base font-semibold text-slate-900 dark:text-white">{q.title || `Question ${nav.index + 1}`}</h4>
              {q.difficulty && <span className={`px-2 py-0.5 rounded-full border text-[11px] font-semibold ${DIFFICULTY[q.difficulty].pill}`}>{DIFFICULTY[q.difficulty].label}</span>}
              <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300">{q.maxMarks} mark{q.maxMarks === 1 ? '' : 's'}</span>
            </div>
            <div className="p-5 space-y-4">
              <div className="text-[15px] leading-relaxed text-slate-800 dark:text-slate-100"><PrepMarkdown text={q.prompt} /></div>
              {settings.showHints && q.hint && (
                hintOpen[q.id] ? (
                  <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-sm text-amber-900 dark:text-amber-100">
                    <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" /><PrepMarkdown text={q.hint} />
                  </div>
                ) : (
                  <button type="button" onClick={() => setHintOpen((h) => ({ ...h, [q.id]: true }))} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-200 dark:border-amber-900 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 cursor-pointer"><Lightbulb className="w-3.5 h-3.5" /> Stuck? Show a hint</button>
                )
              )}
              {previewShowAnswers && q.markScheme && (
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-300 dark:border-slate-600 text-xs text-slate-600 dark:text-slate-300">
                  <ClipboardCheck className="w-4 h-4 shrink-0 text-slate-500" /><div className="whitespace-pre-wrap"><b>Mark scheme (teacher preview only):</b> {q.markScheme}</div>
                </div>
              )}
            </div>
          </div>

          {!isSubmitting && (
            <div key={result ? `r-${result.marks}-${result.pending}` : 'none'} className="lab-pop">
            <PrepCodingResultPanel
              result={result}
              teacher={teacherQ ? { ...teacherQ, by: teacherReview?.by } : undefined}
              modelAnswer={q.modelAnswer}
              canSeeAnswer={canSeeAnswer}
              maxMarks={q.maxMarks}
            />
            </div>
          )}
        </div>

        <div className={`rounded-2xl border shadow-sm overflow-hidden ${surface}`}>
          <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 mr-auto">Your code</span>
            {locked && <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500"><Lock className="w-3.5 h-3.5" /> Submitted</span>}
            {!locked && q.starterCode !== undefined && code !== (q.starterCode ?? '') && (
              <button type="button" onClick={async () => { if (await appConfirm('Start again from the starter code? Your code for this question will be replaced.')) setStudentCode(q.id, q.starterCode ?? ''); }} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title="Go back to the starter code"><RotateCcw className="w-3.5 h-3.5" /> Reset</button>
            )}
            {runner.running ? (
              <button type="button" onClick={runner.stop} className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold shadow-sm cursor-pointer"><Square className="w-3.5 h-3.5 fill-current" /> Stop</button>
            ) : (
              <button type="button" onClick={handleRun} disabled={!code.trim()} className="lab-sheen inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-sm font-semibold shadow-sm hover:shadow-lg hover:shadow-emerald-500/30 active:scale-[0.95] transition-all cursor-pointer disabled:cursor-default" title="Run your code to test it (nothing is marked)"><Play className="w-3.5 h-3.5 fill-current" /> Run</button>
            )}
          </div>

          <div className="p-4 space-y-3">
            <AssessmentCodeSnippetEditor value={code} onChange={(v) => !locked && setStudentCode(q.id, v)} placeholder="# Write your code here..." />
            {runner.errorLine && <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">Problem on line {runner.errorLine}: see the output below.</p>}
            <PrepRunConsole lines={runner.lines} running={runner.running} waitingPrompt={runner.waitingPrompt} onInput={runner.sendInput} onClear={runner.clear} />

            {submitError && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-sm text-rose-800 dark:text-rose-200"><AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />{submitError}</div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={openSubmit}
                disabled={!code.trim() || isSubmitting || locked || runner.running}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-sm disabled:opacity-50 cursor-pointer disabled:cursor-default ${accent.button}`}
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : locked ? <CheckCircle2 className="w-4 h-4" /> : settings.aiMarking ? <Sparkles className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                {isSubmitting ? (settings.aiMarking ? 'Checking your code…' : 'Handing in…') : locked ? 'Submitted' : settings.aiMarking ? 'Submit for feedback' : 'Hand in'}
              </button>
              <span className="text-xs text-slate-500">{locked ? 'Answers can’t be changed after handing in.' : testedThisVersion ? 'Tested. You can only submit once.' : 'Run it first to check it works. You can only submit once.'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button type="button" onClick={nav.goPrev} disabled={nav.index === 0} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer disabled:cursor-default"><ChevronLeft className="w-4 h-4" /> Previous</button>
        <span className="text-xs text-slate-500">Question {nav.index + 1} of {questions.length}</span>
        <button type="button" onClick={nav.goNext} disabled={nav.index >= questions.length - 1} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer disabled:cursor-default">Next <ChevronRight className="w-4 h-4" /></button>
      </div>
    </div>
  );
}

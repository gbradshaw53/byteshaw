/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Cpu, HardDrive, Watch, CheckCircle2, XCircle, Loader2, ArrowRight, Sparkles, Flame, PartyPopper, Lightbulb, Zap } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { isStaffRole } from '../../../../utils/userRoles';
import { recordQuizTopicResult } from '../../../../utils/quizTopicTracking';
import { generateAdaptiveQuizQuestion, AdaptiveQuizQuestion, AdaptiveQuizTopicId } from './adaptiveQuizApi';

interface AdaptiveComputersQuizWidgetProps {
  block: CurriculumBlock;
  onStudentScoreChange: (points: number) => void;
  userRole?: string;
}

// Each sub-topic gets its own colour identity (header eyebrow, active tab,
// selected-answer ring, progress bar) so switching topics actually feels
// like switching rooms, not just relabelled text on the same grey form.
const TOPIC_THEME: Record<AdaptiveQuizTopicId, {
  icon: typeof Cpu;
  label: string;
  shortLabel: string;
  eyebrow: string;
  /** A real, literal Tailwind class — not derived from `eyebrow` at render
      time, which Tailwind's build-time class scanner would never see. */
  borderAccent: string;
  tabActive: string;
  tabIdle: string;
  selectedRing: string;
  bar: string;
  glow: string;
  /** Same gradient as tabActive's, isolated as its own field rather than
      regex-extracted from that string at render time — fragile to parse,
      easy to get right once here. */
  buttonGradient: string;
}> = {
  '3.1.1': {
    icon: Cpu,
    label: 'Von Neumann architecture & the Fetch-Decode-Execute cycle',
    shortLabel: 'Von Neumann & FDE',
    eyebrow: 'text-indigo-400',
    borderAccent: 'border-l-indigo-500',
    tabActive: 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-indigo-400 shadow-lg shadow-indigo-900/50',
    tabIdle: 'bg-slate-900 text-indigo-300 border-slate-800 hover:border-indigo-700 hover:bg-slate-800/80',
    selectedRing: 'border-indigo-400 bg-indigo-950/50 text-indigo-100 shadow-md shadow-indigo-900/40',
    bar: 'bg-gradient-to-r from-indigo-500 to-violet-500',
    glow: 'shadow-indigo-500/30',
    buttonGradient: 'bg-gradient-to-r from-indigo-600 to-violet-600',
  },
  '3.1.2': {
    icon: HardDrive,
    label: 'Secondary storage: magnetic, optical, solid state',
    shortLabel: 'Secondary Storage',
    eyebrow: 'text-emerald-400',
    borderAccent: 'border-l-emerald-500',
    tabActive: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-400 shadow-lg shadow-emerald-900/50',
    tabIdle: 'bg-slate-900 text-emerald-300 border-slate-800 hover:border-emerald-700 hover:bg-slate-800/80',
    selectedRing: 'border-emerald-400 bg-emerald-950/50 text-emerald-100 shadow-md shadow-emerald-900/40',
    bar: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    glow: 'shadow-emerald-500/30',
    buttonGradient: 'bg-gradient-to-r from-emerald-600 to-teal-600',
  },
  '3.1.3': {
    icon: Watch,
    label: 'Embedded systems',
    shortLabel: 'Embedded Systems',
    eyebrow: 'text-amber-400',
    borderAccent: 'border-l-amber-500',
    tabActive: 'bg-gradient-to-r from-amber-500 to-orange-600 text-white border-amber-400 shadow-lg shadow-amber-900/50',
    tabIdle: 'bg-slate-900 text-amber-300 border-slate-800 hover:border-amber-700 hover:bg-slate-800/80',
    selectedRing: 'border-amber-400 bg-amber-950/50 text-amber-100 shadow-md shadow-amber-900/40',
    bar: 'bg-gradient-to-r from-amber-500 to-orange-500',
    glow: 'shadow-amber-500/30',
    buttonGradient: 'bg-gradient-to-r from-amber-500 to-orange-600',
  },
};
const TOPIC_IDS: AdaptiveQuizTopicId[] = ['3.1.1', '3.1.2', '3.1.3'];

type Stats = Record<AdaptiveQuizTopicId, { correct: number; total: number }>;
const emptyStats = (): Stats => ({ '3.1.1': { correct: 0, total: 0 }, '3.1.2': { correct: 0, total: 0 }, '3.1.3': { correct: 0, total: 0 } });

// Streak colour escalates the longer it runs, same "building momentum"
// feedback loop a game's own combo counter gives.
function streakStyle(streak: number): string {
  if (streak >= 5) return 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-lg shadow-rose-900/40 animate-pulse';
  if (streak >= 3) return 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md';
  if (streak >= 1) return 'bg-amber-500/20 text-amber-300 border border-amber-700/50';
  return 'bg-slate-800 text-slate-500 border border-slate-700';
}

/** "Computers: Adaptive AI Quiz" — Edexcel GCSE CS 3.1.1-3.1.3. Every
 * question is generated fresh by the AI (never a fixed bank), grounded to
 * a short accurate reference outline per topic server-side. A wrong
 * answer gets a detailed explanation AND one follow-up question on the
 * exact same concept before moving on, rather than just marking it wrong
 * and continuing — the self-learning/adaptive mechanic this was built
 * for. Self-directed practice (XP + quiz-topic-stats only), same
 * deliberate choice as WeakSpotBoosterWidget: no Markbook score, since a
 * freshly generated question set is different every time and isn't a
 * fair fixed assessment to compare across students. 3.1.1's fixed-content
 * deep-dive (CPU matching activity, step-by-step FDE simulator) already
 * lives in CpuWalkthroughWidget — this complements it with a lighter,
 * fully adaptive quiz across all three sub-topics instead of duplicating
 * that walkthrough. Styled to match the app's other game-like widgets
 * (Block Coding Basics, Robot Space Jump) — a dark card with per-topic
 * colour, a streak counter, and celebratory feedback — rather than a
 * plain white quiz form, at the teacher's explicit request.
 */
export function AdaptiveComputersQuizWidget({ block, onStudentScoreChange, userRole }: AdaptiveComputersQuizWidgetProps) {
  const isStaff = isStaffRole(userRole);
  const [topicId, setTopicId] = useState<AdaptiveQuizTopicId>('3.1.1');
  const [phase, setPhase] = useState<'loading' | 'answering' | 'submitted' | 'error'>('loading');
  const [question, setQuestion] = useState<AdaptiveQuizQuestion | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isFollowUp, setIsFollowUp] = useState(false);
  const [recentQuestions, setRecentQuestions] = useState<Record<AdaptiveQuizTopicId, string[]>>({ '3.1.1': [], '3.1.2': [], '3.1.3': [] });
  const [stats, setStats] = useState<Stats>(emptyStats());
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const theme = TOPIC_THEME[topicId];
  const Icon = theme.icon;

  const loadQuestion = async (
    forTopic: AdaptiveQuizTopicId,
    mode: 'new' | 'follow_up',
    followUpContext?: { previousQuestion: string; correctAnswerText: string; studentAnswerText: string }
  ) => {
    setPhase('loading');
    setErrorMsg(null);
    setSelectedOption(null);
    try {
      const q = await generateAdaptiveQuizQuestion({
        topicId: forTopic,
        recentQuestions: recentQuestions[forTopic],
        mode,
        followUpContext,
      });
      setQuestion(q);
      setIsFollowUp(mode === 'follow_up');
      setPhase('answering');
    } catch (err) {
      console.error('[AdaptiveComputersQuizWidget] Failed to generate question:', err);
      setErrorMsg(String(err).includes('501') ? 'This quiz writes its questions with AI, which isn’t available on ByteShaw yet.' : 'Could not generate the next question — please try again.');
      setPhase('error');
    }
  };

  useEffect(() => {
    loadQuestion(topicId, 'new');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSwitchTopic = (next: AdaptiveQuizTopicId) => {
    if (next === topicId) return;
    setTopicId(next);
    loadQuestion(next, 'new');
  };

  const handleSubmit = () => {
    if (selectedOption === null || !question) return;
    setPhase('submitted');
    const isCorrect = selectedOption === question.correctAnswerIndex;
    setRecentQuestions((prev) => ({ ...prev, [topicId]: [...prev[topicId], question.question] }));
    setStats((prev) => ({
      ...prev,
      [topicId]: { correct: prev[topicId].correct + (isCorrect ? 1 : 0), total: prev[topicId].total + 1 },
    }));
    setStreak((prev) => {
      const next = isCorrect ? prev + 1 : 0;
      setBestStreak((best) => Math.max(best, next));
      return next;
    });
    // A teacher previewing this (unlike a real student working through it)
    // has no genuine topic weakness to record and shouldn't rack up XP
    // just by trying the widget out.
    if (!isStaff) {
      const topicMeta = TOPIC_THEME[topicId];
      recordQuizTopicResult({ topic: `GCSE CS: ${topicMeta.shortLabel}`, correct: isCorrect });
      if (isCorrect) onStudentScoreChange(10);
    }
  };

  const handleNext = () => {
    if (!question) return;
    const wasCorrect = selectedOption === question.correctAnswerIndex;
    if (!wasCorrect && !isFollowUp) {
      // One follow-up chance on the exact same concept before moving on.
      loadQuestion(topicId, 'follow_up', {
        previousQuestion: question.question,
        correctAnswerText: question.options[question.correctAnswerIndex],
        studentAnswerText: selectedOption !== null ? question.options[selectedOption] : '(no answer selected)',
      });
    } else {
      loadQuestion(topicId, 'new');
    }
  };

  const wasCorrect = phase === 'submitted' && question && selectedOption === question.correctAnswerIndex;

  return (
    <div className="bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-2xl overflow-hidden" id={`block-adaptive-computers-quiz-${block.id}`}>
      {isStaff && (
        <div className="px-5 py-2 bg-indigo-950/40 border-b border-indigo-900/40 text-[11px] font-bold text-indigo-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Teacher preview — try it yourself below. Nothing here awards XP or counts toward a student's record.</span>
        </div>
      )}
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-xl bg-slate-900 border border-slate-800 ${theme.eyebrow}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <span className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 ${theme.eyebrow}`}>
              <Zap className="w-3 h-3" /> GCSE Computer Science · Adaptive AI Quiz
            </span>
            <h2 className="text-base font-black text-white mt-0.5">{block.title || 'Computers: Adaptive AI Quiz'}</h2>
          </div>
        </div>

        {/* Streak */}
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all ${streakStyle(streak)}`}>
          <Flame className={`w-3.5 h-3.5 ${streak >= 1 ? '' : 'opacity-40'}`} />
          <span>{streak} streak</span>
          {bestStreak > 0 && <span className="opacity-70 font-bold">· best {bestStreak}</span>}
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Topic tabs with progress bars */}
        <div className="grid sm:grid-cols-3 gap-2">
          {TOPIC_IDS.map((id) => {
            const t = TOPIC_THEME[id];
            const TIcon = t.icon;
            const s = stats[id];
            const active = id === topicId;
            const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSwitchTopic(id)}
                className={`flex flex-col gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer text-left ${active ? t.tabActive : t.tabIdle}`}
              >
                <span className="flex items-center gap-1.5">
                  <TIcon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.shortLabel}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className={`flex-1 h-1.5 rounded-full overflow-hidden ${active ? 'bg-white/25' : 'bg-slate-800'}`}>
                    <span className={`block h-full rounded-full transition-all ${active ? 'bg-white' : t.bar}`} style={{ width: `${pct}%` }} />
                  </span>
                  <span className={`text-[10px] font-mono ${active ? 'text-white/90' : 'text-slate-500'}`}>{s.correct}/{s.total}</span>
                </span>
              </button>
            );
          })}
        </div>

        {phase === 'loading' && (
          <div className="flex flex-col items-center gap-3 py-14 text-slate-400 text-sm">
            <Loader2 className="w-7 h-7 animate-spin" />
            <span>{isFollowUp ? 'Preparing a follow-up question…' : 'Generating a fresh question…'}</span>
          </div>
        )}

        {phase === 'error' && (
          <div className="text-center py-10 space-y-3">
            <p className="text-xs text-rose-400 font-semibold">{errorMsg}</p>
            <button
              onClick={() => loadQuestion(topicId, 'new')}
              className="px-5 py-2 rounded-xl text-xs font-black text-white bg-rose-600 hover:bg-rose-500 shadow-lg transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {(phase === 'answering' || phase === 'submitted') && question && (
          <>
            {isFollowUp && (
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300 bg-amber-950/40 border border-amber-800/50 rounded-lg px-3 py-1.5 w-fit">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Follow-up — same idea, one more go</span>
              </div>
            )}

            <div className={`bg-slate-900 border-l-4 rounded-xl p-4 border border-slate-800 ${theme.borderAccent}`}>
              <span className="text-[10px] font-black text-slate-500 block uppercase tracking-widest mb-1.5">Question</span>
              <h3 className="text-base md:text-lg font-bold text-white leading-snug">{question.question}</h3>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {question.options.map((opt, optIdx) => {
                const isSelected = selectedOption === optIdx;
                const isCorrectAnswer = optIdx === question.correctAnswerIndex;
                const submitted = phase === 'submitted';
                let optStyle = 'border-slate-800 bg-slate-900 hover:bg-slate-800 hover:border-slate-700 text-slate-200';
                if (submitted) {
                  optStyle = isCorrectAnswer
                    ? 'border-emerald-500 bg-emerald-950/40 text-emerald-200'
                    : isSelected
                    ? 'border-rose-500 bg-rose-950/40 text-rose-200'
                    : 'border-slate-800/60 bg-slate-900/40 text-slate-600';
                } else if (isSelected) {
                  optStyle = theme.selectedRing;
                }
                return (
                  <button
                    key={optIdx}
                    disabled={phase === 'submitted'}
                    onClick={() => setSelectedOption(optIdx)}
                    className={`w-full text-left px-4 py-3 text-sm font-semibold border-2 rounded-xl transition-all flex items-center justify-between cursor-pointer ${optStyle}`}
                  >
                    <span className="break-words text-left min-w-0 flex-1 mr-2">{opt}</span>
                    {phase === 'submitted' && isCorrectAnswer && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                    {phase === 'submitted' && isSelected && !isCorrectAnswer && <XCircle className="w-5 h-5 text-rose-400 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {phase === 'submitted' && (
              <div className="space-y-3">
                {wasCorrect ? (
                  <div className="flex items-center gap-3 bg-gradient-to-r from-emerald-950/60 to-teal-950/40 border border-emerald-800/50 rounded-xl p-3.5 animate-fade-in">
                    <div className="p-2 rounded-full bg-emerald-500/20 text-emerald-300 shrink-0">
                      <PartyPopper className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-black text-emerald-300">Nice one — correct!</p>
                      <p className="text-[11px] text-emerald-400/80">{streak >= 3 ? `${streak} in a row — keep it going!` : 'Streak building…'}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-black shrink-0">+10 XP</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl p-3.5 animate-fade-in">
                    <div className="p-2 rounded-full bg-rose-500/20 text-rose-300 shrink-0">
                      <XCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-black text-rose-300">Not quite</p>
                      <p className="text-[11px] text-slate-400">No worries — here's the idea, then one more go.</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2.5 bg-slate-900 border border-slate-800 p-4 rounded-xl text-xs md:text-sm text-slate-300 leading-relaxed">
                  <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <p>{question.explanation}</p>
                </div>
              </div>
            )}

            <div className="flex justify-end items-center pt-1">
              {phase !== 'submitted' ? (
                <button
                  onClick={handleSubmit}
                  disabled={selectedOption === null}
                  className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wide text-white shadow-lg transition-colors cursor-pointer ${
                    selectedOption === null ? 'bg-slate-800 text-slate-500 cursor-not-allowed shadow-none' : `${theme.buttonGradient} hover:brightness-110 ${theme.glow}`
                  }`}
                >
                  Submit Answer
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wide text-white shadow-lg transition-all cursor-pointer ${theme.buttonGradient} hover:brightness-110 ${theme.glow}`}
                >
                  <span>{wasCorrect || isFollowUp ? 'Next Question' : 'Follow-up Question'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

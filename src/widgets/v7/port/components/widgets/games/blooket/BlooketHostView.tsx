/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Sparkles, Loader2, Users, Play, RotateCcw, RefreshCw, Rocket, PartyPopper, Coins, ShoppingBag } from 'lucide-react';
import { getFreshIdToken } from '../../../../utils/firebaseClient';
import {
  BlooketSession, BlooketPlayer, BlooketQuestion, BlooketGameMode, BLOOKET_GAME_MODES, createBlooketSession, getMyHostedActiveSession,
  updateBlooketQuestions, regenerateBlooketQuiz, openBlooketLobby, startBlooketSession, endBlooketSession,
} from './blooketApi';
import { BlooketLeaderboard } from './BlooketLeaderboard';
import { ANSWER_STYLES, AnswerShapeIcon } from './blooketAnswerStyles';
import { playBlooketSound } from './blooketSounds';

interface YearGroupOption { id: string; title: string; }

function getSchoolId(): string {
  return (typeof localStorage !== 'undefined' && localStorage.getItem('cs_school_id')) || 'default-school';
}

const EXAMPLE_TOPICS = ['Cell biology', 'World War Two causes', 'Quadratic equations', 'Shakespearean tragedy', 'French Revolution'];
const QUESTION_COUNT_OPTIONS = [5, 10, 15, 20];

/** The teacher side — setup, then a REVIEW step (see the question list
 * below) before anything is ever joinable, then (once started) a live
 * dashboard: every student self-paces through their own trivia/mini-game
 * loop independently (see BlooketStudentView), so there's nothing left
 * for the host to pace question-by-question — just a live Tokens
 * leaderboard and an End Quiz control. Polls its own hosted session every
 * 2s purely to see players join / tokens tick up (see
 * blooketSessionRoutes.ts's own doc comment on why polling, not a
 * realtime listener). */
export function BlooketHostView() {
  const [session, setSession] = useState<BlooketSession | null>(null);
  const [loadingExisting, setLoadingExisting] = useState(true);
  const [yearGroups, setYearGroups] = useState<YearGroupOption[]>([]);
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [yearGroupId, setYearGroupId] = useState('');
  const [questionCount, setQuestionCount] = useState(10);
  const [gameMode, setGameMode] = useState<BlooketGameMode>('cafe');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [acting, setActing] = useState(false);
  const [draftQuestions, setDraftQuestions] = useState<BlooketQuestion[]>([]);
  const [regenerating, setRegenerating] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const existing = await getMyHostedActiveSession();
        setSession(existing);
        if (existing?.questions) setDraftQuestions(existing.questions);
      } catch { /* best-effort recovery — just start fresh */ }
      setLoadingExisting(false);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const token = await getFreshIdToken();
        const res = await fetch('/api/student-year-groups', { headers: { 'Authorization': `Bearer ${token || ''}`, 'x-school-id': getSchoolId() } });
        const raw = res.ok ? await res.json() : [];
        setYearGroups(Array.isArray(raw) ? raw.map((g: any) => ({ id: g.id, title: g.title })) : []);
      } catch { /* dropdown just stays empty */ }
    })();
  }, []);

  // Poll the live session while one exists (not during review — nothing
  // else can change it then besides this host's own edits), so joins/
  // tokens show up.
  useEffect(() => {
    if (!session || session.status === 'ended' || session.status === 'review') return;
    const interval = setInterval(async () => {
      try {
        const fresh = await getMyHostedActiveSession();
        if (fresh) setSession(fresh);
      } catch { /* keep showing the last good state */ }
    }, 2000);
    return () => clearInterval(interval);
  }, [session?.id, session?.status]);

  const handleGenerate = async () => {
    if (!subject.trim() || !topic.trim() || !yearGroupId) return;
    setGenerating(true);
    setError(null);
    try {
      const yearGroupLabel = yearGroups.find((g) => g.id === yearGroupId)?.title || '';
      const created = await createBlooketSession(subject, topic, yearGroupId, yearGroupLabel, questionCount, gameMode);
      setSession(created);
      setDraftQuestions(created.questions || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not generate the quiz.');
    } finally {
      setGenerating(false);
    }
  };

  const handleRegenerate = async () => {
    if (!session) return;
    setRegenerating(true);
    setError(null);
    try {
      const fresh = await regenerateBlooketQuiz(session.id);
      setSession(fresh);
      setDraftQuestions(fresh.questions || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not regenerate the quiz.');
    } finally {
      setRegenerating(false);
    }
  };

  const handleSaveAndOpenLobby = async () => {
    if (!session) return;
    setActing(true);
    setError(null);
    try {
      await updateBlooketQuestions(session.id, draftQuestions);
      const fresh = await openBlooketLobby(session.id);
      setSession(fresh);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not open the lobby.');
    } finally {
      setActing(false);
    }
  };

  const handleStart = async () => {
    if (!session) return;
    setActing(true);
    try { setSession(await startBlooketSession(session.id)); playBlooketSound('click'); } catch { /* stays in lobby, teacher can retry */ }
    setActing(false);
  };

  const handleEnd = async () => {
    if (!session) return;
    setActing(true);
    try { setSession(await endBlooketSession(session.id)); } catch { /* unchanged, teacher can retry */ }
    setActing(false);
  };

  if (loadingExisting) {
    return <div className="p-10 flex items-center justify-center text-slate-400"><Loader2 className="w-5 h-5 animate-spin" /></div>;
  }

  // --- Setup form (no live/hosted session) ---
  if (!session || session.status === 'ended') {
    return (
      <div className="p-5 space-y-4">
        {session?.status === 'ended' && (
          <div className="p-5 rounded-2xl border-2 border-amber-300 dark:border-amber-800 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/20 space-y-3">
            <h3 className="text-base font-black text-amber-800 dark:text-amber-300 flex items-center gap-1.5"><PartyPopper className="w-5 h-5" /> Final Results — {session.quizTitle}</h3>
            <BlooketLeaderboard players={session.players} />
          </div>
        )}
        <div className="p-5 rounded-3xl border-2 border-indigo-200 dark:border-indigo-900 bg-gradient-to-br from-indigo-50 via-white to-fuchsia-50 dark:from-indigo-950/40 dark:via-slate-950 dark:to-fuchsia-950/20 space-y-3.5">
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Your Subject</label>
            <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Biology, History, Maths"
              className="w-full border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm font-semibold bg-white dark:bg-slate-900 dark:text-slate-100 focus:ring-4 focus:ring-indigo-200 dark:focus:ring-indigo-900 focus:border-indigo-400" />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Topic</label>
            <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="What's this round about?"
              className="w-full border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm font-semibold bg-white dark:bg-slate-900 dark:text-slate-100 focus:ring-4 focus:ring-indigo-200 dark:focus:ring-indigo-900 focus:border-indigo-400" />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {EXAMPLE_TOPICS.map((t) => (
                <button key={t} type="button" onClick={() => setTopic(t)} className="text-[11px] font-bold px-2.5 py-1 rounded-full border-2 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-indigo-400 hover:text-indigo-600 cursor-pointer">{t}</button>
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Year Group</label>
            <select value={yearGroupId} onChange={(e) => setYearGroupId(e.target.value)}
              className="w-full border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm font-semibold bg-white dark:bg-slate-900 dark:text-slate-100 focus:ring-4 focus:ring-indigo-200 dark:focus:ring-indigo-900 focus:border-indigo-400">
              <option value="">Select a year group...</option>
              {yearGroups.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Number of Questions</label>
            <div className="flex gap-1.5">
              {QUESTION_COUNT_OPTIONS.map((n) => (
                <button key={n} type="button" onClick={() => setQuestionCount(n)}
                  className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-black cursor-pointer transition-colors ${questionCount === n ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300' : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-indigo-300'}`}>
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Game Genre</label>
            <div className="grid grid-cols-2 gap-1.5">
              {BLOOKET_GAME_MODES.map((m) => (
                <button key={m.id} type="button" onClick={() => setGameMode(m.id)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 text-xs font-black cursor-pointer transition-colors ${gameMode === m.id ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300' : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-indigo-300'}`}>
                  <span className="text-base">{m.emoji}</span> {m.label}
                </button>
              ))}
            </div>
          </div>
          {error && <p className="text-xs text-rose-600 dark:text-rose-400 font-bold">{error}</p>}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating || !subject.trim() || !topic.trim() || !yearGroupId}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-black shadow-lg shadow-indigo-500/30 cursor-pointer transition-all"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {generating ? 'Generating Quiz…' : 'Generate Quiz'}
          </button>
          <p className="text-[10px] text-slate-400 text-center">You'll get to review every question before anyone can join. Students answer at their own pace and spend Tokens in their mini-game, just like Blooket.</p>
        </div>
      </div>
    );
  }

  // --- Review: the host sees (and can edit) every question before
  // anything becomes joinable. ---
  if (session.status === 'review') {
    const updateDraft = (qId: string, patch: Partial<BlooketQuestion>) => {
      setDraftQuestions((prev) => prev.map((q) => (q.id === qId ? { ...q, ...patch } : q)));
    };
    const updateOption = (qId: string, optionIndex: number, value: string) => {
      setDraftQuestions((prev) => prev.map((q) => (q.id === qId ? { ...q, options: q.options.map((o, i) => (i === optionIndex ? value : o)) } : q)));
    };
    return (
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h3 className="text-lg font-black text-slate-800 dark:text-slate-100">{session.quizTitle}</h3>
            <p className="text-xs text-slate-400">{session.subject} · {session.topic} · {session.yearGroupLabel} · {draftQuestions.length} questions</p>
          </div>
          <button type="button" onClick={handleRegenerate} disabled={regenerating}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 text-xs font-bold cursor-pointer transition-colors">
            {regenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />} Regenerate All
          </button>
        </div>
        {error && <p className="text-xs text-rose-600 dark:text-rose-400 font-bold">{error}</p>}
        <div className="space-y-3 max-h-[28rem] overflow-y-auto pr-1">
          {draftQuestions.map((q, qIdx) => (
            <div key={q.id} className="p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-2.5">
              <div className="flex items-start gap-2">
                <span className="shrink-0 w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-black flex items-center justify-center mt-1">{qIdx + 1}</span>
                <textarea
                  value={q.question}
                  onChange={(e) => updateDraft(q.id, { question: e.target.value })}
                  rows={2}
                  className="flex-1 text-sm font-bold text-slate-800 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 resize-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-8">
                {q.options.map((opt, oIdx) => {
                  const style = ANSWER_STYLES[oIdx];
                  const isCorrect = q.correctAnswer === oIdx;
                  return (
                    <div key={oIdx} className={`flex items-center gap-2 rounded-xl border-2 px-2.5 py-1.5 ${isCorrect ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30' : 'border-slate-200 dark:border-slate-700'}`}>
                      <span className={`shrink-0 w-6 h-6 rounded-lg ${style.bg} flex items-center justify-center text-white`}>
                        <AnswerShapeIcon index={oIdx} className="w-3 h-3" />
                      </span>
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => updateOption(q.id, oIdx, e.target.value)}
                        className="flex-1 min-w-0 text-xs font-semibold bg-transparent text-slate-700 dark:text-slate-200 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => updateDraft(q.id, { correctAnswer: oIdx })}
                        title={isCorrect ? 'Correct answer' : 'Mark as the correct answer'}
                        className={`shrink-0 text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md cursor-pointer ${isCorrect ? 'bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-400 hover:bg-slate-200'}`}
                      >
                        {isCorrect ? 'Correct' : 'Set'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={handleSaveAndOpenLobby}
          disabled={acting}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 disabled:opacity-40 text-white text-sm font-black shadow-lg shadow-emerald-500/30 cursor-pointer transition-all"
        >
          {acting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />} Looks Good — Open Lobby
        </button>
      </div>
    );
  }

  // --- Lobby ---
  if (session.status === 'lobby') {
    const playerCount = Object.keys(session.players).length;
    return (
      <div className="p-5 space-y-4">
        <div className="p-6 rounded-3xl border-2 border-dashed border-indigo-300 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 via-white to-fuchsia-50 dark:from-indigo-950/40 dark:via-slate-950 dark:to-fuchsia-950/20 text-center space-y-3">
          <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">{session.quizTitle}</h3>
          <p className="text-xs text-slate-400">{session.subject} · {session.topic} · {session.yearGroupLabel}</p>
          <div className="flex items-center justify-center gap-2 text-4xl font-black bg-gradient-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">
            <Users className="w-9 h-9 text-indigo-500" /> {playerCount}
          </div>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{playerCount === 0 ? 'Waiting for students to join…' : `player${playerCount === 1 ? '' : 's'} joined — have students open this page`}</p>
          <div className="flex items-center justify-center gap-3">
            <button type="button" onClick={handleStart} disabled={acting || playerCount === 0}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed text-white text-base font-black shadow-lg shadow-emerald-500/30 cursor-pointer transition-all">
              <Play className="w-5 h-5" fill="currentColor" /> Start Game
            </button>
            <button type="button" onClick={handleEnd} disabled={acting}
              className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-rose-600 hover:border-rose-300 text-xs font-bold cursor-pointer transition-colors">
              <RotateCcw className="w-3.5 h-3.5" /> Cancel
            </button>
          </div>
        </div>
        {playerCount > 0 && (
          <div className="flex flex-wrap gap-2 justify-center">
            {Object.entries(session.players).map(([uid, p]: [string, BlooketPlayer]) => (
              <span key={uid} className="px-3 py-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white text-xs font-bold shadow-sm">{p.name}</span>
            ))}
          </div>
        )}
      </div>
    );
  }

  // --- Playing: self-paced, so the host just watches a live Tokens
  // leaderboard (each student is independently cycling through their own
  // trivia/mini-game loop) and can end the quiz for everyone. ---
  const shoppingCount = Object.values(session.players).filter((p: BlooketPlayer) => p.phase === 'minigame').length;
  const modeMeta = BLOOKET_GAME_MODES.find((m) => m.id === session.gameMode) || BLOOKET_GAME_MODES[0];
  return (
    <div className="p-5 space-y-4">
      <div className="p-5 rounded-3xl border-2 border-indigo-200 dark:border-indigo-900 bg-gradient-to-br from-indigo-50 via-white to-fuchsia-50 dark:from-indigo-950/40 dark:via-slate-950 dark:to-fuchsia-950/20 text-center space-y-1.5">
        <h3 className="text-lg font-black text-slate-800 dark:text-slate-100">{session.quizTitle}</h3>
        <p className="text-xs text-slate-400">{session.subject} · {session.topic} · {session.yearGroupLabel} — live now, everyone's playing at their own pace</p>
        <div className="flex items-center justify-center gap-4 pt-1 text-xs font-bold text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {Object.keys(session.players).length} playing</span>
          <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400"><ShoppingBag className="w-3.5 h-3.5" /> {shoppingCount} in {modeMeta.emoji} {modeMeta.label}</span>
        </div>
      </div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-2 flex items-center gap-1.5"><Coins className="w-3.5 h-3.5" /> Live Tokens Leaderboard</p>
        <BlooketLeaderboard players={session.players} />
      </div>
      <button type="button" onClick={handleEnd} disabled={acting}
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-600 hover:border-rose-300 text-sm font-bold cursor-pointer transition-colors">
        <RotateCcw className="w-4 h-4" /> End Quiz
      </button>
    </div>
  );
}

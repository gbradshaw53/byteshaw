/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Users, Copy, Check, Play, Pause, RotateCcw, Maximize2, ArrowLeft, LogOut, Sparkles, Clock, Tv, ExternalLink
} from 'lucide-react';
import { WhiteboardBackground, WhiteboardSessionBoard, WhiteboardSessionInfo } from '../../../types';
import { WhiteboardStrokeCanvas } from './WhiteboardStrokeCanvas';
import { WhiteboardProjectorView } from './WhiteboardProjectorView';
import {
  createWhiteboardSession, getWhiteboardSession, patchWhiteboardSession, endWhiteboardSession,
} from './whiteboardSessionApi';

interface WhiteboardSessionMonitorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTitle: string;
  initialPrompt: string;
  background: WhiteboardBackground;
}

const POLL_MS = 3000;

function formatRemaining(session: WhiteboardSessionInfo): number {
  if (!session.isTimerRunning || !session.timerStartedAt) return session.timerSeconds;
  const elapsed = Math.floor((Date.now() - new Date(session.timerStartedAt).getTime()) / 1000);
  return Math.max(0, session.timerSeconds - elapsed);
}

function formatMs(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function WhiteboardSessionMonitorModal({ isOpen, onClose, initialTitle, initialPrompt, background }: WhiteboardSessionMonitorModalProps) {
  const [session, setSession] = useState<WhiteboardSessionInfo | null>(null);
  const [boards, setBoards] = useState<WhiteboardSessionBoard[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [featuredUid, setFeaturedUid] = useState<string | null>(null);
  const [promptDraft, setPromptDraft] = useState(initialPrompt);
  const [remaining, setRemaining] = useState(60);
  const [showProjectorModal, setShowProjectorModal] = useState(false);

  const sessionIdRef = useRef<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Create the session once, on open.
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setSession(null);
    setBoards([]);
    setError(null);
    setFeaturedUid(null);
    setShowProjectorModal(false);
    (async () => {
      try {
        const created = await createWhiteboardSession(initialTitle, initialPrompt, background);
        if (cancelled) return;
        sessionIdRef.current = created.id;
        setSession(created);
        setPromptDraft(created.questionPrompt);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to start the live session.');
      }
    })();
    return () => { cancelled = true; };
  }, [isOpen]);

  // Poll for the roster + everyone's live strokes.
  useEffect(() => {
    if (!isOpen || !sessionIdRef.current) return;
    const poll = async () => {
      if (!sessionIdRef.current) return;
      try {
        const { session: s, boards: b } = await getWhiteboardSession(sessionIdRef.current);
        setSession(s);
        setBoards(b);
      } catch {
        // Retry next interval
      }
    };
    poll();
    pollRef.current = setInterval(poll, POLL_MS);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [isOpen, session?.id]);

  // Smooth local countdown between polls
  useEffect(() => {
    if (!session) return;
    setRemaining(formatRemaining(session));
    if (!session.isTimerRunning) return;
    const tick = setInterval(() => setRemaining(formatRemaining(session)), 1000);
    return () => clearInterval(tick);
  }, [session]);

  const handleClose = useCallback(async () => {
    if (sessionIdRef.current) {
      try { await endWhiteboardSession(sessionIdRef.current); } catch { /* best-effort */ }
    }
    sessionIdRef.current = null;
    onClose();
  }, [onClose]);

  const pushPrompt = async () => {
    if (!session) return;
    try {
      const updated = await patchWhiteboardSession(session.id, { questionPrompt: promptDraft });
      setSession(updated);
    } catch { /* left as draft */ }
  };

  const startTimer = async (duration?: number) => {
    if (!session) return;
    const updated = await patchWhiteboardSession(session.id, {
      timerSeconds: duration ?? session.timerSeconds,
      isTimerRunning: true,
      timerStartedAt: new Date().toISOString(),
    });
    setSession(updated);
  };

  const pauseTimer = async () => {
    if (!session) return;
    const updated = await patchWhiteboardSession(session.id, {
      timerSeconds: formatRemaining(session),
      isTimerRunning: false,
      timerStartedAt: undefined,
    });
    setSession(updated);
  };

  const resetTimer = async () => {
    if (!session) return;
    const updated = await patchWhiteboardSession(session.id, { timerSeconds: 60, isTimerRunning: false, timerStartedAt: undefined });
    setSession(updated);
  };

  const handleCopyCode = () => {
    if (!session) return;
    navigator.clipboard.writeText(session.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }).catch(() => {});
  };

  const handlePopOutWindow = () => {
    if (!session) return;
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const url = `${origin}/?whiteboard_projector=${encodeURIComponent(session.id)}&code=${encodeURIComponent(session.code)}&title=${encodeURIComponent(session.title || '')}`;
    window.open(url, `whiteboard_projector_${session.id}`, 'width=1280,height=800,menubar=no,toolbar=no,location=no,status=no');
  };

  if (!isOpen) return null;

  const featuredBoard = featuredUid ? boards.find((b) => b.studentUid === featuredUid) : null;

  return createPortal(
    <div className="fixed inset-0 z-[100010] bg-slate-950 text-white flex flex-col font-sans select-none">
      
      {/* If Projector Modal is active, render full-screen projector view */}
      {showProjectorModal && session && (
        <WhiteboardProjectorView
          session={session}
          boards={boards}
          onClose={() => setShowProjectorModal(false)}
        />
      )}

      {/* Header Bar */}
      <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-800 bg-slate-900/90 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {featuredBoard ? (
            <button
              type="button"
              onClick={() => setFeaturedUid(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Class
            </button>
          ) : (
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shrink-0 shadow-md">
                <Users className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-black uppercase tracking-wider text-cyan-400 block">Live Whiteboard Session</span>
                <span className="text-[11px] font-bold text-slate-400 truncate block max-w-[240px]">{initialTitle}</span>
              </div>
            </div>
          )}

          {/* Join Code Display with quick Projector launcher */}
          {session && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-2 pl-3 pr-2.5 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700 hover:border-cyan-500/60 cursor-pointer transition-all shadow-xs"
                title="Click to copy join code"
              >
                <span className="text-[10px] font-bold text-slate-400 uppercase">Code</span>
                <span className="text-lg font-black tracking-[0.25em] text-cyan-300 font-mono">{session.code}</span>
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              </button>

              <button
                type="button"
                onClick={() => setShowProjectorModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs cursor-pointer transition-all shadow-md shadow-cyan-500/20 active:scale-95"
                title="Open Big Projector Screen with huge join code"
              >
                <Tv className="w-3.5 h-3.5 text-slate-950" />
                <span className="hidden sm:inline">Project Code (Large)</span>
                <span className="sm:hidden">Project</span>
              </button>

              <button
                type="button"
                onClick={handlePopOutWindow}
                className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 cursor-pointer transition-colors"
                title="Open Projector in Separate Window (for second screen / smartboard)"
              >
                <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
                <span>Pop Out</span>
              </button>
            </div>
          )}

          <span className="hidden lg:inline-flex items-center gap-1 text-xs font-bold text-slate-400 bg-slate-800/60 px-2.5 py-1 rounded-full">
            <Users className="w-3.5 h-3.5 text-cyan-400" /> {boards.length} connected
          </span>
        </div>

        <button
          type="button"
          onClick={handleClose}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-800/60 text-rose-300 text-xs font-bold cursor-pointer transition-colors shadow-xs"
        >
          <LogOut className="w-3.5 h-3.5" /> End Session
        </button>
      </div>

      {error && (
        <div className="m-4 p-3 bg-rose-950/40 border border-rose-800/60 rounded-xl text-sm text-rose-300">{error}</div>
      )}

      {!session ? (
        <div className="flex-1 flex items-center justify-center text-slate-400 text-sm animate-pulse">Starting session…</div>
      ) : featuredBoard ? (
        // Featured / "Show on Screen" view — one student's board, large.
        <div className="flex-1 flex flex-col p-4 gap-3 min-h-0">
          <div className="flex items-center justify-between shrink-0">
            <span className="text-sm font-black text-white">{featuredBoard.studentName}</span>
            <span className="text-[11px] text-slate-500">Live — updates every few seconds</span>
          </div>
          <div className="flex-1 rounded-2xl border border-slate-700 overflow-hidden bg-white min-h-0 shadow-2xl">
            <WhiteboardStrokeCanvas
              strokes={featuredBoard.strokes}
              background={session.background}
              sourceWidth={featuredBoard.canvasWidth}
              sourceHeight={featuredBoard.canvasHeight}
            />
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Teacher controls: push a prompt + shared timer to every board */}
          <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-slate-800 bg-slate-900/40 shrink-0">
            <div className="flex items-center gap-1.5 flex-1 min-w-[240px] bg-slate-800/80 border border-slate-700 rounded-xl px-2.5 py-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <input
                type="text"
                value={promptDraft}
                onChange={(e) => setPromptDraft(e.target.value)}
                onBlur={pushPrompt}
                onKeyDown={(e) => { if (e.key === 'Enter') pushPrompt(); }}
                placeholder="Question / task for the whole class…"
                className="bg-transparent text-xs font-medium text-white placeholder-slate-500 flex-1 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 px-2.5 py-1.5 rounded-xl font-mono text-sm font-bold text-amber-400">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatMs(remaining)}</span>
              <button type="button" onClick={() => (session.isTimerRunning ? pauseTimer() : startTimer())} className="p-0.5 hover:text-white cursor-pointer" title={session.isTimerRunning ? 'Pause' : 'Start'}>
                {session.isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button type="button" onClick={resetTimer} className="p-0.5 hover:text-white cursor-pointer" title="Reset to 60s">
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Grid of connected boards */}
          <div className="flex-1 overflow-y-auto p-4">
            {boards.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center max-w-xl mx-auto space-y-6">
                <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-xl">
                  <Users className="w-8 h-8" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-xl font-extrabold text-white">Waiting for students to join…</h3>
                  <p className="text-sm text-slate-400">
                    Instruct your students to click <strong className="text-cyan-300">Join Whiteboard</strong> and enter the session code:
                  </p>
                </div>

                {/* Big interactive code banner */}
                <div 
                  onClick={handleCopyCode}
                  className="bg-slate-900/90 border-2 border-cyan-500/40 hover:border-cyan-400 px-8 py-5 rounded-2xl cursor-pointer transition-all shadow-2xl flex flex-col items-center gap-1 group hover:scale-[1.02]"
                >
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Session Join Code</span>
                  <span className="text-5xl sm:text-6xl font-mono font-black tracking-[0.25em] text-cyan-300 group-hover:text-cyan-200">
                    {session.code}
                  </span>
                  <span className="text-xs font-semibold text-slate-400 mt-1 flex items-center gap-1">
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Code Copied!' : 'Click to copy'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowProjectorModal(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-sm shadow-lg shadow-cyan-500/20 cursor-pointer transition-all active:scale-95"
                  >
                    <Tv className="w-4 h-4 text-slate-950" />
                    <span>Open Large Projector Screen</span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePopOutWindow}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-sm cursor-pointer transition-colors shadow-xs"
                  >
                    <ExternalLink className="w-4 h-4 text-cyan-400" />
                    <span>Open in Separate Window</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {boards.map((b) => (
                  <button
                    key={b.studentUid}
                    type="button"
                    onClick={() => setFeaturedUid(b.studentUid)}
                    className="group relative aspect-4/3 rounded-xl overflow-hidden border border-slate-700 hover:border-cyan-500 bg-white transition-colors cursor-pointer shadow-md"
                  >
                    <WhiteboardStrokeCanvas
                      strokes={b.strokes}
                      background={session.background}
                      sourceWidth={b.canvasWidth}
                      sourceHeight={b.canvasHeight}
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-slate-950/85 px-2 py-1 flex items-center justify-between">
                      <span className="text-[10.5px] font-bold text-white truncate">{b.studentName}</span>
                      <Maximize2 className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}

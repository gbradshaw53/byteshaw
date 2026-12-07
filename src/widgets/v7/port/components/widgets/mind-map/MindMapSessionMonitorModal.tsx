/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Users, Copy, Check, LogOut, Lock, Unlock, Save, CheckCircle2,
} from 'lucide-react';
import { CurriculumBlock, MindMapData, MindMapSessionInfo, MindMapSessionParticipant } from '../../../types';
import { MindMapBlock } from './MindMapBlock';
import {
  createMindMapSession, getMindMapSession, patchMindMapSession, endMindMapSession, saveMindMapSessionMap,
} from './mindMapSessionApi';

interface MindMapSessionMonitorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTitle: string;
  initialMindMapData: MindMapData;
  /** Explicitly writes the session's current live map back onto the
   * launching widget's own saved mindMapData (block.mindMapData via
   * onUpdateBlock) — the session itself is otherwise a separate Firestore
   * doc that's simply discarded when it ends, so this is the teacher's
   * one chance to keep what the class built together. */
  onSaveBackToWidget: (finalMindMapData: MindMapData) => void;
}

const POLL_MS = 3000;
// How long after OUR OWN local edit to ignore an incoming poll's map —
// otherwise a poll response that happens to land mid-gesture (e.g. right
// after a node drag) could overwrite what's on screen with the
// server's still-slightly-stale copy before our own debounced push has
// even landed. Comfortably longer than the push debounce below.
const REMOTE_APPLY_GRACE_MS = 1500;
const PUSH_DEBOUNCE_MS = 400;
// A participant not seen in this long is shown as offline rather than
// removed outright — they may just have a slow poll cycle or a flaky
// connection, not have actually left.
const PRESENCE_STALE_MS = 12000;

export function MindMapSessionMonitorModal({ isOpen, onClose, initialTitle, initialMindMapData, onSaveBackToWidget }: MindMapSessionMonitorModalProps) {
  const [session, setSession] = useState<MindMapSessionInfo | null>(null);
  const [liveData, setLiveData] = useState<MindMapData>(initialMindMapData);
  const [participants, setParticipants] = useState<MindMapSessionParticipant[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const sessionIdRef = useRef<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pushTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastLocalEditAtRef = useRef(0);
  const liveDataRef = useRef(liveData);
  liveDataRef.current = liveData;

  // Create the session once, on open.
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setSession(null);
    setParticipants([]);
    setError(null);
    setLiveData(initialMindMapData);
    (async () => {
      try {
        const created = await createMindMapSession(initialTitle, initialMindMapData);
        if (cancelled) return;
        sessionIdRef.current = created.id;
        setSession(created);
        setLiveData(created.mindMapData);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to start the live session.');
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Poll for the roster + the live shared map.
  useEffect(() => {
    if (!isOpen || !sessionIdRef.current) return;
    const poll = async () => {
      if (!sessionIdRef.current) return;
      try {
        const { session: s, participants: p } = await getMindMapSession(sessionIdRef.current);
        setSession(s);
        setParticipants(p);
        // Skip applying the incoming map if we just made (or are about to
        // finish debouncing) a local edit — see REMOTE_APPLY_GRACE_MS.
        if (Date.now() - lastLocalEditAtRef.current > REMOTE_APPLY_GRACE_MS) {
          setLiveData(s.mindMapData);
        }
      } catch {
        // Retry next interval
      }
    };
    poll();
    pollRef.current = setInterval(poll, POLL_MS);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [isOpen, session?.id]);

  const pushMap = useCallback((data: MindMapData) => {
    lastLocalEditAtRef.current = Date.now();
    if (pushTimeoutRef.current) clearTimeout(pushTimeoutRef.current);
    pushTimeoutRef.current = setTimeout(async () => {
      if (!sessionIdRef.current) return;
      try {
        await saveMindMapSessionMap(sessionIdRef.current, liveDataRef.current);
      } catch {
        // Dropped push superseded by the next one
      }
    }, PUSH_DEBOUNCE_MS);
  }, []);

  // The synthetic block MindMapBlock renders/edits — every local change
  // (add/move/edit a node, draw, apply a template…) calls this, which
  // updates the on-screen state immediately and debounces the actual
  // network push, exactly like Whiteboard's own persistStrokes pattern.
  const handleUpdateBlock = useCallback((updatedBlock: CurriculumBlock) => {
    const nextData = updatedBlock.mindMapData || liveDataRef.current;
    setLiveData(nextData);
    pushMap(nextData);
  }, [pushMap]);

  const handleClose = useCallback(async () => {
    if (pushTimeoutRef.current) clearTimeout(pushTimeoutRef.current);
    if (sessionIdRef.current) {
      try { await endMindMapSession(sessionIdRef.current); } catch { /* best-effort */ }
    }
    sessionIdRef.current = null;
    onClose();
  }, [onClose]);

  const handleToggleLock = async () => {
    if (!session) return;
    try {
      const updated = await patchMindMapSession(session.id, { isEditingLocked: !session.isEditingLocked });
      setSession(updated);
    } catch { /* left as-is */ }
  };

  const handleSaveToWidget = () => {
    onSaveBackToWidget(liveDataRef.current);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2500);
  };

  const handleCopyCode = () => {
    if (!session) return;
    navigator.clipboard.writeText(session.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }).catch(() => {});
  };

  if (!isOpen) return null;

  const syntheticBlock: CurriculumBlock = {
    id: session?.id || 'live-mind-map-session',
    type: 'mind_map',
    title: session?.title || initialTitle,
    content: '',
    mindMapData: liveData,
  };

  const now = Date.now();
  const onlineCount = participants.filter((p) => now - new Date(p.lastSeenAt).getTime() < PRESENCE_STALE_MS).length;

  return createPortal(
    <div className="fixed inset-0 z-[100010] bg-slate-950 text-white flex flex-col font-sans select-none">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-800 bg-slate-900/90 shrink-0 flex-wrap">
        <div className="flex items-center gap-3 min-w-0 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shrink-0 shadow-md">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-black uppercase tracking-wider text-cyan-400 block">Live Mind Map Session</span>
              <span className="text-[11px] font-bold text-slate-400 truncate block max-w-[240px]">{initialTitle}</span>
            </div>
          </div>

          {session && (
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
          )}

          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 bg-slate-800/60 px-2.5 py-1 rounded-full">
            <Users className="w-3.5 h-3.5 text-cyan-400" /> {onlineCount} connected
          </span>

          {participants.length > 0 && (
            <div className="hidden lg:flex items-center gap-1 flex-wrap max-w-[360px]">
              {participants.slice(0, 8).map((p) => {
                const isOnline = now - new Date(p.lastSeenAt).getTime() < PRESENCE_STALE_MS;
                return (
                  <span key={p.uid} className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full ${isOnline ? 'bg-emerald-950/50 text-emerald-300 border border-emerald-800/50' : 'bg-slate-800/60 text-slate-500 border border-slate-700'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                    {p.name}
                  </span>
                );
              })}
              {participants.length > 8 && (
                <span className="text-[10px] font-bold text-slate-500">+{participants.length - 8} more</span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleLock}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors border ${
              session?.isEditingLocked
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
            title={session?.isEditingLocked ? 'Unlock — let students edit again' : 'Lock editing — freeze the map for review/discussion (you can still edit)'}
          >
            {session?.isEditingLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{session?.isEditingLocked ? 'Locked' : 'Lock Editing'}</span>
          </button>

          <button
            type="button"
            onClick={handleSaveToWidget}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors border ${
              justSaved
                ? 'bg-emerald-600 text-white border-emerald-500'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
            title="Save this session's current map back onto the widget you started it from"
          >
            {justSaved ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5 text-emerald-400" />}
            <span className="hidden sm:inline">{justSaved ? 'Saved!' : 'Save to Widget'}</span>
          </button>

          <button
            type="button"
            onClick={handleClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-800/60 text-rose-300 text-xs font-bold cursor-pointer transition-colors shadow-xs"
          >
            <LogOut className="w-3.5 h-3.5" /> End Session
          </button>
        </div>
      </div>

      {error && (
        <div className="m-4 p-3 bg-rose-950/40 border border-rose-800/60 rounded-xl text-sm text-rose-300">{error}</div>
      )}

      {!session ? (
        <div className="flex-1 flex items-center justify-center text-slate-400 text-sm animate-pulse">Starting session…</div>
      ) : (
        <div className="flex-1 min-h-0 relative">
          <MindMapBlock
            block={syntheticBlock}
            isTeacherMode
            onUpdateBlock={handleUpdateBlock}
            fillContainer
          />
        </div>
      )}
    </div>,
    document.body
  );
}

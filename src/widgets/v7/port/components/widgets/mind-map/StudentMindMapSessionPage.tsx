/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LogOut, AlertCircle, Lock, Users, Loader2 } from 'lucide-react';
import { CurriculumBlock, MindMapData, MindMapSessionInfo } from '../../../types';
import { MindMapBlock } from './MindMapBlock';
import { getMindMapSessionState, saveMindMapSessionMap, leaveMindMapSession } from './mindMapSessionApi';

interface StudentMindMapSessionPageProps {
  session: MindMapSessionInfo;
  onLeave: () => void;
}

const STATE_POLL_MS = 3000;
const REMOTE_APPLY_GRACE_MS = 1500;
const PUSH_DEBOUNCE_MS = 400;

/** A student's (or a teacher/admin testing it) full-page view of a joined
 * Mind Map Session — the SAME shared, live-edited map everyone else in the
 * session sees, unlike a Whiteboard Session's per-student board. Mirrors
 * StudentWhiteboardSessionPage.tsx's poll/push structure. */
export function StudentMindMapSessionPage({ session: initialSession, onLeave }: StudentMindMapSessionPageProps) {
  const [session, setSession] = useState<MindMapSessionInfo>(initialSession);
  const [liveData, setLiveData] = useState<MindMapData>(initialSession.mindMapData);
  const [ended, setEnded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const pushTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastLocalEditAtRef = useRef(0);
  const liveDataRef = useRef(liveData);
  liveDataRef.current = liveData;

  // Poll session state (the live shared map, title, isActive, lock status)
  useEffect(() => {
    const poll = async () => {
      try {
        const s = await getMindMapSessionState(initialSession.id);
        setSession(s);
        if (!s.isActive) setEnded(true);
        if (Date.now() - lastLocalEditAtRef.current > REMOTE_APPLY_GRACE_MS) {
          setLiveData(s.mindMapData);
        }
      } catch {
        // Polling retry
      }
    };
    const interval = setInterval(poll, STATE_POLL_MS);
    return () => clearInterval(interval);
  }, [initialSession.id]);

  const pushMap = useCallback((data: MindMapData) => {
    lastLocalEditAtRef.current = Date.now();
    if (pushTimeoutRef.current) clearTimeout(pushTimeoutRef.current);
    pushTimeoutRef.current = setTimeout(async () => {
      setIsSaving(true);
      try {
        await saveMindMapSessionMap(initialSession.id, liveDataRef.current);
      } catch {
        // Dropped push superseded by the next one
      } finally {
        setIsSaving(false);
      }
    }, PUSH_DEBOUNCE_MS);
  }, [initialSession.id]);

  const handleUpdateBlock = useCallback((updatedBlock: CurriculumBlock) => {
    if (session.isEditingLocked) return; // Server would reject it anyway — don't even show the local change taking hold.
    const nextData = updatedBlock.mindMapData || liveDataRef.current;
    setLiveData(nextData);
    pushMap(nextData);
  }, [pushMap, session.isEditingLocked]);

  const handleLeave = async () => {
    if (pushTimeoutRef.current) clearTimeout(pushTimeoutRef.current);
    try { await leaveMindMapSession(initialSession.id); } catch { /* best-effort */ }
    onLeave();
  };

  const syntheticBlock: CurriculumBlock = {
    id: session.id,
    type: 'mind_map',
    title: session.title,
    content: '',
    mindMapData: liveData,
  };

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col bg-slate-950 select-none">
      {/* Header Bar */}
      <div className="bg-slate-900 text-white p-2.5 px-4 flex items-center justify-between gap-3 flex-wrap border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shrink-0 shadow-md">
            <Users className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-black tracking-wide uppercase text-cyan-400 block leading-tight">Live Mind Map Session</span>
            <span className="text-[11px] font-bold text-slate-300 truncate block max-w-[50vw]">{session.title}</span>
          </div>
          {session.isEditingLocked && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 bg-amber-950/50 border border-amber-800/50 px-2 py-1 rounded-full">
              <Lock className="w-3 h-3" /> Locked by teacher
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="text-[10px] text-slate-400 hidden sm:flex items-center gap-1">
            {isSaving ? (
              <span className="inline-flex items-center gap-1 text-cyan-400">
                <Loader2 className="w-3 h-3 animate-spin" /> Saving…
              </span>
            ) : (
              <span className="text-emerald-400 font-bold">Saved live</span>
            )}
          </div>

          <button
            type="button"
            onClick={handleLeave}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-bold cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" /> Leave
          </button>
        </div>
      </div>

      {ended && (
        <div className="bg-amber-500 text-slate-950 font-black text-xs px-4 py-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4" /> The teacher has ended this live mind map session.
          </span>
          <button type="button" onClick={onLeave} className="underline cursor-pointer font-bold">Exit</button>
        </div>
      )}

      <div className="flex-1 min-h-0 relative">
        <MindMapBlock
          block={syntheticBlock}
          isTeacherMode
          onUpdateBlock={handleUpdateBlock}
          fillContainer
        />
      </div>
    </div>
  );
}

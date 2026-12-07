/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Users, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { MindMapSessionInfo } from '../../../types';
import { joinMindMapSession } from './mindMapSessionApi';

interface JoinMindMapSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJoined: (session: MindMapSessionInfo) => void;
  initialCode?: string;
}

/** Entry point for a student (or a teacher/admin testing it) to join a
 * teacher's live Mind Map Session by typing the short code shown on their
 * screen — opened from the "Join Mind Map" button in AppHeader.tsx, same
 * pattern as JoinWhiteboardSessionModal.tsx. On success, hands the joined
 * session up to App.tsx, which swaps to the full-page
 * StudentMindMapSessionPage. */
export function JoinMindMapSessionModal({ isOpen, onClose, onJoined, initialCode = '' }: JoinMindMapSessionModalProps) {
  const [code, setCode] = useState(initialCode);
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialCode) setCode(initialCode.toUpperCase());
  }, [initialCode]);

  if (!isOpen) return null;

  const handleJoin = async () => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setIsJoining(true);
    setError(null);
    try {
      const session = await joinMindMapSession(clean);
      setCode('');
      onJoined(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join that session.');
    } finally {
      setIsJoining(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100010] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl w-full max-w-sm p-6 shadow-2xl text-slate-900 dark:text-slate-100 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" onClick={onClose} className="absolute top-3 right-3 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg cursor-pointer">
          <X className="w-4 h-4" />
        </button>

        <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md mb-3">
          <Users className="w-6 h-6" />
        </div>
        <h3 className="text-base font-black">Join Mind Map Session</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
          Enter the code your teacher is showing on screen. Everyone who joins edits the SAME map together.
        </p>

        <input
          type="text"
          autoFocus
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => { if (e.key === 'Enter') handleJoin(); }}
          placeholder="e.g. AB3XQ9"
          maxLength={8}
          className="w-full text-center text-2xl font-black tracking-[0.35em] font-mono uppercase bg-slate-50 dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-700 rounded-xl px-3 py-3 focus:outline-none focus:border-cyan-500"
        />

        {error && (
          <div className="mt-3 p-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 rounded-xl text-xs text-rose-700 dark:text-rose-300 flex items-center gap-1.5 text-left">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleJoin}
          disabled={isJoining || !code.trim()}
          className="w-full mt-4 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-xl text-sm font-black cursor-pointer transition-colors"
        >
          {isJoining ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
          <span>{isJoining ? 'Joining…' : 'Join Session'}</span>
        </button>
      </div>
    </div>,
    document.body
  );
}

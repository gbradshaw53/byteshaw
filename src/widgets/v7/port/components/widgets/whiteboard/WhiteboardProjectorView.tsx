/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, Copy, Check, ExternalLink, Maximize2, Minimize2, 
  Sparkles, ArrowLeft, Clock, ShieldCheck, QrCode
} from 'lucide-react';
import { WhiteboardSessionBoard, WhiteboardSessionInfo } from '../../../types';
import { getWhiteboardSession } from './whiteboardSessionApi';

interface WhiteboardProjectorViewProps {
  session: WhiteboardSessionInfo;
  boards?: WhiteboardSessionBoard[];
  onClose?: () => void;
  isStandalone?: boolean;
}

export function WhiteboardProjectorView({ 
  session: initialSession, 
  boards: initialBoards = [], 
  onClose,
  isStandalone = false 
}: WhiteboardProjectorViewProps) {
  const [session, setSession] = useState<WhiteboardSessionInfo>(initialSession);
  const [boards, setBoards] = useState<WhiteboardSessionBoard[]>(initialBoards);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);

  // If in standalone window mode, poll for session updates & roster
  useEffect(() => {
    if (!isStandalone || !session?.id) return;
    const interval = setInterval(async () => {
      try {
        const data = await getWhiteboardSession(session.id);
        if (data.session) setSession(data.session);
        if (data.boards) setBoards(data.boards);
      } catch {
        // Polling retry
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [isStandalone, session?.id]);

  // Keep state in sync with parent props if provided
  useEffect(() => {
    setSession(initialSession);
  }, [initialSession]);

  useEffect(() => {
    if (initialBoards) setBoards(initialBoards);
  }, [initialBoards]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(session.code).then(() => {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }).catch(() => {});
  };

  const getJoinUrl = () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return `${origin}/?join_whiteboard=${session.code}`;
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(getJoinUrl()).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }).catch(() => {});
  };

  const handlePopOutWindow = () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const url = `${origin}/?whiteboard_projector=${encodeURIComponent(session.id)}&code=${encodeURIComponent(session.code)}&title=${encodeURIComponent(session.title || '')}`;
    window.open(url, `whiteboard_projector_${session.id}`, 'width=1280,height=800,menubar=no,toolbar=no,location=no,status=no');
  };

  const toggleBrowserFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsBrowserFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsBrowserFullscreen(false)).catch(() => {});
    }
  };

  return (
    <div className="fixed inset-0 z-[100020] bg-slate-950 text-white flex flex-col w-screen h-screen overflow-hidden select-none animate-fade-in font-sans">
      {/* Background ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-tr from-cyan-500/15 via-blue-500/10 to-indigo-500/15 blur-[140px] rounded-full pointer-events-none" />

      {/* Top Projector Bar */}
      <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md shrink-0 relative z-10">
        <div className="flex items-center gap-3">
          {onClose && !isStandalone && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer transition-colors shadow-sm"
              title="Return to Student Monitor Dashboard"
            >
              <ArrowLeft className="w-4 h-4 text-cyan-400" />
              <span>Back to Monitor</span>
            </button>
          )}

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-md">
              <Users className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-cyan-400 block">Classroom Live Display</span>
              <span className="text-xs font-bold text-slate-300 truncate max-w-sm block">{session.title || 'Live Whiteboard Session'}</span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          {!isStandalone && (
            <button
              type="button"
              onClick={handlePopOutWindow}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-bold cursor-pointer transition-colors shadow-xs"
              title="Open Projector in Separate Window / Second Monitor"
            >
              <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Separate Window</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleBrowserFullscreen}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-bold cursor-pointer transition-colors shadow-xs"
            title="Toggle Fullscreen"
          >
            {isBrowserFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isBrowserFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
          </button>
        </div>
      </div>

      {/* Main Projector Hero Screen */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-10 text-center relative z-10 overflow-y-auto">
        <div className="w-full max-w-4xl flex flex-col items-center space-y-8 my-auto">
          
          {/* Instructions Header */}
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs md:text-sm font-black uppercase tracking-widest shadow-inner">
              <ShieldCheck className="w-4 h-4 text-cyan-400" /> Student Join Instructions
            </span>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight">
              Open <span className="text-cyan-400">Join Whiteboard</span> & Enter Code:
            </h1>
          </div>

          {/* Giant Join Code Box */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 rounded-3xl blur-xl opacity-40 group-hover:opacity-60 transition duration-500" />
            <div 
              onClick={handleCopyCode}
              className="relative bg-slate-900/90 border-2 border-cyan-500/50 hover:border-cyan-400 px-8 py-6 sm:px-14 sm:py-8 rounded-3xl shadow-2xl flex flex-col items-center gap-3 cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.99]"
              title="Click to copy code"
            >
              <span className="text-xs font-black tracking-[0.2em] text-slate-400 uppercase">Session Code</span>
              <span className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-[0.25em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-cyan-200 font-mono select-all drop-shadow-[0_4px_16px_rgba(34,211,238,0.3)]">
                {session.code}
              </span>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mt-1">
                {copiedCode ? (
                  <span className="text-emerald-400 flex items-center gap-1.5"><Check className="w-4 h-4" /> Code Copied!</span>
                ) : (
                  <span className="flex items-center gap-1.5 hover:text-cyan-300"><Copy className="w-3.5 h-3.5" /> Click code to copy</span>
                )}
              </div>
            </div>
          </div>

          {/* Connected Students Roster Badge */}
          <div className="flex flex-col items-center gap-3">
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-slate-900 border border-slate-800 text-sm font-bold shadow-lg">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-200">
                <strong className="text-white text-base">{boards.length}</strong> {boards.length === 1 ? 'Student Connected' : 'Students Connected'}
              </span>
            </div>

            {/* Live Student Name Badges */}
            {boards.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2 max-w-2xl max-h-32 overflow-y-auto p-2">
                {boards.map((b) => (
                  <span 
                    key={b.studentUid} 
                    className="px-3 py-1 bg-slate-900/80 border border-slate-700/80 rounded-xl text-xs font-semibold text-slate-300 animate-fade-in"
                  >
                    {b.studentName}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Active Question / Task Prompt Banner (if provided) */}
          {session.questionPrompt && (
            <div className="w-full max-w-2xl bg-gradient-to-r from-slate-900/90 via-slate-850/90 to-slate-900/90 border border-cyan-500/30 rounded-2xl p-5 text-left shadow-xl">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider mb-1.5">
                <Sparkles className="w-4 h-4" /> Class Task / Question
              </div>
              <p className="text-base sm:text-lg font-bold text-white leading-relaxed">
                {session.questionPrompt}
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { Sparkles, Users, RotateCw, Clock, Play, Pause, RotateCcw, Copy, Download, Check } from 'lucide-react';

/** V7's live whiteboard sessions: off in ByteShaw (see the button below). */
const LIVE_SESSIONS = false;

interface WhiteboardHeaderBarProps {
  title: string;
  promptText: string;
  setPromptText: (value: string) => void;
  isEditingPrompt: boolean;
  setIsEditingPrompt: (value: boolean) => void;
  onPromptCommit: () => void;
  isTeacherMode: boolean;
  onOpenSession: () => void;
  isShowMeMode: boolean;
  onToggleShowMe: () => void;
  isRotated180: boolean;
  onToggleRotate: () => void;
  timerSeconds: number;
  isTimerRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  formatTimer: (sec: number) => string;
  copied: boolean;
  onCopyToClipboard: () => void;
  onExportSnapshot: () => void;
}

/** Top bar of the whiteboard: title/prompt, Show-Me & rotate controls, and the quick timer + export buttons. */
export function WhiteboardHeaderBar({
  title,
  promptText,
  setPromptText,
  isEditingPrompt,
  setIsEditingPrompt,
  onPromptCommit,
  isTeacherMode,
  onOpenSession,
  isShowMeMode,
  onToggleShowMe,
  isRotated180,
  onToggleRotate,
  timerSeconds,
  isTimerRunning,
  onToggleTimer,
  onResetTimer,
  formatTimer,
  copied,
  onCopyToClipboard,
  onExportSnapshot,
}: WhiteboardHeaderBarProps) {
  return (
    <div className="bg-slate-900 text-white p-2.5 px-4 flex items-center justify-between gap-3 flex-wrap border-b border-slate-800 z-30">
      {/* Left: Title & Question Prompt */}
      <div className="flex items-center gap-3 flex-1 min-w-[200px]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-black tracking-wide uppercase text-cyan-400 block leading-tight">
              Mini-Whiteboard
            </span>
            <span className="text-[11px] font-bold text-slate-300 block truncate max-w-[220px]">
              {title}
            </span>
          </div>
        </div>

        {/* Question / Task Prompt Toggle */}
        {promptText && (
          <div className="hidden sm:flex items-center gap-1.5 bg-slate-800/90 border border-slate-700 px-2.5 py-1 rounded-xl text-xs font-medium text-amber-300 max-w-md truncate">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
            {isEditingPrompt ? (
              <input
                autoFocus
                type="text"
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                onBlur={() => {
                  setIsEditingPrompt(false);
                  onPromptCommit();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setIsEditingPrompt(false);
                    onPromptCommit();
                  }
                }}
                className="bg-transparent border-b border-amber-400 focus:outline-none text-white text-xs w-full"
              />
            ) : (
              <span
                onDoubleClick={() => setIsEditingPrompt(true)}
                className="truncate cursor-text"
                title="Double-click to edit teacher question"
              >
                {promptText}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Center: 3, 2, 1 SHOW ME! Mode */}
      <div className="flex items-center gap-2">
        {/* ByteShaw: V7's live sessions need its server and pupil logins, which ByteShaw doesn't have. The
            "Live mini whiteboards" server app (Teachers › Generic tools) does this instead. */}
        {LIVE_SESSIONS && isTeacherMode && (
          <button
            type="button"
            onClick={onOpenSession}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 hover:border-cyan-500/60 transition-all shadow-md cursor-pointer"
            title="Give students a join code so you can see everyone's mini-whiteboard live and show any of them on screen"
          >
            <Users className="w-3.5 h-3.5 text-cyan-400" />
            <span>Start Live Session</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleShowMe}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black transition-all shadow-md cursor-pointer border ${
            isShowMeMode
              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300 animate-pulse'
              : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white border-cyan-400/40'
          }`}
          title="3, 2, 1 SHOW ME! Fullscreen presentation for teacher"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{isShowMeMode ? 'Exit Show Me' : '3, 2, 1 Show Me!'}</span>
        </button>

        {/* Rotate 180° (Show Surface Pro to Teacher) */}
        <button
          type="button"
          onClick={onToggleRotate}
          className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
            isRotated180
              ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border-slate-700'
          }`}
          title="Flip screen 180° to show teacher across desk"
        >
          <RotateCw className="w-4 h-4" />
        </button>
      </div>

      {/* Right: Timer & Tools */}
      <div className="flex items-center gap-2">
        {/* Quick Timer */}
        <div className="bg-slate-800 border border-slate-700 px-2 py-1 rounded-xl flex items-center gap-1.5 font-mono text-xs font-bold text-amber-400">
          <Clock className="w-3.5 h-3.5" />
          <span>{formatTimer(timerSeconds)}</span>
          <button
            type="button"
            onClick={onToggleTimer}
            className="p-0.5 hover:text-white"
          >
            {isTimerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          </button>
          <button
            type="button"
            onClick={onResetTimer}
            className="p-0.5 hover:text-white"
            title="Reset 60s Timer"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>

        {/* Copy snapshot */}
        <button
          type="button"
          onClick={onCopyToClipboard}
          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 cursor-pointer"
          title="Copy snapshot to clipboard (paste in OneNote / Teams)"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
        </button>

        {/* Download PNG */}
        <button
          type="button"
          onClick={onExportSnapshot}
          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 cursor-pointer"
          title="Download PNG snapshot"
        >
          <Download className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

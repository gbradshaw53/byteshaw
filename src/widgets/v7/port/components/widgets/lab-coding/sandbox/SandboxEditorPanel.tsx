/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Play, Check, Lightbulb, Eye, EyeOff, FileCode2, Loader2 } from 'lucide-react';
import Editor from 'react-simple-code-editor';
import { highlight as prismHighlight, languages } from 'prismjs';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism-tomorrow.css';
import { CurriculumBlock, Exercise } from '../../../../types';
import { pythonAutoIndent } from '../../assessments/assessment-block/AssessmentCodeSnippetEditor';

interface SandboxEditorPanelProps {
  block: CurriculumBlock;
  sandboxCode: string;
  setSandboxCode: (code: string) => void;
  sandboxPassed: boolean | null;
  setSandboxPassed: (passed: boolean | null) => void;
  handleRunCode: () => void;
  selectedExercise: Exercise;
  setShowHint: (show: boolean) => void;
  failedAttempts: number;
  showSolution: boolean;
  setShowSolution: React.Dispatch<React.SetStateAction<boolean>>;
}

const FONT = { fontFamily: '"Fira Code", "JetBrains Mono", Consolas, monospace', fontSize: 14, lineHeight: '1.7' };

/** The code editor: file tab and Run button on top, then the code with
 *  line numbers. Python gets auto-indent after a colon; Ctrl+Enter runs. */
export function SandboxEditorPanel({
  block,
  sandboxCode,
  setSandboxCode,
  sandboxPassed,
  setSandboxPassed,
  handleRunCode,
  selectedExercise,
  setShowHint,
  failedAttempts,
  showSolution,
  setShowSolution,
}: SandboxEditorPanelProps) {
  const language = block.sandboxData?.language || 'python';
  const ext = language === 'python' ? 'py' : language === 'html' ? 'html' : 'js';
  const lineCount = Math.max(sandboxCode.split('\n').length, 1);
  const change = (code: string) => {
    setSandboxCode(code);
    if (sandboxPassed !== null) setSandboxPassed(null);
  };
  const [running, setRunning] = useState(false);
  const run = async () => {
    if (running) return;
    setRunning(true);
    try { await Promise.resolve(handleRunCode()); } finally { setRunning(false); }
  };

  // The native caret here is correctly cyan (CSS verified), but the browser
  // doesn't reliably paint a visible blinking caret in this editor — same
  // issue as the other code editors — so draw our own. Position updates are
  // imperative DOM writes, not React state, so typing never triggers an
  // extra re-render of the Editor (an earlier version used setState per
  // keystroke for this and broke typing).
  const editorWrapRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLDivElement>(null);
  const [caretFocused, setCaretFocused] = useState(false);
  const lineHeightPx = FONT.fontSize * parseFloat(FONT.lineHeight);

  const syncCaretPosition = () => {
    const ta = editorWrapRef.current?.querySelector('textarea');
    const caretEl = caretRef.current;
    if (!ta || !caretEl) return;
    const before = ta.value.slice(0, ta.selectionStart ?? 0);
    const lines = before.split('\n');
    const row = lines.length - 1;
    const col = lines[lines.length - 1].length;
    caretEl.style.top = `calc(0.75rem + ${row * lineHeightPx}px)`;
    caretEl.style.left = `calc(1rem + ${col}ch)`;
  };

  useEffect(() => {
    const ta = editorWrapRef.current?.querySelector('textarea');
    if (!ta) return;
    const onFocus = () => setCaretFocused(true);
    const onBlur = () => setCaretFocused(false);
    ta.addEventListener('keyup', syncCaretPosition);
    ta.addEventListener('click', syncCaretPosition);
    ta.addEventListener('input', syncCaretPosition);
    ta.addEventListener('focus', onFocus);
    ta.addEventListener('blur', onBlur);
    return () => {
      ta.removeEventListener('keyup', syncCaretPosition);
      ta.removeEventListener('click', syncCaretPosition);
      ta.removeEventListener('input', syncCaretPosition);
      ta.removeEventListener('focus', onFocus);
      ta.removeEventListener('blur', onBlur);
    };
  }, []);

  useEffect(() => {
    if (caretFocused) syncCaretPosition();
  }, [caretFocused]);

  return (
    <div className="flex flex-col bg-[#1d1f21]">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2 bg-slate-900 border-b border-slate-800">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1d1f21] text-xs font-semibold text-slate-200">
          <FileCode2 className="w-3.5 h-3.5 text-cyan-400" /> main.{ext}
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          {sandboxPassed === true && (
            <span className="lab-pop inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 text-xs font-semibold"><Check className="w-3.5 h-3.5" /> Solved 🎉</span>
          )}
          {failedAttempts >= 3 && selectedExercise.solution && (
            <button type="button" onClick={() => setShowSolution((p) => !p)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer">
              {showSolution ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />} {showSolution ? 'Hide solution' : 'Show solution'}
            </button>
          )}
          {selectedExercise.hint && (
            <button type="button" onClick={() => setShowHint(true)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-amber-300 hover:bg-amber-500/10 cursor-pointer">
              <Lightbulb className="w-3.5 h-3.5" /> Clue
            </button>
          )}
          <button type="button" onClick={run} disabled={running} className="lab-sheen inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-700 text-white text-sm font-semibold shadow-sm hover:shadow-lg hover:shadow-emerald-500/30 active:scale-[0.95] transition-all cursor-pointer disabled:cursor-wait" title="Run your code (Ctrl+Enter)">
            {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />} {running ? 'Running…' : 'Run'}
          </button>
        </div>
      </div>

      <div
        className="flex min-h-[260px] max-h-[460px] overflow-auto cursor-text"
        onClick={(e) => { const ta = e.currentTarget.querySelector('textarea'); if (ta && e.target === e.currentTarget) ta.focus(); }}
      >
        <div aria-hidden="true" className="select-none text-right text-slate-600 bg-black/20 border-r border-slate-800 py-3 px-3 shrink-0" style={FONT}>
          {Array.from({ length: lineCount }, (_, i) => <div key={i}>{i + 1}</div>)}
        </div>
        <div ref={editorWrapRef} className="relative flex-1 min-w-0 px-4 py-3">
          <Editor
            value={sandboxCode}
            onValueChange={change}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void run(); return; }
              if (language === 'python') pythonAutoIndent(e, change);
            }}
            tabSize={language === 'python' ? 4 : 2}
            highlight={(code) => prismHighlight(code, language === 'python' ? languages.python : languages.javascript, language) || '&nbsp;'}
            padding={0}
            placeholder={language === 'python' ? '# Type your code here…' : '// Type your code here…'}
            style={{ ...FONT, minHeight: '230px', backgroundColor: 'transparent', color: '#f8fafc' }}
            textareaClassName="code-editor-textarea prep-code-caret sandbox-caret-off focus:outline-none w-full h-full resize-none bg-transparent"
          />
          {caretFocused && (
            <div
              ref={caretRef}
              aria-hidden="true"
              className="sandbox-synthetic-caret"
              style={{ position: 'absolute', fontFamily: FONT.fontFamily, fontSize: FONT.fontSize }}
            />
          )}
        </div>
      </div>
      <style>{`
        @keyframes sandbox-caret-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
        .sandbox-synthetic-caret {
          width: 2px;
          height: 18px;
          background-color: #38bdf8;
          animation: sandbox-caret-blink 1s step-end infinite;
          pointer-events: none;
        }
        textarea.sandbox-caret-off {
          caret-color: transparent !important;
        }
      `}</style>
    </div>
  );
}

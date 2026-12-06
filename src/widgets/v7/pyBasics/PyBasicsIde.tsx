/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Play, Square, RotateCcw, Lightbulb } from 'lucide-react';
import PythonCodeEditor from '../python/PythonCodeEditor';
import PyBasicsCopyCode from './PyBasicsCopyCode';
import { useGcsePythonExecution } from '../python/useGcsePythonExecution';
import { PyBasicsItem } from './pyBasicsContent';
import { MascotCharacter, MascotMood, pickMascotMessage } from './MascotCharacter';
import { checkPyBasicsAnswer } from './pyBasicsApi';
import { appConfirm } from '../shims';
import { PyBasicsCelebration } from './PyBasicsCelebration';

interface PyBasicsIdeProps {
  instanceId: string;
  item: PyBasicsItem;
  initialCode: string;
  onCodeChange: (code: string) => void;
  onPassed: () => void;
  alreadyPassed: boolean;
  themeMode?: 'light' | 'dark';
}

/** The run/code/output workspace for one exercise — reuses the GCSE
 * Python widget's own Skulpt execution hook and code editor as-is (both
 * are fully generic, no GCSE-specific coupling), wrapped with a simpler,
 * more encouraging shell: a big Run button, a plain-language output panel
 * instead of a raw terminal, hints a student can reveal one at a time,
 * and the mascot reacting to whether the run actually matched what the
 * exercise is checking for.
 */
export function PyBasicsIde({ instanceId, item, initialCode, onCodeChange, onPassed, alreadyPassed, themeMode = 'dark' }: PyBasicsIdeProps) {
  const [codeContent, setCodeContent] = useState(initialCode);
  const [revealedHints, setRevealedHints] = useState(0);
  // Runs that didn't pass yet, so help can step up for a pupil who is stuck.
  const [failedAttempts, setFailedAttempts] = useState(0);
  // A little celebration each time the task passes (big the first time).
  const [celebration, setCelebration] = useState({ n: 0, first: false });
  const alreadyPassedRef = useRef(alreadyPassed);
  alreadyPassedRef.current = alreadyPassed;
  const [mood, setMood] = useState<MascotMood>('idle');
  const [mascotMessage, setMascotMessage] = useState<string>(pickMascotMessage('idle'));
  const virtualFilesRef = useRef<Record<string, string>>({});
  const wasRunningRef = useRef(false);

  // Synthetic caret for the stdin answer box — see the comment where it's
  // rendered below for why. stdinCaretLeft is measured (not assumed from
  // character count) since this is a proportional font, unlike the
  // monospace code editor's `ch`-unit caret.
  const stdinInputRef = useRef<HTMLInputElement>(null);
  const stdinMirrorRef = useRef<HTMLSpanElement>(null);
  const [stdinInputFocused, setStdinInputFocused] = useState(false);
  const [stdinCaretLeft, setStdinCaretLeft] = useState(0);

  useEffect(() => {
    setCodeContent(initialCode);
    setRevealedHints(0);
    setFailedAttempts(0);
    setMood('idle');
    setMascotMessage(pickMascotMessage('idle'));
  }, [item.id, initialCode]);

  const {
    terminalOutput,
    isRunning,
    errorLine,
    isWaitingForInput,
    currentTypedInput,
    setCurrentTypedInput,
    handleInputSubmit,
    handleRunClick,
  } = useGcsePythonExecution({
    instanceId,
    activeItemId: item.id,
    activeMilestoneId: 'py-basics',
    codeContent,
    virtualFilesRef,
    saveDraft: onCodeChange,
  });

  useEffect(() => {
    if (stdinMirrorRef.current) setStdinCaretLeft(stdinMirrorRef.current.offsetWidth);
  }, [currentTypedInput]);

  useEffect(() => {
    if (isRunning) {
      wasRunningRef.current = true;
      setMood('thinking');
      setMascotMessage(pickMascotMessage('thinking'));
      return;
    }
    if (!wasRunningRef.current) return; // only react on a genuine run->stop transition
    wasRunningRef.current = false;
    if (isWaitingForInput) return; // paused for input, not actually finished yet

    if (item.type === 'lesson') {
      setMood('idle');
      setMascotMessage(`Nice — now try changing something and run it again!`);
      return;
    }

    // A blank/errored run is an instant fail with no AI call needed — the
    // interesting judgement call (did this genuinely satisfy the task) only
    // applies once there's real output to actually judge.
    const trimmed = terminalOutput.trim();
    const genuinelyBlank = !trimmed || /no printed output/i.test(trimmed);
    const hasPythonError = /❌ \[python error\]/i.test(trimmed);
    if (genuinelyBlank || hasPythonError) {
      setFailedAttempts((n) => n + 1);
      setMood('encouraging');
      setMascotMessage(hasPythonError ? 'There\'s an error in your code — check the message above and try again.' : pickMascotMessage('encouraging'));
      return;
    }

    let cancelled = false;
    setMood('thinking');
    setMascotMessage('Let me check that for you...');
    checkPyBasicsAnswer({
      itemTitle: item.title,
      instructions: item.instructions,
      expectedHints: item.expectedOutputContains,
      studentCode: codeContent,
      output: terminalOutput,
      startingCode: item.initialCode,
    }).then((result) => {
      if (cancelled) return;
      if (result.passed) {
        // Even when checkFailed is true (the real AI judge couldn't be
        // reached — see pyBasicsApi.ts's fallback), a "passed" here still
        // means the regex fallback found a genuine, positive match against
        // this exercise's own expected-output hints, not a guess made from
        // nothing — good enough to actually record, rather than leaving a
        // correct student's work unmarked just because the AI was busy.
        setMood('celebrating');
        setMascotMessage(result.feedback || pickMascotMessage('celebrating', item.title));
        setCelebration((c) => ({ n: c.n + 1, first: !alreadyPassedRef.current }));
        onPassed();
      } else if (result.checkFailed) {
        // The AI judge couldn't be reached AND the fallback found nothing
        // to go on either — genuinely nothing to record either way, so
        // don't count it against the student or push the AI-help ladder
        // forward for something that wasn't their mistake.
        setMood('idle');
        setMascotMessage(result.feedback);
      } else {
        setFailedAttempts((n) => n + 1);
        setMood('encouraging');
        setMascotMessage(result.feedback || pickMascotMessage('encouraging'));
      }
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning]);

  const handleReset = async () => {
    if (!(await appConfirm('Reset this exercise back to the starting code? Your changes will be lost.'))) return;
    setCodeContent(initialCode);
    onCodeChange(initialCode);
    setMood('idle');
  };

  return (
    <div className="space-y-4">
      <PyBasicsCelebration trigger={celebration.n} stars={item.stars} firstTime={celebration.first} />
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Code editor — Run sits right here (and Ctrl+Enter runs it), so a
            pupil's eyes never have to leave their code to find the button. */}
        <div
          className={`rounded-2xl overflow-hidden border-2 ${themeMode === 'light' ? 'border-slate-300 bg-white' : 'border-slate-800 bg-[#0d1117]'}`}
          onKeyDownCapture={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault();
              e.stopPropagation();
              if (!isRunning) handleRunClick();
            }
          }}
        >
          <div className={`px-4 py-2 border-b flex items-center justify-between gap-2 ${themeMode === 'light' ? 'bg-slate-100 border-slate-300' : 'bg-slate-900 border-slate-800'}`}>
            <span className={`text-xs font-black uppercase tracking-wider ${themeMode === 'light' ? 'text-slate-600' : 'text-slate-300'}`}>Your Code</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                className={`flex items-center gap-1 text-[11px] font-bold hover:text-rose-500 dark:hover:text-rose-400 transition cursor-pointer ${themeMode === 'light' ? 'text-slate-500' : 'text-slate-400'}`}
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
              <button
                type="button"
                onClick={handleRunClick}
                title={isRunning ? 'Stop your program' : 'Run your code (Ctrl+Enter)'}
                className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-black uppercase tracking-wide shadow-lg transition cursor-pointer ${
                  isRunning ? 'bg-rose-600 hover:bg-rose-500 text-white' : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white'
                }`}
              >
                {isRunning ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isRunning ? 'Stop' : 'Run'}
              </button>
            </div>
          </div>
          <PythonCodeEditor
            value={codeContent}
            onChange={(v) => { setCodeContent(v); onCodeChange(v); }}
            errorLine={errorLine}
            theme={themeMode}
            // Larger than GCSE Python's own default (13px) — Year 8,
            // first time coding, same reasoning as the rest of this
            // widget's larger/simpler-than-GCSE-Python presentation.
            fontSize="16px"
            lineHeight="26px"
            gutterFontSize="13px"
          />
          <PyBasicsCopyCode code={codeContent} themeMode={themeMode} />
        </div>

        {/* Output */}
        <div className={`rounded-2xl overflow-hidden border-2 flex flex-col ${themeMode === 'light' ? 'border-slate-300 bg-white' : 'border-slate-800 bg-[#0d1117]'}`}>
          <div className={`px-4 py-2 border-b flex items-center justify-between ${themeMode === 'light' ? 'bg-slate-100 border-slate-300' : 'bg-slate-900 border-slate-800'}`}>
            <span className={`text-xs font-black uppercase tracking-wider ${themeMode === 'light' ? 'text-slate-600' : 'text-slate-300'}`}>Output</span>
            {alreadyPassed && (
              <span className="text-[10px] font-black text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full">✓ Completed</span>
            )}
          </div>
          <pre className={`flex-1 min-h-[160px] p-4 text-sm font-mono whitespace-pre-wrap overflow-y-auto ${themeMode === 'light' ? 'text-emerald-700' : 'text-emerald-300'}`}>
            {terminalOutput || 'Click Run (or press Ctrl+Enter) to see what your code does...'}
          </pre>
          {isWaitingForInput && (
            <div className={`p-3 border-t flex items-center gap-2 ${themeMode === 'light' ? 'bg-slate-100 border-slate-300' : 'bg-slate-900 border-slate-800'}`}>
              {/* Same reasoning as the code editor's synthetic caret
                  (PythonCodeEditor.tsx) — the native blinking caret proved
                  unreliable here too ("can see writing... but no cursor"),
                  even though this is a perfectly ordinary <input> with no
                  transparent-text trickery and a correctly-resolved
                  caret-color. Rather than keep chasing why the browser
                  isn't painting its own caret, draw one explicitly. Unlike
                  the monospace code editor, this is a proportional font,
                  so position is measured via a hidden same-font mirror
                  span rather than assumed from character count. */}
              <style>{`
                @keyframes gcsepy-stdin-caret-blink { 50% { opacity: 0; } }
                /* Transparent, not visible: the synthetic caret rendered
                   below is the ONLY caret for this box. The native one
                   turned out to render often enough (just unreliably) that
                   leaving it colour-visible produced two cursors once the
                   synthetic one was added alongside it. */
                .gcsepy-stdin-input { caret-color: transparent !important; }
              `}</style>
              <div className="relative flex-1">
                <input
                  ref={stdinInputRef}
                  autoFocus
                  value={currentTypedInput}
                  onChange={(e) => setCurrentTypedInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleInputSubmit(currentTypedInput); }}
                  onFocus={() => setStdinInputFocused(true)}
                  onBlur={() => setStdinInputFocused(false)}
                  placeholder="Type your answer and press Enter..."
                  className="gcsepy-stdin-input w-full px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                  style={{ caretColor: 'transparent' }}
                />
                {stdinInputFocused && (
                  <div
                    aria-hidden="true"
                    className={`absolute top-1/2 -translate-y-1/2 w-[2px] h-4 pointer-events-none ${themeMode === 'light' ? 'bg-indigo-700' : 'bg-sky-400'}`}
                    style={{ left: `calc(0.75rem + ${stdinCaretLeft}px)`, animation: 'gcsepy-stdin-caret-blink 1s steps(1) infinite' }}
                  />
                )}
                <span ref={stdinMirrorRef} aria-hidden="true" className="invisible absolute left-0 top-0 whitespace-pre text-sm px-0">{currentTypedInput}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Feedback and help together, straight under the code: the mascot's
          reaction to the last run, then hints and the AI helper. */}
      <MascotCharacter mood={mood} message={mascotMessage} />

      <div className="flex items-start flex-wrap gap-3">
        {item.hints.length > 0 && (
          <div className="flex items-center gap-2">
            {revealedHints < item.hints.length ? (
              <button
                type="button"
                onClick={() => setRevealedHints((n) => n + 1)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 hover:bg-amber-100 dark:hover:bg-amber-950/50 transition cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5" /> {revealedHints === 0 ? 'Need a hint?' : 'Another hint'}
              </button>
            ) : (
              <span className="text-sm text-slate-500 dark:text-slate-400">No more hints — you've got this!</span>
            )}
          </div>
        )}
      </div>

      {revealedHints > 0 && (
        <div className="space-y-1.5">
          {item.hints.slice(0, revealedHints).map((hint, i) => (
            <div key={i} className="flex items-start gap-2 text-sm text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 rounded-lg px-3 py-2 animate-fade-in">
              <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{hint}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

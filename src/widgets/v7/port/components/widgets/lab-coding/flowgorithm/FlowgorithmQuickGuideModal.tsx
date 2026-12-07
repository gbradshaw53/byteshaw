/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X, GraduationCap, ArrowLeft, ArrowRight, Plus, Play, ChevronRight,
  RotateCcw, Image, Download, Upload, Clipboard, Terminal,
} from 'lucide-react';

interface FlowgorithmQuickGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Exact shape classes copied from FlowchartTree.tsx so these mockups read
// as "the real widget", not a generic illustration.
const SHAPE = {
  startEnd: 'rounded-full bg-emerald-500 border-2 border-emerald-600 text-white font-black text-xs px-6 py-2 shadow-sm min-w-[80px] text-center',
  declare: 'rounded bg-purple-500 border-2 border-purple-600 text-white font-semibold text-xs px-5 py-3 shadow-sm text-center min-w-[150px]',
  assign: 'rounded bg-blue-500 border-2 border-blue-600 text-white font-semibold text-xs px-5 py-3 shadow-sm text-center min-w-[150px]',
  input: 'skew-x-[-15deg] bg-teal-500 border-2 border-teal-600 text-white font-semibold text-xs px-5 py-3 shadow-sm text-center min-w-[150px]',
  output: 'skew-x-[-15deg] bg-sky-500 border-2 border-sky-600 text-white font-semibold text-xs px-5 py-3 shadow-sm text-center min-w-[150px]',
};

const MiniLine: React.FC<{ highlight?: boolean }> = ({ highlight }) => (
  <div className={`w-0.5 h-5 ${highlight ? 'bg-emerald-400' : 'bg-slate-300 dark:bg-slate-700'}`} />
);

const MiniPlus: React.FC = () => (
  <div className="w-5 h-5 my-0.5 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-md">
    <Plus className="w-3 h-3" />
  </div>
);

const Block: React.FC<{ shape: string; children: React.ReactNode; skew?: boolean; isNew?: boolean }> = ({ shape, children, skew, isNew }) => (
  <div className={`${shape} ${isNew ? 'ring-4 ring-indigo-400 dark:ring-indigo-500 scale-105' : ''} transition-all`}>
    <span className={skew ? 'inline-block skew-x-[15deg]' : ''}>{children}</span>
  </div>
);

interface Step {
  title: string;
  body: React.ReactNode;
  mock: React.ReactNode;
}

// The same average-of-two-numbers example the step-by-step STEPS below
// build up manually, one field earlier — this animated version plays the
// whole build on a loop so a teacher gets the "shape" of the process at a
// glance before working through it slowly. A single tick counter (rather
// than nested setTimeouts) drives every phase, which keeps cleanup to one
// clearInterval no matter how far through the loop it currently is.
const ANIMATED_BUILD_BLOCKS: { shape: string; skew?: boolean; label: string }[] = [
  { shape: SHAPE.declare, label: 'Declare Real a, b, average' },
  { shape: SHAPE.input, skew: true, label: 'Input a' },
  { shape: SHAPE.input, skew: true, label: 'Input b' },
  { shape: SHAPE.assign, label: 'average = (a + b) / 2' },
  { shape: SHAPE.output, skew: true, label: 'Output average' },
];
const TICK_MS = 600;
const HOLD_TICKS = 3; // pause fully-built before looping back to empty
const RESET_TICKS = 1;
const TICKS_PER_BLOCK = 2; // one tick pulsing the "+", one tick revealing the shape
const CYCLE_LENGTH = ANIMATED_BUILD_BLOCKS.length * TICKS_PER_BLOCK + HOLD_TICKS + RESET_TICKS;

const AnimatedBuildDemo: React.FC = () => {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setTick((t) => (t + 1) % CYCLE_LENGTH), TICK_MS);
    return () => clearInterval(interval);
  }, []);

  const buildTicks = ANIMATED_BUILD_BLOCKS.length * TICKS_PER_BLOCK;
  const isBuilding = tick < buildTicks;
  const currentBlockIndex = Math.floor(tick / TICKS_PER_BLOCK);
  const isPulseTick = isBuilding && tick % TICKS_PER_BLOCK === 0;
  const revealed = !isBuilding ? ANIMATED_BUILD_BLOCKS.length : isPulseTick ? currentBlockIndex : currentBlockIndex + 1;
  const insertionVisible = isBuilding && revealed < ANIMATED_BUILD_BLOCKS.length;

  return (
    <div className="flex flex-col items-center">
      <div className={SHAPE.startEnd}>START</div>
      {ANIMATED_BUILD_BLOCKS.map((b, i) => {
        if (i >= revealed) return null;
        return (
          <React.Fragment key={i}>
            <MiniLine />
            <Block shape={b.shape} skew={b.skew} isNew={i === revealed - 1 && isBuilding}>{b.label}</Block>
          </React.Fragment>
        );
      })}
      {insertionVisible && (
        <>
          <MiniLine highlight={isPulseTick} />
          <div className={`w-5 h-5 my-0.5 rounded-full flex items-center justify-center text-white shadow-md transition-all duration-200 ${isPulseTick ? 'bg-indigo-600 scale-125 ring-4 ring-indigo-300' : 'bg-emerald-500'}`}>
            <Plus className={`w-3 h-3 transition-transform duration-200 ${isPulseTick ? 'rotate-45' : ''}`} />
          </div>
        </>
      )}
      <MiniLine />
      <div className={SHAPE.startEnd}>END</div>
    </div>
  );
};

const STEPS: Step[] = [
  {
    title: 'Welcome to Flowgorithm',
    body: (
      <>
        <p>Flowgorithm lets you build a program as a flowchart, then run it step-by-step to see exactly what each symbol does.</p>
        <p>This quick guide builds one small example together — a program that asks for two numbers and works out their average — using the same panels you&rsquo;ll see in the real widget.</p>
      </>
    ),
    mock: (
      <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
        <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-3">
          <div className="text-slate-400 uppercase tracking-wider text-[9px] mb-1">Left panel</div>
          <div className="text-slate-600 dark:text-slate-300">Run Controls &amp; Teaching Presets</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-3 ring-2 ring-indigo-300">
          <div className="text-slate-400 uppercase tracking-wider text-[9px] mb-1">Centre</div>
          <div className="text-slate-600 dark:text-slate-300">Your Flowchart Canvas</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-3">
          <div className="text-slate-400 uppercase tracking-wider text-[9px] mb-1">Below canvas</div>
          <div className="text-slate-600 dark:text-slate-300">Console / Terminal</div>
        </div>
      </div>
    ),
  },
  {
    title: 'Watch it built, start to finish',
    body: (
      <>
        <p>Here&rsquo;s the whole thing on a loop — the same average-of-two-numbers program the rest of this guide builds up slowly, one symbol at a time.</p>
        <p>Every symbol appears the same way: click the pulsing <span className="inline-flex items-center justify-center w-4 h-4 bg-indigo-600 rounded-full text-white align-middle mx-0.5"><Plus className="w-2.5 h-2.5 rotate-45" /></span> on the line, then pick the shape.</p>
      </>
    ),
    mock: <AnimatedBuildDemo />,
  },
  {
    title: 'Every chart starts the same way',
    body: (
      <>
        <p>A new flowchart always begins with a green <strong>START</strong> block and ends with a green <strong>END</strong> block — you can&rsquo;t delete either one.</p>
        <p>Everything your program does gets inserted onto the grey line running between them.</p>
      </>
    ),
    mock: (
      <div className="flex flex-col items-center">
        <div className={SHAPE.startEnd}>START</div>
        <MiniLine />
        <MiniPlus />
        <MiniLine />
        <div className={SHAPE.startEnd}>END</div>
      </div>
    ),
  },
  {
    title: 'Step 1 — Declare your variables',
    body: (
      <>
        <p>Click the green <span className="inline-flex items-center justify-center w-4 h-4 bg-emerald-500 rounded-full text-white align-middle mx-0.5"><Plus className="w-2.5 h-2.5" /></span> on any line to pick a symbol to insert there — start with <strong>Declare</strong>.</p>
        <p>Every variable needs declaring — with a type — before it&rsquo;s used, so start by declaring <code className="px-1 bg-slate-100 dark:bg-slate-800 rounded">Real a, b, average</code>.</p>
      </>
    ),
    mock: (
      <div className="flex flex-col items-center">
        <div className={SHAPE.startEnd}>START</div>
        <MiniLine highlight />
        <Block shape={SHAPE.declare} isNew>Declare Real a, b, average</Block>
        <MiniLine />
        <MiniPlus />
        <MiniLine />
        <div className={SHAPE.startEnd}>END</div>
      </div>
    ),
  },
  {
    title: 'Step 2 — Ask for the two numbers',
    body: (
      <>
        <p>Insert two <strong>Input</strong> symbols (the slanted teal ones) to pause the program and read a value the student types in.</p>
        <p>One asks for <code className="px-1 bg-slate-100 dark:bg-slate-800 rounded">a</code>, the next for <code className="px-1 bg-slate-100 dark:bg-slate-800 rounded">b</code>.</p>
      </>
    ),
    mock: (
      <div className="flex flex-col items-center">
        <div className={SHAPE.startEnd}>START</div>
        <MiniLine />
        <Block shape={SHAPE.declare}>Declare Real a, b, average</Block>
        <MiniLine highlight />
        <Block shape={SHAPE.input} skew isNew>Input a</Block>
        <MiniLine highlight />
        <Block shape={SHAPE.input} skew isNew>Input b</Block>
        <MiniLine />
        <MiniPlus />
        <MiniLine />
        <div className={SHAPE.startEnd}>END</div>
      </div>
    ),
  },
  {
    title: 'Step 3 — Work out the average',
    body: (
      <>
        <p>An <strong>Assign</strong> symbol (blue) stores the result of a calculation into a variable.</p>
        <p>Set <code className="px-1 bg-slate-100 dark:bg-slate-800 rounded">average = (a + b) / 2</code>.</p>
      </>
    ),
    mock: (
      <div className="flex flex-col items-center">
        <div className={SHAPE.startEnd}>START</div>
        <MiniLine />
        <Block shape={SHAPE.declare}>Declare Real a, b, average</Block>
        <MiniLine />
        <Block shape={SHAPE.input} skew>Input a</Block>
        <MiniLine />
        <Block shape={SHAPE.input} skew>Input b</Block>
        <MiniLine highlight />
        <Block shape={SHAPE.assign} isNew>average = (a + b) / 2</Block>
        <MiniLine />
        <MiniPlus />
        <MiniLine />
        <div className={SHAPE.startEnd}>END</div>
      </div>
    ),
  },
  {
    title: 'Step 4 — Show the result',
    body: (
      <>
        <p>Finally, an <strong>Output</strong> symbol (sky blue) prints something to the console — add one that outputs <code className="px-1 bg-slate-100 dark:bg-slate-800 rounded">average</code>.</p>
        <p>That&rsquo;s a complete program — six symbols between START and END.</p>
      </>
    ),
    mock: (
      <div className="flex flex-col items-center">
        <div className={SHAPE.startEnd}>START</div>
        <MiniLine />
        <Block shape={SHAPE.declare}>Declare Real a, b, average</Block>
        <MiniLine />
        <Block shape={SHAPE.input} skew>Input a</Block>
        <MiniLine />
        <Block shape={SHAPE.input} skew>Input b</Block>
        <MiniLine />
        <Block shape={SHAPE.assign}>average = (a + b) / 2</Block>
        <MiniLine highlight />
        <Block shape={SHAPE.output} skew isNew>Output average</Block>
        <MiniLine />
        <div className={SHAPE.startEnd}>END</div>
      </div>
    ),
  },
  {
    title: 'Run it and watch the console',
    body: (
      <>
        <p>Hit <strong>Run</strong> to play the whole thing automatically, or <strong>Step</strong> to go one symbol at a time and watch the active block glow — great for explaining what&rsquo;s happening to a class.</p>
        <p>The <strong>Console / Terminal</strong> panel below the canvas is where Input prompts and Output text actually appear — that&rsquo;s where your students will type their answers.</p>
      </>
    ),
    mock: (
      <div className="space-y-3">
        <div className="flex items-center justify-center gap-2">
          <div className="flex flex-col items-center justify-center w-16 h-14 rounded-xl bg-emerald-500 text-white font-bold text-[10px] ring-4 ring-emerald-300 animate-pulse">
            <Play className="w-4 h-4 mb-0.5" /> Run
          </div>
          <div className="flex flex-col items-center justify-center w-16 h-14 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 font-bold text-[10px]">
            <ChevronRight className="w-4 h-4 mb-0.5" /> Step
          </div>
          <div className="flex flex-col items-center justify-center w-16 h-14 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 font-bold text-[10px]">
            <RotateCcw className="w-4 h-4 mb-0.5" /> Reset
          </div>
        </div>
        <div className="bg-slate-950 text-emerald-400 font-mono text-[11px] rounded-xl p-3 shadow-inner space-y-0.5">
          <div className="flex items-center gap-1.5 text-slate-500 mb-1"><Terminal className="w-3 h-3" /> Console</div>
          <div>Enter a: <span className="text-white">4</span></div>
          <div>Enter b: <span className="text-white">6</span></div>
          <div>average = 5</div>
        </div>
      </div>
    ),
  },
  {
    title: 'Save, export and share',
    body: (
      <>
        <p>Use <strong>Download Flowchart</strong> to save a project file a student can reopen later, or <strong>Copy Flowchart (for OneNote)</strong> to paste the diagram straight into a document.</p>
        <p>When you&rsquo;re ready to set a task for the whole class, open <strong>Reference Guide &amp; Classroom Tasks</strong> for a random task at a chosen difficulty, or <strong>Export to OneNote</strong> for a ready-made worksheet.</p>
      </>
    ),
    mock: (
      <div className="grid grid-cols-2 gap-2">
        <div className="flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-200 rounded-xl text-[11px] font-bold">
          <Download className="w-3.5 h-3.5" /> Download
        </div>
        <div className="flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-200 rounded-xl text-[11px] font-bold">
          <Upload className="w-3.5 h-3.5" /> Upload
        </div>
        <div className="flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-200 rounded-xl text-[11px] font-bold">
          <Image className="w-3.5 h-3.5" /> Export PNG
        </div>
        <div className="flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-200 rounded-xl text-[11px] font-bold">
          <Clipboard className="w-3.5 h-3.5" /> Copy (OneNote)
        </div>
      </div>
    ),
  },
];

export const FlowgorithmQuickGuideModal: React.FC<FlowgorithmQuickGuideModalProps> = ({ isOpen, onClose }) => {
  const [stepIndex, setStepIndex] = useState(0);

  if (!isOpen) return null;

  const step = STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEPS.length - 1;

  const handleClose = () => {
    onClose();
    setStepIndex(0);
  };

  return createPortal(
    <div className="fixed inset-0 z-[100010] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-xl max-h-[85vh] shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4 shrink-0">
          <h3 className="text-base font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-indigo-500" /> Quick Guide
          </h3>
          <button onClick={handleClose} className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 space-y-4 flex-1">
          <h4 className="text-sm font-black text-indigo-600 dark:text-indigo-400">{step.title}</h4>
          <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-2">{step.body}</div>
          <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 rounded-2xl p-5">
            {step.mock}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 px-6 py-4 shrink-0">
          <button
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            disabled={isFirst}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>

          <div className="flex items-center gap-1.5">
            {STEPS.map((s, i) => (
              <button
                key={s.title}
                onClick={() => setStepIndex(i)}
                aria-label={`Go to step ${i + 1}`}
                className={`w-1.5 h-1.5 rounded-full transition-all cursor-pointer ${i === stepIndex ? 'bg-indigo-600 w-4' : 'bg-slate-300 dark:bg-slate-700'}`}
              />
            ))}
          </div>

          {isLast ? (
            <button
              onClick={handleClose}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
            >
              Got it — let&rsquo;s build!
            </button>
          ) : (
            <button
              onClick={() => setStepIndex((i) => Math.min(STEPS.length - 1, i + 1))}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
            >
              Next <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

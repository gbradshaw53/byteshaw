import React from 'react';
import {
  Play, Pause, ChevronRight, RotateCcw, Download,
  Upload, Image, Sparkles, NotebookPen, ClipboardCopy, Check
} from 'lucide-react';
import { InterpreterState, Subroutine } from './evaluator';
import { FLOW_EXAMPLES } from './examples';
import { FlowgorithmOneNoteExportModal } from './FlowgorithmOneNoteExportModal';
import { FlowgorithmTerminal } from './FlowgorithmTerminal';
import { ActiveTabType } from './types';

interface FlowgorithmHeaderProps {
  interpreter: InterpreterState;
  runSpeed: number;
  setRunSpeed: (speed: number) => void;
  handleToggleRun: () => void;
  handleStepOnce: () => void;
  resetExecution: () => void;
  handleExportPNG: () => void;
  handleCopyFlowchartToClipboard: () => Promise<boolean>;
  handleLoadPreset: (index: number) => void;
  handleDownloadFile: () => void;
  handleUploadFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleResetCanvas: () => void;
  activeTab: ActiveTabType;
  setActiveTab: (tab: ActiveTabType) => void;
  pseudocodeLines: string[];
  consoleHistory: Array<{ type: 'output' | 'input-prompt' | 'error' | 'info'; text: string }>;
  clearConsole: () => void;
  inputVal: string;
  setInputVal: (val: string) => void;
  handleInputSubmit: (e: React.FormEvent) => void;
  isPoppedOut: boolean;
  onBringBack: () => void;
}

export const FlowgorithmHeader: React.FC<FlowgorithmHeaderProps> = ({
  interpreter,
  runSpeed,
  setRunSpeed,
  handleToggleRun,
  handleStepOnce,
  resetExecution,
  handleExportPNG,
  handleCopyFlowchartToClipboard,
  handleLoadPreset,
  handleDownloadFile,
  handleUploadFile,
  handleResetCanvas,
  activeTab,
  setActiveTab,
  pseudocodeLines,
  consoleHistory,
  clearConsole,
  inputVal,
  setInputVal,
  handleInputSubmit,
  isPoppedOut,
  onBringBack,
}) => {
  const [showOneNoteExport, setShowOneNoteExport] = React.useState(false);
  const [justCopiedImage, setJustCopiedImage] = React.useState(false);

  const handleCopyClick = async () => {
    const ok = await handleCopyFlowchartToClipboard();
    if (ok) {
      setJustCopiedImage(true);
      setTimeout(() => setJustCopiedImage(false), 2000);
    }
  };

  return (
    <div className="flex flex-col gap-6 @5xl:w-80 shrink-0">

      {/* TOP ICON TOOLBAR — OneNote export, download and upload used to each
          be their own full-width button (plus a second, overlapping
          "Copy Flowchart (for OneNote)" button further down) — collapsed
          to one icon per action, right at the top, so there's exactly one
          obvious way to get a task set into OneNote and one way to
          save/load a project file. */}
      <div className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-2xl p-1.5 flex items-center gap-1 shadow-sm">
        <button
          onClick={() => setShowOneNoteExport(true)}
          title="Export to OneNote — a ready-made task set for the class"
          className="flex-1 flex items-center justify-center p-2.5 rounded-xl text-violet-600 hover:bg-violet-50 dark:text-violet-400 dark:hover:bg-violet-950/40 cursor-pointer transition-colors"
        >
          <NotebookPen className="w-4 h-4" />
        </button>
        <div className="h-5 w-[1px] bg-slate-200 dark:bg-slate-700" />
        <button
          onClick={handleDownloadFile}
          title="Download flowchart project file"
          className="flex-1 flex items-center justify-center p-2.5 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer transition-colors"
        >
          <Download className="w-4 h-4" />
        </button>
        <label
          title="Upload flowchart project file (.json)"
          className="flex-1 flex items-center justify-center p-2.5 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer transition-colors"
        >
          <Upload className="w-4 h-4" />
          <input type="file" accept=".json" onChange={handleUploadFile} className="hidden" />
        </label>
      </div>
      <FlowgorithmOneNoteExportModal isOpen={showOneNoteExport} onClose={() => setShowOneNoteExport(false)} />

      {/* RUN CONTROLS CARD */}
      <div className="bg-white border border-slate-300 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Classroom Player</h3>
          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
            interpreter.status === 'running' 
              ? 'bg-emerald-100 text-emerald-700 animate-pulse dark:bg-emerald-950/45 dark:text-emerald-400' 
              : interpreter.status === 'paused' 
              ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/45 dark:text-amber-400' 
              : interpreter.status === 'waiting_input' 
              ? 'bg-teal-100 text-teal-700 dark:bg-teal-950/45 dark:text-teal-400' 
              : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
          }`}>
            {interpreter.status}
          </span>
        </div>

        {/* Action Button Row */}
        <div className="grid grid-cols-4 gap-2">
          <button
            onClick={handleToggleRun}
            className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all border font-bold cursor-pointer text-[10px] ${
              interpreter.status === 'running'
                ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-600'
                : 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-600'
            }`}
            title={interpreter.status === 'running' ? 'Pause simulation' : 'Run simulation'}
          >
            {interpreter.status === 'running' ? (
              <>
                <Pause className="w-4 h-4 mb-1" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mb-1" />
                <span>Run</span>
              </>
            )}
          </button>

          <button
            onClick={handleStepOnce}
            disabled={interpreter.status === 'running'}
            className="flex flex-col items-center justify-center p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 disabled:opacity-30 border border-slate-200 dark:border-slate-700 rounded-xl font-bold cursor-pointer text-[10px]"
            title="Step one block at a time"
          >
            <ChevronRight className="w-4 h-4 mb-1 text-slate-600 dark:text-slate-300" />
            <span>Step</span>
          </button>

          <button
            onClick={resetExecution}
            className="flex flex-col items-center justify-center p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl font-bold cursor-pointer text-[10px]"
            title="Reset execution"
          >
            <RotateCcw className="w-4 h-4 mb-1 text-slate-600 dark:text-slate-300" />
            <span>Reset</span>
          </button>

          <button
            onClick={handleExportPNG}
            className="flex flex-col items-center justify-center p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl font-bold cursor-pointer text-[10px]"
            title="Export diagram as image file"
          >
            <Image className="w-4 h-4 mb-1 text-slate-600 dark:text-slate-300" />
            <span>Export</span>
          </button>

          <button
            onClick={handleCopyClick}
            className="flex flex-col items-center justify-center p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl font-bold cursor-pointer text-[10px]"
            title="Copy diagram to clipboard — paste it straight into OneNote or any document"
          >
            {justCopiedImage ? (
              <Check className="w-4 h-4 mb-1 text-emerald-600" />
            ) : (
              <ClipboardCopy className="w-4 h-4 mb-1 text-slate-600 dark:text-slate-300" />
            )}
            <span>{justCopiedImage ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>

        {/* Speed slider */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold">
            <span>Step Delay</span>
            <span className="text-indigo-600">{runSpeed} ms</span>
          </div>
          <input
            type="range"
            min={100}
            max={1500}
            step={100}
            value={runSpeed}
            onChange={(e) => setRunSpeed(Number(e.target.value))}
            className="w-full accent-indigo-600 cursor-pointer h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg"
          />
        </div>
      </div>

      {/* CONSOLE — after the run controls, not in a full-width row below the
          canvas, so watching output while running doesn't need scrolling
          past the whole canvas first. */}
      <FlowgorithmTerminal
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        interpreter={interpreter}
        pseudocodeLines={pseudocodeLines}
        consoleHistory={consoleHistory}
        clearConsole={clearConsole}
        inputVal={inputVal}
        setInputVal={setInputVal}
        handleInputSubmit={handleInputSubmit}
        isPoppedOut={isPoppedOut}
        onBringBack={onBringBack}
      />

      {/* DEMO LESSON SELECTOR */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3 text-white">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-300">Teaching Presets</h3>
        </div>
        <p className="text-[10px] text-slate-400 leading-relaxed">
          Load an pre-configured classroom flowchart to demonstrate key GCSE / A-Level curriculum algorithms.
        </p>
        <div className="space-y-1.5">
          {FLOW_EXAMPLES.map((ex, i) => (
            <button
              key={ex.title}
              onClick={() => handleLoadPreset(i)}
              className="w-full text-left text-[11px] font-bold px-3 py-2 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-xl transition-colors text-slate-200 hover:text-white cursor-pointer"
            >
              {ex.title}
            </button>
          ))}
        </div>
      </div>

      {/* DANGER ZONE — Download/Upload moved to the top icon toolbar; this
          card is now just the one destructive, deliberately-not-an-icon
          action left. */}
      <div className="bg-white border border-slate-300 rounded-3xl p-5 shadow-sm space-y-3">
        <div className="border-b border-slate-100 pb-2">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Danger Zone</h3>
        </div>
        <button
          onClick={handleResetCanvas}
          className="w-full text-red-600 hover:text-white hover:bg-red-600 border border-red-200 py-2 px-3 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer dark:bg-red-950/20 dark:hover:bg-red-900/40 dark:text-red-400 dark:border-red-900/50"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Flowchart</span>
        </button>
      </div>

    </div>
  );
};

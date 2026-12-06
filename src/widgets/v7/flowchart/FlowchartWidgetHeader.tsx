import React from 'react';
import {
  Download,
  Undo2,
  Redo2,
  RefreshCw,
  Save,
  Copy,
  CopyCheck,
  Check,
  FolderOpen,
  FileJson,
  Maximize2,
  Minimize2,
} from 'lucide-react';

interface FlowchartWidgetHeaderProps {
  title?: string;
  /** Drives both the live editing canvas and every export/copy action
   * below (PNG/JPG/SVG/Copy Image) — a dark canvas with colour-coded
   * shapes is fine for a quick in-app look, but pasted into an A-level
   * report or printed, it wastes ink and looks like a mistake. */
  exportBackground: 'dark' | 'light';
  onSetExportBackground: (bg: 'dark' | 'light') => void;
  exportMonochrome: boolean;
  onSetExportMonochrome: (mono: boolean) => void;
  isConnecting: boolean;
  historyLength: number;
  redoStackLength: number;
  saveStatus: string | null;
  copyStatus: string | null;
  showClearConfirm: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  handleUndo: () => void;
  handleRedo: () => void;
  handleExplicitSave: () => void;
  handleCopyImage: () => void;
  handleClearAll: () => void;
  handleSaveJsonFile: () => void;
  handleExport: (format: 'png' | 'jpg') => void;
  handleExportSvg: () => void;
  onOpenJsonClick: () => void;
}

export const FlowchartWidgetHeader: React.FC<FlowchartWidgetHeaderProps> = ({
  title = 'Flowchart Designer',
  exportBackground,
  onSetExportBackground,
  exportMonochrome,
  onSetExportMonochrome,
  isConnecting,
  historyLength,
  redoStackLength,
  saveStatus,
  copyStatus,
  showClearConfirm,
  fileInputRef,
  isFullscreen,
  onToggleFullscreen,
  handleUndo,
  handleRedo,
  handleExplicitSave,
  handleCopyImage,
  handleClearAll,
  handleSaveJsonFile,
  handleExport,
  handleExportSvg,
  onOpenJsonClick,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-800 bg-slate-950/70 shrink-0">
      <div className="flex items-center gap-3">
        <h2 className="text-sm font-bold text-slate-200 tracking-tight flex items-center gap-2">
          {title}
          {isConnecting && (
            <span className="bg-emerald-950/80 text-emerald-400 border border-emerald-800 text-[10px] px-2.5 py-0.5 rounded-full animate-pulse font-bold">
              Connect Mode Active
            </span>
          )}
        </h2>
        <div className="h-4 w-[1px] bg-slate-800 hidden sm:block" />
        <div className="flex gap-1">
          <button
            onClick={handleUndo}
            disabled={historyLength === 0}
            title="Undo Action (Ctrl+Z)"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer"
          >
            <Undo2 size={15} />
          </button>
          <button
            onClick={handleRedo}
            disabled={redoStackLength === 0}
            title="Redo Action (Ctrl+Y)"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer"
          >
            <Redo2 size={15} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={handleExplicitSave}
          title="Save flowchart progress (Ctrl+S)"
          className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer border ${
            saveStatus
              ? 'bg-emerald-600 border-emerald-400 text-white shadow-[0_0_10px_rgba(16,185,129,0.5)]'
              : 'bg-emerald-950/60 hover:bg-emerald-900/80 border-emerald-800/80 text-emerald-300'
          }`}
        >
          {saveStatus ? <Check size={13} /> : <Save size={13} />}
          {saveStatus || 'Save'}
        </button>

        <button
          onClick={handleCopyImage}
          title="Copy flowchart image to clipboard"
          className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer border ${
            copyStatus
              ? 'bg-indigo-600 border-indigo-400 text-white shadow-[0_0_10px_rgba(99,102,241,0.5)]'
              : 'bg-indigo-950/60 hover:bg-indigo-900/80 border-indigo-800/80 text-indigo-300'
          }`}
        >
          {copyStatus ? <CopyCheck size={13} /> : <Copy size={13} />}
          {copyStatus || 'Copy Image'}
        </button>

        <div className="h-4 w-[1px] bg-slate-800 hidden sm:block" />

        <button
          onClick={handleClearAll}
          title={showClearConfirm ? 'Click again to confirm starting a new flowchart' : 'Start new flowchart'}
          className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer border ${
            showClearConfirm
              ? 'bg-rose-600 hover:bg-rose-500 border-rose-400 text-white animate-pulse shadow-[0_0_10px_rgba(225,29,72,0.5)]'
              : 'bg-rose-950/50 hover:bg-rose-900 border-rose-800/80 text-rose-300'
          }`}
        >
          <RefreshCw size={12} className={showClearConfirm ? 'animate-spin' : ''} />
          {showClearConfirm ? 'Confirm New?' : 'New Canvas'}
        </button>

        <div className="h-4 w-[1px] bg-slate-800 hidden sm:block" />

        <button
          onClick={onOpenJsonClick}
          title="Open flowchart project (.json)"
          className="text-[11px] font-bold bg-slate-900 hover:bg-slate-900 border border-slate-800 text-slate-300 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <FolderOpen size={13} /> Open JSON
        </button>
        <button
          onClick={handleSaveJsonFile}
          title="Save flowchart project as JSON file"
          className="text-[11px] font-bold bg-slate-900 hover:bg-slate-900 border border-slate-800 text-slate-300 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <FileJson size={13} /> Save JSON
        </button>

        <div className="h-4 w-[1px] bg-slate-800 hidden sm:block" />

        {/* Report-friendly export style — only changes what PNG/JPG/SVG/Copy
            Image actually produce, never the live dark editing canvas. */}
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-900 border border-slate-800" title="Canvas background — also applies to PNG/JPG/SVG/Copy Image">
          <button
            onClick={() => onSetExportBackground('dark')}
            className={`text-[10px] font-bold px-2 py-1 rounded-md transition-all cursor-pointer ${exportBackground === 'dark' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Dark
          </button>
          <button
            onClick={() => onSetExportBackground('light')}
            className={`text-[10px] font-bold px-2 py-1 rounded-md transition-all cursor-pointer ${exportBackground === 'light' ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Light
          </button>
        </div>
        <button
          onClick={() => onSetExportMonochrome(!exportMonochrome)}
          title="Black & white only, no colour-coded shapes — closer to a mark scheme's own diagrams. Applies to this canvas and to exports."
          className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer border ${
            exportMonochrome
              ? 'bg-slate-200 border-slate-400 text-slate-900'
              : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300'
          }`}
        >
          No Colour
        </button>

        <div className="h-4 w-[1px] bg-slate-800 hidden sm:block" />

        <button
          onClick={() => handleExport('png')}
          className="text-[11px] font-bold bg-slate-900 hover:bg-slate-900 border border-slate-800 text-slate-300 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <Download size={13} /> PNG
        </button>
        <button
          onClick={() => handleExport('jpg')}
          className="text-[11px] font-bold bg-slate-900 hover:bg-slate-900 border border-slate-800 text-slate-300 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <Download size={13} /> JPG
        </button>
        <button
          onClick={handleExportSvg}
          className="text-[11px] font-bold bg-cyan-950 hover:bg-cyan-900 border border-cyan-800/80 text-cyan-400 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <Download size={13} /> SVG
        </button>

        <div className="h-4 w-[1px] bg-slate-800 hidden sm:block" />

        <button
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Enter fullscreen'}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
        >
          {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>
      </div>
    </div>
  );
};

import React from 'react';
import { Pen, Highlighter, Eraser, Trash2, Smartphone, RotateCcw, RotateCw } from 'lucide-react';
import { WhiteboardBackground } from '../../../types';
import { MARKER_COLORS, HIGHLIGHTER_COLORS, TIP_SIZES } from './whiteboardConstants';

interface BackgroundOption {
  id: WhiteboardBackground;
  label: string;
  icon: React.ComponentType<any>;
}

interface WhiteboardMarkerTrayProps {
  activeTool: 'pen' | 'highlighter' | 'eraser';
  setActiveTool: (tool: 'pen' | 'highlighter' | 'eraser') => void;
  onWipeClean: () => void;
  selectedColor: string;
  setSelectedColor: (color: string) => void;
  background: WhiteboardBackground;
  selectedSize: number;
  setSelectedSize: (size: number) => void;
  penOnlyMode: boolean;
  onTogglePenOnlyMode: () => void;
  backgroundOptions: BackgroundOption[];
  onSetBackground: (id: WhiteboardBackground) => void;
  undoStackLength: number;
  redoStackLength: number;
  onUndo: () => void;
  onRedo: () => void;
}

/** Bottom marker tray for the whiteboard: tool/colour/size pickers, palm rejection toggle, background templates, and undo/redo. */
export function WhiteboardMarkerTray({
  activeTool,
  setActiveTool,
  onWipeClean,
  selectedColor,
  setSelectedColor,
  background,
  selectedSize,
  setSelectedSize,
  penOnlyMode,
  onTogglePenOnlyMode,
  backgroundOptions,
  onSetBackground,
  undoStackLength,
  redoStackLength,
  onUndo,
  onRedo,
}: WhiteboardMarkerTrayProps) {
  return (
    <div className="bg-slate-900/95 border-t border-slate-800 p-2 px-4 flex items-center justify-between gap-3 flex-wrap text-white z-30 backdrop-blur-md">
      {/* Left: Tools & Markers */}
      <div className="flex items-center gap-2">
        {/* Pen / Marker Mode */}
        <button
          type="button"
          onClick={() => setActiveTool('pen')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTool === 'pen'
              ? 'bg-blue-600 text-white shadow-md scale-105'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
          title="Dry-Wipe Marker Pen"
        >
          <Pen className="w-3.5 h-3.5" />
          <span>Marker</span>
        </button>

        {/* Highlighter Mode */}
        <button
          type="button"
          onClick={() => setActiveTool('highlighter')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTool === 'highlighter'
              ? 'bg-amber-500 text-slate-950 font-black shadow-md scale-105'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
          title="Neon Highlighter"
        >
          <Highlighter className="w-3.5 h-3.5" />
          <span>Highlight</span>
        </button>

        {/* Eraser */}
        <button
          type="button"
          onClick={() => setActiveTool('eraser')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTool === 'eraser'
              ? 'bg-rose-600 text-white shadow-md scale-105'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
          title="Felt Eraser"
        >
          <Eraser className="w-3.5 h-3.5" />
          <span>Eraser</span>
        </button>

        {/* Wipe Clean */}
        <button
          type="button"
          onClick={onWipeClean}
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-rose-950/80 text-rose-400 hover:text-rose-300 rounded-xl text-xs font-bold border border-slate-700 cursor-pointer transition-colors"
          title="Wipe Clean Whiteboard"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Wipe Clean</span>
        </button>
      </div>

      {/* Middle: Color Swatches & Tip Sizes */}
      <div className="flex items-center gap-3">
        {/* Marker Colors */}
        <div className="flex items-center gap-1.5 bg-slate-950/60 p-1 rounded-xl border border-slate-800">
          {activeTool === 'highlighter'
            ? HIGHLIGHTER_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedColor(c.color)}
                  style={{ backgroundColor: c.color }}
                  className={`w-6 h-6 rounded-full border border-white/30 transition-transform ${
                    selectedColor === c.color ? 'scale-125 ring-2 ring-white' : 'hover:scale-110'
                  }`}
                  title={c.label}
                />
              ))
            : MARKER_COLORS.map((c) => {
                const displayColor =
                  background === 'blackboard' ? c.chalkColor : c.color;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedColor(c.color)}
                    style={{ backgroundColor: displayColor }}
                    className={`w-6 h-6 rounded-full border border-white/20 transition-transform ${
                      selectedColor === c.color
                        ? 'scale-125 ring-2 ring-white ring-offset-2 ring-offset-slate-900'
                        : 'hover:scale-110'
                    }`}
                    title={c.label}
                  />
                );
              })}
        </div>

        {/* Tip Sizes */}
        <div className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800">
          {TIP_SIZES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedSize(t.size)}
              className={`w-7 h-6 rounded-lg text-xs font-bold flex items-center justify-center transition-colors ${
                selectedSize === t.size
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title={t.label}
            >
              <span>{t.icon}</span>
            </button>
          ))}
        </div>

        {/* Palm Rejection / Surface Pro Pen-Only Mode */}
        <button
          type="button"
          onClick={onTogglePenOnlyMode}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
            penOnlyMode
              ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500/50'
              : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
          }`}
          title="Palm Rejection: Ignore touch drawing and only accept Surface Pro Pen"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>{penOnlyMode ? 'Pen Only (Palm Rejection ON)' : 'Touch + Pen'}</span>
        </button>
      </div>

      {/* Right: Background Templates & Undo/Redo */}
      <div className="flex items-center gap-2">
        {/* Background Grid selector */}
        <div className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800">
          {backgroundOptions.map((bg) => {
            const Icon = bg.icon;
            return (
              <button
                key={bg.id}
                type="button"
                onClick={() => onSetBackground(bg.id)}
                className={`p-1.5 rounded-lg text-xs transition-colors ${
                  background === bg.id
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
                title={bg.label}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>

        {/* Undo & Redo */}
        <div className="flex items-center gap-0.5 bg-slate-800 border border-slate-700 rounded-xl p-0.5">
          <button
            type="button"
            disabled={undoStackLength === 0}
            onClick={onUndo}
            className="p-1 text-slate-400 hover:text-white disabled:opacity-30 rounded-lg"
            title="Undo (Ctrl+Z)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={redoStackLength === 0}
            onClick={onRedo}
            className="p-1 text-slate-400 hover:text-white disabled:opacity-30 rounded-lg"
            title="Redo (Ctrl+Y)"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

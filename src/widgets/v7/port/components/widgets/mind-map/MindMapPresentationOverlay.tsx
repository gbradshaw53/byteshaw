/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X, Play, Pause, RotateCcw, Pen, Highlighter, MousePointer, Sun, Sparkles } from 'lucide-react';
import { MindMapNodeItem } from '../../../types';

interface MindMapPresentationOverlayProps {
  nodes: MindMapNodeItem[];
  currentIndex: number;
  onNavigate: (index: number) => void;
  onExit: () => void;
  isSpotlight: boolean;
  onToggleSpotlight: () => void;
  isDrawingMode: boolean;
  activeTool: 'pen' | 'highlighter' | 'marker' | 'eraser' | 'laser';
  onSelectTool: (tool: 'pen' | 'highlighter' | 'marker' | 'eraser' | 'laser') => void;
  onToggleDrawingMode: () => void;
}

export function MindMapPresentationOverlay({
  nodes,
  currentIndex,
  onNavigate,
  onExit,
  isSpotlight,
  onToggleSpotlight,
  isDrawingMode,
  activeTool,
  onSelectTool,
  onToggleDrawingMode,
}: MindMapPresentationOverlayProps) {
  // Class Timer state
  const [timerSeconds, setTimerSeconds] = useState(180); // Default 3 min
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isTimerOpen, setIsTimerOpen] = useState(false);

  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds(s => s - 1);
      }, 1000);
    } else if (timerSeconds === 0) {
      setIsTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const currentNode = nodes[currentIndex] || nodes[0];

  return (
    <div className="absolute inset-x-0 bottom-6 z-50 flex items-center justify-center pointer-events-none px-4">
      {/* Floating Presentation Control HUD */}
      <div className="pointer-events-auto bg-slate-900/95 border border-slate-700/80 backdrop-blur-md px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-4 text-white">
        {/* Navigation Section */}
        <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
          <button
            type="button"
            disabled={currentIndex <= 0}
            onClick={() => onNavigate(Math.max(0, currentIndex - 1))}
            className="p-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 rounded-xl transition-colors cursor-pointer text-white"
            title="Previous Concept (Left Arrow)"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="text-center min-w-[120px]">
            <span className="text-[10px] font-black uppercase text-indigo-400 block tracking-widest">
              Stage {currentIndex + 1} of {nodes.length}
            </span>
            <span className="text-xs font-bold truncate block max-w-[160px]">
              {currentNode?.text || 'Concept'}
            </span>
          </div>

          <button
            type="button"
            disabled={currentIndex >= nodes.length - 1}
            onClick={() => onNavigate(Math.min(nodes.length - 1, currentIndex + 1))}
            className="p-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 rounded-xl transition-colors cursor-pointer text-white font-bold"
            title="Next Concept (Right Arrow or Space)"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Presentation Tools */}
        <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
          <button
            type="button"
            onClick={onToggleSpotlight}
            className={`p-2 rounded-xl transition-colors flex items-center gap-1.5 text-xs font-bold cursor-pointer ${
              isSpotlight
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
            title="Toggle Stage Spotlight Focus"
          >
            <Sun className="w-4 h-4" />
            <span className="hidden sm:inline">Spotlight</span>
          </button>

          {/* Quick Pen / Touch Drawing toggles */}
          <button
            type="button"
            onClick={() => {
              if (isDrawingMode && activeTool === 'pen') {
                onToggleDrawingMode();
              } else {
                onSelectTool('pen');
                if (!isDrawingMode) onToggleDrawingMode();
              }
            }}
            className={`p-2 rounded-xl transition-colors cursor-pointer ${
              isDrawingMode && activeTool === 'pen'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
            title="Pen Drawing on Screen"
          >
            <Pen className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (isDrawingMode && activeTool === 'laser') {
                onToggleDrawingMode();
              } else {
                onSelectTool('laser');
                if (!isDrawingMode) onToggleDrawingMode();
              }
            }}
            className={`p-2 rounded-xl transition-colors cursor-pointer ${
              isDrawingMode && activeTool === 'laser'
                ? 'bg-red-500 text-white animate-pulse'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
            title="Laser Pointer Trail"
          >
            <Sparkles className="w-4 h-4" />
          </button>
        </div>

        {/* Classroom Timer */}
        <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
          <div className="bg-slate-800/80 px-2.5 py-1 rounded-xl flex items-center gap-2 font-mono text-xs font-bold text-amber-400 border border-slate-700">
            <span>⏱️ {formatTimer(timerSeconds)}</span>
            <button
              type="button"
              onClick={() => setIsTimerRunning(!isTimerRunning)}
              className="hover:text-white p-0.5"
            >
              {isTimerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsTimerRunning(false);
                setTimerSeconds(180);
              }}
              className="hover:text-white p-0.5"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Exit Presentation */}
        <button
          type="button"
          onClick={onExit}
          className="p-2 bg-slate-800 hover:bg-rose-900/60 hover:text-rose-300 text-slate-400 rounded-xl transition-colors cursor-pointer"
          title="Exit Presentation Mode (Esc)"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

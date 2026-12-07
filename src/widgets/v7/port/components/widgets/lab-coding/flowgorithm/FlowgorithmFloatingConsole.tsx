/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, GripHorizontal, Maximize2, Minimize2 } from 'lucide-react';
import { FlowgorithmConsolePanel, FlowgorithmConsolePanelProps } from './FlowgorithmConsolePanel';

interface FlowgorithmFloatingConsoleProps extends FlowgorithmConsolePanelProps {
  onClose: () => void;
}

const DEFAULT_WIDTH = 440;
const DEFAULT_HEIGHT = 500;
const MIN_WIDTH = 320;
const MIN_HEIGHT = 260;

// A draggable, resizable window (not a true modal — it doesn't block
// interaction with the canvas behind it) so a teacher can watch console
// output/variables update live while still moving blocks around or
// referring to the flowchart, instead of the console being locked to one
// spot in the sidebar. Pops open automatically when a run starts (see
// useFlowgorithmData.ts) and can be dragged by its title bar or resized
// from the bottom-right corner; closing docks it back into the sidebar.
export const FlowgorithmFloatingConsole: React.FC<FlowgorithmFloatingConsoleProps> = ({ onClose, ...panelProps }) => {
  const [pos, setPos] = useState(() => ({
    x: Math.max(16, (typeof window !== 'undefined' ? window.innerWidth : 1200) - DEFAULT_WIDTH - 32),
    y: 88,
  }));
  const [size, setSize] = useState({ width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const dragState = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const resizeState = useRef<{ startX: number; startY: number; origW: number; origH: number } | null>(null);

  const handleTitleBarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isFullscreen) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = { startX: e.clientX, startY: e.clientY, origX: pos.x, origY: pos.y };
  };
  const handleTitleBarPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    setPos({
      x: Math.min(Math.max(0, dragState.current.origX + dx), window.innerWidth - 160),
      y: Math.min(Math.max(0, dragState.current.origY + dy), window.innerHeight - 48),
    });
  };
  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragState.current) e.currentTarget.releasePointerCapture(e.pointerId);
    dragState.current = null;
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeState.current = { startX: e.clientX, startY: e.clientY, origW: size.width, origH: size.height };
  };
  const handleResizePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!resizeState.current) return;
    const dx = e.clientX - resizeState.current.startX;
    const dy = e.clientY - resizeState.current.startY;
    setSize({
      width: Math.max(MIN_WIDTH, resizeState.current.origW + dx),
      height: Math.max(MIN_HEIGHT, resizeState.current.origH + dy),
    });
  };
  const endResize = (e: React.PointerEvent<HTMLDivElement>) => {
    if (resizeState.current) e.currentTarget.releasePointerCapture(e.pointerId);
    resizeState.current = null;
  };

  return createPortal(
    <div
      className={`fixed z-[100005] bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden ${isFullscreen ? 'inset-4' : ''}`}
      style={isFullscreen ? undefined : { left: pos.x, top: pos.y, width: size.width, height: size.height }}
    >
      <div
        className={`flex items-center justify-between gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 touch-none select-none shrink-0 ${isFullscreen ? '' : 'cursor-move'}`}
        onPointerDown={handleTitleBarPointerDown}
        onPointerMove={handleTitleBarPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
          <GripHorizontal className="w-3.5 h-3.5 text-slate-400" /> Console
        </div>
        <div className="flex items-center gap-1">
          {/* stopPropagation on pointerdown: without it, this bubbles to
              the title bar's own onPointerDown, which calls
              setPointerCapture and redirects the browser's synthesized
              click to the title bar instead of this button — the button
              would visually exist but never actually fire onClick. */}
          <button
            onClick={() => setIsFullscreen((f) => !f)}
            onPointerDown={(e) => e.stopPropagation()}
            title={isFullscreen ? 'Restore window size' : 'Full screen'}
            className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={onClose}
            onPointerDown={(e) => e.stopPropagation()}
            title="Dock back into sidebar"
            className="p-1 rounded-lg hover:bg-red-100 dark:hover:bg-red-950/40 text-slate-500 hover:text-red-600 dark:text-slate-300 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 p-4">
        <FlowgorithmConsolePanel {...panelProps} />
      </div>

      {!isFullscreen && (
        <div
          className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize touch-none"
          onPointerDown={handleResizePointerDown}
          onPointerMove={handleResizePointerMove}
          onPointerUp={endResize}
          onPointerCancel={endResize}
        >
          <div className="absolute bottom-1 right-1 w-2 h-2 border-r-2 border-b-2 border-slate-400 dark:border-slate-600" />
        </div>
      )}
    </div>,
    document.body
  );
};

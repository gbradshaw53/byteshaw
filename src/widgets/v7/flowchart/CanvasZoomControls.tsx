import React from 'react';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

interface Props {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onFitToView: () => void;
}

export function CanvasZoomControls({ zoom, onZoomIn, onZoomOut, onResetZoom, onFitToView }: Props) {
  return (
    <div className="absolute bottom-4 left-4 flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 backdrop-blur p-1.5 rounded-xl shadow-xl z-20 text-xs">
      <button
        onClick={onZoomOut}
        title="Zoom Out (Ctrl+Minus)"
        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-800 text-slate-300 font-bold active:scale-95 transition-all cursor-pointer"
      >
        <ZoomOut size={14} />
      </button>
      <button
        onClick={onResetZoom}
        title="Reset Zoom to 100%"
        className="px-2 h-7 flex items-center justify-center rounded-lg hover:bg-slate-800 text-cyan-400 font-bold active:scale-95 transition-all cursor-pointer text-[11px]"
      >
        {Math.round(zoom * 100)}%
      </button>
      <button
        onClick={onZoomIn}
        title="Zoom In (Ctrl+Plus)"
        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-800 text-slate-300 font-bold active:scale-95 transition-all cursor-pointer"
      >
        <ZoomIn size={14} />
      </button>
      <div className="h-4 w-[1px] bg-slate-800 my-auto mx-0.5" />
      <button
        onClick={onFitToView}
        title="Fit Diagram to Canvas View"
        className="px-2 h-7 flex items-center justify-center rounded-lg hover:bg-slate-800 text-slate-300 font-medium active:scale-95 transition-all cursor-pointer text-[11px] gap-1"
      >
        <Maximize2 size={12} /> Fit
      </button>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { 
  Pencil, MoveRight, RotateCcw, Trash2, Undo2, 
  Check
} from 'lucide-react';

interface PastExamDrawingCanvasProps {
  imageUrl?: string;
  altText?: string;
  onDrawingChange?: (dataUrl: string | null) => void;
}

type ToolMode = 'pen' | 'arrow' | 'eraser';

interface Point {
  x: number;
  y: number;
}

interface DrawAction {
  tool: ToolMode;
  color: string;
  lineWidth: number;
  points: Point[];
  start?: Point;
  end?: Point;
}

export const PastExamDrawingCanvas: React.FC<PastExamDrawingCanvasProps> = ({
  imageUrl,
  altText = 'Exam Illustration',
  onDrawingChange
}) => {
  const [isDrawingMode, setIsDrawingMode] = useState<boolean>(true);
  const [tool, setTool] = useState<ToolMode>('pen');
  const [color, setColor] = useState<string>('#2563eb');
  const [lineWidth, setLineWidth] = useState<number>(3);
  const [history, setHistory] = useState<DrawAction[]>([]);
  
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isPointerDown = useRef<boolean>(false);
  const currentAction = useRef<DrawAction | null>(null);

  const colors = [
    { name: 'Blue', val: '#2563eb' },
    { name: 'Red', val: '#dc2626' },
    { name: 'Green', val: '#16a34a' },
    { name: 'Dark', val: '#0f172a' },
    { name: 'Amber', val: '#d97706' },
  ];

  // Export merged drawing snapshot to parent for AI vision grading
  const exportSnapshot = (actions: DrawAction[]) => {
    if (!onDrawingChange) return;
    if (actions.length === 0) {
      onDrawingChange(null);
      return;
    }

    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas) return;

    try {
      // Create offscreen canvas with background image + drawing
      const offscreen = document.createElement('canvas');
      offscreen.width = canvas.width || 600;
      offscreen.height = canvas.height || 300;
      const ctx = offscreen.getContext('2d');
      if (!ctx) return;

      // Draw white background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, offscreen.width, offscreen.height);

      // Draw base image
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, 0, 0, offscreen.width, offscreen.height);
      }

      // Draw strokes
      ctx.drawImage(canvas, 0, 0);

      const dataUrl = offscreen.toDataURL('image/png');
      onDrawingChange(dataUrl);
    } catch (err) {
      console.warn('Canvas export warning:', err);
    }
  };

  const redraw = (actionsToDraw: DrawAction[], previewAction?: DrawAction | null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const allActions = previewAction ? [...actionsToDraw, previewAction] : actionsToDraw;

    allActions.forEach((action) => {
      ctx.save();
      ctx.strokeStyle = action.color;
      ctx.fillStyle = action.color;
      ctx.lineWidth = action.lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (action.tool === 'pen' && action.points.length > 0) {
        ctx.beginPath();
        ctx.moveTo(action.points[0].x, action.points[0].y);
        for (let i = 1; i < action.points.length; i++) {
          ctx.lineTo(action.points[i].x, action.points[i].y);
        }
        ctx.stroke();
      } else if (action.tool === 'eraser' && action.points.length > 0) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineWidth = action.lineWidth * 4;
        ctx.beginPath();
        ctx.moveTo(action.points[0].x, action.points[0].y);
        for (let i = 1; i < action.points.length; i++) {
          ctx.lineTo(action.points[i].x, action.points[i].y);
        }
        ctx.stroke();
      } else if (action.tool === 'arrow' && action.start && action.end) {
        const { start, end } = action;
        const headLength = Math.max(12, action.lineWidth * 4);
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const angle = Math.atan2(dy, dx);

        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(
          end.x - headLength * Math.cos(angle - Math.PI / 6),
          end.y - headLength * Math.sin(angle - Math.PI / 6)
        );
        ctx.lineTo(
          end.x - headLength * Math.cos(angle + Math.PI / 6),
          end.y - headLength * Math.sin(angle + Math.PI / 6)
        );
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    });
  };

  const resizeCanvas = () => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      if (canvas.width !== rect.width || canvas.height !== rect.height) {
        canvas.width = rect.width;
        canvas.height = rect.height;
        redraw(history);
      }
    }
  };

  useEffect(() => {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [history, isDrawingMode]);

  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isPointerDown.current = true;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);

    const pt = getCanvasCoords(e);

    if (tool === 'arrow') {
      currentAction.current = {
        tool: 'arrow',
        color,
        lineWidth,
        points: [pt],
        start: pt,
        end: pt,
      };
    } else {
      currentAction.current = {
        tool,
        color,
        lineWidth,
        points: [pt],
      };
    }
    redraw(history, currentAction.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isPointerDown.current || !currentAction.current) return;
    const pt = getCanvasCoords(e);

    if (tool === 'arrow') {
      currentAction.current.end = pt;
    } else {
      currentAction.current.points.push(pt);
    }
    redraw(history, currentAction.current);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isPointerDown.current || !currentAction.current) return;
    isPointerDown.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}

    const finishedAction = currentAction.current;
    currentAction.current = null;

    if (finishedAction) {
      if (finishedAction.tool === 'arrow') {
        if (
          finishedAction.start &&
          finishedAction.end &&
          (finishedAction.start.x !== finishedAction.end.x || finishedAction.start.y !== finishedAction.end.y)
        ) {
          const next = [...history, finishedAction];
          setHistory(next);
          exportSnapshot(next);
        }
      } else if (finishedAction.points.length > 0) {
        const next = [...history, finishedAction];
        setHistory(next);
        exportSnapshot(next);
      }
    }
  };

  const handleUndo = () => {
    setHistory(prev => {
      const next = prev.slice(0, -1);
      redraw(next);
      exportSnapshot(next);
      return next;
    });
  };

  const handleClear = () => {
    setHistory([]);
    redraw([]);
    exportSnapshot([]);
  };

  return (
    <div className="my-4 space-y-2">
      {/* Header Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-2 px-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsDrawingMode(!isDrawingMode)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer ${
              isDrawingMode
                ? 'bg-amber-500 text-slate-950 ring-2 ring-amber-400'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            {isDrawingMode ? 'Drawing Tools Active' : '✏️ Draw / Annotate on Diagram'}
          </button>

          {history.length > 0 && (
            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <Check className="w-3 h-3" /> Diagram annotated (AI vision ready)
            </span>
          )}
        </div>

        {/* Toolbar Controls */}
        {isDrawingMode && (
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 flex-wrap shadow-xs">
            {/* Freehand Pen */}
            <button
              type="button"
              onClick={() => setTool('pen')}
              title="Freehand Pen (Draw lines/text)"
              className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                tool === 'pen'
                  ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>

            {/* Straight Arrow Tool */}
            <button
              type="button"
              onClick={() => setTool('arrow')}
              title="Draw Directional Arrow (Click & drag from Clock to Control Unit, etc.)"
              className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                tool === 'arrow'
                  ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <MoveRight className="w-3.5 h-3.5" />
            </button>

            {/* Eraser */}
            <button
              type="button"
              onClick={() => setTool('eraser')}
              title="Eraser"
              className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                tool === 'eraser'
                  ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1" />

            {/* Color Palette */}
            <div className="flex items-center gap-1.5">
              {colors.map(c => (
                <button
                  key={c.val}
                  type="button"
                  onClick={() => {
                    setColor(c.val);
                    if (tool === 'eraser') setTool('pen');
                  }}
                  title={c.name}
                  style={{ backgroundColor: c.val }}
                  className={`w-4 h-4 rounded-full border border-white dark:border-slate-900 cursor-pointer transition-transform ${
                    color === c.val && tool !== 'eraser' ? 'scale-125 ring-2 ring-amber-400' : 'hover:scale-110 opacity-80 hover:opacity-100'
                  }`}
                />
              ))}
            </div>

            <div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1" />

            {/* Line Width */}
            <button
              type="button"
              onClick={() => setLineWidth(lineWidth === 2 ? 4 : lineWidth === 4 ? 7 : 2)}
              title="Change Line Thickness"
              className="px-1.5 py-0.5 rounded text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900 cursor-pointer border border-transparent hover:border-slate-200"
            >
              {lineWidth === 2 ? 'Fine' : lineWidth === 4 ? 'Med' : 'Bold'}
            </button>

            <div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1" />

            {/* Undo */}
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              title="Undo last stroke"
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>

            {/* Clear */}
            <button
              type="button"
              onClick={handleClear}
              disabled={history.length === 0}
              title="Clear drawing"
              className="p-1.5 rounded-lg text-rose-500 hover:text-rose-600 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Diagram Canvas Container */}
      <div className="flex justify-center">
        <div
          ref={containerRef}
          className="relative max-w-2xl w-full bg-white dark:bg-slate-950 p-2 rounded-2xl border-2 border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden select-none flex justify-center items-center min-h-[140px]"
        >
          {imageUrl && (
            <img
              ref={imgRef}
              src={imageUrl}
              alt={altText}
              onLoad={resizeCanvas}
              crossOrigin="anonymous"
              className="max-w-full h-auto object-contain rounded-lg filter contrast-[1.05] pointer-events-none select-none"
              loading="lazy"
            />
          )}

          {/* Transparent Interactive Canvas Overlay */}
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
              touchAction: 'none',
              cursor: isDrawingMode
                ? tool === 'arrow'
                  ? 'crosshair'
                  : tool === 'eraser'
                  ? 'cell'
                  : 'crosshair'
                : 'default',
            }}
            className={`absolute inset-0 w-full h-full ${
              isDrawingMode ? 'pointer-events-auto z-20' : history.length > 0 ? 'pointer-events-none z-10' : 'pointer-events-none'
            }`}
          />
        </div>
      </div>
    </div>
  );
};

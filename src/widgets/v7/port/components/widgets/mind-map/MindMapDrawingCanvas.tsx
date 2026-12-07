/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { MindMapDrawingStroke } from '../../../types';

interface MindMapDrawingCanvasProps {
  isDrawingMode: boolean;
  activeTool: 'pen' | 'highlighter' | 'marker' | 'eraser' | 'laser';
  strokeColor: string;
  strokeSize: number;
  strokes: MindMapDrawingStroke[];
  onUpdateStrokes: (strokes: MindMapDrawingStroke[]) => void;
  zoom: number;
  pan: { x: number; y: number };
}

export function MindMapDrawingCanvas({
  isDrawingMode,
  activeTool,
  strokeColor,
  strokeSize,
  strokes,
  onUpdateStrokes,
  zoom,
  pan,
}: MindMapDrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentStroke, setCurrentStroke] = useState<MindMapDrawingStroke | null>(null);
  const [laserTrail, setLaserTrail] = useState<{ x: number; y: number; time: number }[]>([]);
  const isDrawing = useRef(false);

  // Redraw all strokes on canvas
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(pan.x, pan.y);
    ctx.scale(zoom, zoom);

    const allStrokes = currentStroke ? [...strokes, currentStroke] : strokes;

    allStrokes.forEach(stroke => {
      if (stroke.points.length < 2) return;

      ctx.save();
      ctx.beginPath();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (stroke.tool === 'highlighter') {
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.size * 2.5;
        ctx.globalAlpha = stroke.opacity ?? 0.4;
      } else if (stroke.tool === 'marker') {
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.size * 1.5;
        ctx.globalAlpha = 0.9;
      } else {
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.size;
        ctx.globalAlpha = 1.0;
      }

      const pts = stroke.points;
      ctx.moveTo(pts[0].x, pts[0].y);

      // Smooth Bézier interpolation through midpoints
      for (let i = 1; i < pts.length - 1; i++) {
        const xc = (pts[i].x + pts[i + 1].x) / 2;
        const yc = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
      }

      if (pts.length > 1) {
        ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      }

      ctx.stroke();
      ctx.restore();
    });

    // Draw active laser pointer trail
    if (laserTrail.length > 1) {
      const now = Date.now();
      for (let i = 0; i < laserTrail.length - 1; i++) {
        const p1 = laserTrail[i];
        const p2 = laserTrail[i + 1];
        const age = now - p1.time;
        const alpha = Math.max(0, 1 - age / 1200);

        if (alpha > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 6 * alpha;
          ctx.lineCap = 'round';
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 12 * alpha;
          ctx.globalAlpha = alpha;
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    ctx.restore();
  }, [pan, zoom, strokes, currentStroke, laserTrail]);

  // Adjust canvas size to match container
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const resize = () => {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
      redrawCanvas();
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [redrawCanvas]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  // Animation loop for laser pointer fading trail
  useEffect(() => {
    if (laserTrail.length === 0) return;
    const interval = setInterval(() => {
      const now = Date.now();
      setLaserTrail(prev => prev.filter(p => now - p.time < 1200));
      redrawCanvas();
    }, 30);
    return () => clearInterval(interval);
  }, [laserTrail, redrawCanvas]);

  // Transform screen coordinates to canvas world coordinates
  const screenToWorld = useCallback((screenX: number, screenY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = screenX - rect.left;
    const clientY = screenY - rect.top;
    return {
      x: (clientX - pan.x) / zoom,
      y: (clientY - pan.y) / zoom,
    };
  }, [pan, zoom]);

  // Pointer Event handlers (Touch Screen, Stylus & Mouse)
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingMode) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    isDrawing.current = true;

    const world = screenToWorld(e.clientX, e.clientY);

    if (activeTool === 'laser') {
      setLaserTrail([{ x: world.x, y: world.y, time: Date.now() }]);
      return;
    }

    if (activeTool === 'eraser') {
      // Erase any stroke whose points are close to world position
      const remaining = strokes.filter(stroke => {
        return !stroke.points.some(p => Math.hypot(p.x - world.x, p.y - world.y) < strokeSize * 3);
      });
      if (remaining.length !== strokes.length) {
        onUpdateStrokes(remaining);
      }
      return;
    }

    const newStroke: MindMapDrawingStroke = {
      id: `stroke-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      color: strokeColor,
      size: strokeSize,
      tool: activeTool,
      opacity: activeTool === 'highlighter' ? 0.45 : 1,
      points: [{ x: world.x, y: world.y, pressure: e.pressure }],
    };

    setCurrentStroke(newStroke);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingMode || !isDrawing.current) return;

    const world = screenToWorld(e.clientX, e.clientY);

    if (activeTool === 'laser') {
      setLaserTrail(prev => [...prev.slice(-30), { x: world.x, y: world.y, time: Date.now() }]);
      return;
    }

    if (activeTool === 'eraser') {
      const remaining = strokes.filter(stroke => {
        return !stroke.points.some(p => Math.hypot(p.x - world.x, p.y - world.y) < strokeSize * 3);
      });
      if (remaining.length !== strokes.length) {
        onUpdateStrokes(remaining);
      }
      return;
    }

    if (currentStroke) {
      setCurrentStroke(prev => {
        if (!prev) return null;
        return {
          ...prev,
          points: [...prev.points, { x: world.x, y: world.y, pressure: e.pressure }],
        };
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingMode || !isDrawing.current) return;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // Ignored if capture already released
    }
    isDrawing.current = false;

    if (currentStroke && currentStroke.points.length > 1) {
      onUpdateStrokes([...strokes, currentStroke]);
    }
    setCurrentStroke(null);
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        touchAction: 'none',
        pointerEvents: isDrawingMode ? 'auto' : 'none',
      }}
      className="absolute inset-0 w-full h-full z-20 cursor-crosshair"
    />
  );
}

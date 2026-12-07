import React, { useCallback, useEffect, useRef } from 'react';
import { WhiteboardBackground, WhiteboardStroke } from '../../../types';

interface UseWhiteboardCanvasEngineParams {
  strokes: WhiteboardStroke[];
  strokesRef: React.MutableRefObject<WhiteboardStroke[]>;
  background: WhiteboardBackground;
  penOnlyMode: boolean;
  activeTool: 'pen' | 'highlighter' | 'eraser';
  selectedColor: string;
  selectedSize: number;
  saveStrokes: (newStrokes: WhiteboardStroke[]) => void;
}

/**
 * Owns the whiteboard's HTML canvas: full redraws, zero-latency incremental
 * segment drawing while a stroke is in progress, DPI-aware resizing, and the
 * pointer event handlers (with palm rejection and stylus-eraser detection)
 * that drive drawing and erasing.
 */
export function useWhiteboardCanvasEngine({
  strokes,
  strokesRef,
  background,
  penOnlyMode,
  activeTool,
  selectedColor,
  selectedSize,
  saveStrokes,
}: UseWhiteboardCanvasEngineParams) {
  const isDrawing = useRef(false);
  const activeStrokeRef = useRef<WhiteboardStroke | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Draw strokes on canvas
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const isDark = background === 'blackboard';
    const allStrokes = activeStrokeRef.current ? [...strokes, activeStrokeRef.current] : strokes;

    allStrokes.forEach(stroke => {
      if (stroke.points.length < 1) return;

      ctx.save();
      ctx.beginPath();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      let drawColor = stroke.color;
      // Invert standard black to white on dark chalkboard if needed
      if (isDark && (stroke.color === '#0f172a' || stroke.color === '#000000')) {
        drawColor = '#ffffff';
      }

      if (stroke.tool === 'highlighter') {
        ctx.strokeStyle = drawColor;
        ctx.lineWidth = stroke.size * 2.2;
        ctx.globalAlpha = stroke.opacity ?? 0.45;
      } else if (stroke.tool === 'eraser') {
        ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
        ctx.lineWidth = stroke.size * 3;
        ctx.globalAlpha = 1.0;
      } else {
        ctx.strokeStyle = drawColor;
        ctx.lineWidth = stroke.size;
        ctx.globalAlpha = 1.0;
      }

      const pts = stroke.points;
      if (pts.length === 1) {
        ctx.arc(pts[0].x, pts[0].y, stroke.size / 2, 0, Math.PI * 2);
        ctx.fillStyle = drawColor;
        ctx.fill();
      } else {
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const xc = (pts[i].x + pts[i + 1].x) / 2;
          const yc = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
        }
        ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        ctx.stroke();
      }

      ctx.restore();
    });
  }, [background, strokes]);

  // Adjust canvas size to match container
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      if (rect.width && rect.height) {
        // High DPI canvas rendering
        const dpr = window.devicePixelRatio || 1;
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.scale(dpr, dpr);
        redrawCanvas();
      }
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [redrawCanvas]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  // Transform screen to canvas space
  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  // Direct incremental segment drawing for zero-latency 120fps pen strokes
  const drawIncrementalSegment = (stroke: WhiteboardStroke) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pts = stroke.points;
    const len = pts.length;
    if (len < 1) return;

    const isDark = background === 'blackboard';
    let drawColor = stroke.color;
    if (isDark && (stroke.color === '#0f172a' || stroke.color === '#000000')) {
      drawColor = '#ffffff';
    }

    ctx.save();
    ctx.beginPath();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (stroke.tool === 'highlighter') {
      ctx.strokeStyle = drawColor;
      ctx.lineWidth = stroke.size * 2.2;
      ctx.globalAlpha = stroke.opacity ?? 0.45;
    } else if (stroke.tool === 'eraser') {
      ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
      ctx.lineWidth = stroke.size * 3;
      ctx.globalAlpha = 1.0;
    } else {
      ctx.strokeStyle = drawColor;
      ctx.lineWidth = stroke.size;
      ctx.globalAlpha = 1.0;
    }

    if (len === 1) {
      ctx.arc(pts[0].x, pts[0].y, stroke.size / 2, 0, Math.PI * 2);
      ctx.fillStyle = drawColor;
      ctx.fill();
    } else if (len === 2) {
      ctx.moveTo(pts[0].x, pts[0].y);
      ctx.lineTo(pts[1].x, pts[1].y);
      ctx.stroke();
    } else {
      const pPrev = pts[len - 3];
      const pMid = pts[len - 2];
      const pCurr = pts[len - 1];
      const xcPrev = (pPrev.x + pMid.x) / 2;
      const ycPrev = (pPrev.y + pMid.y) / 2;
      const xcCurr = (pMid.x + pCurr.x) / 2;
      const ycCurr = (pMid.y + pCurr.y) / 2;
      ctx.moveTo(xcPrev, ycPrev);
      ctx.quadraticCurveTo(pMid.x, pMid.y, xcCurr, ycCurr);
      ctx.stroke();
    }

    ctx.restore();
  };

  // Pointer Events for Touch Screen / Surface Pro Stylus
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    // Palm Rejection: If pen-only mode is active and input is from touch/finger, ignore
    if (penOnlyMode && e.pointerType === 'touch') {
      return;
    }

    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    isDrawing.current = true;

    // Detect stylus eraser tip (e.g. Surface Pro pen inverted or eraser button)
    let effectiveTool = activeTool;
    if (e.buttons === 32 || (e as any).pointerType === 'pen' && (e as any).button === 5) {
      effectiveTool = 'eraser';
    }

    const coords = getCanvasCoords(e);
    const pressure = e.pressure !== undefined && e.pressure > 0 ? e.pressure : 0.5;

    // Dynamic stroke size with stylus pressure
    const effectiveSize =
      effectiveTool === 'highlighter'
        ? selectedSize * 1.5
        : selectedSize * (0.6 + 0.8 * pressure);

    const isDark = background === 'blackboard';
    const effectiveColor =
      isDark && (selectedColor === '#0f172a' || selectedColor === '#000000')
        ? '#f8fafc'
        : selectedColor;

    if (effectiveTool === 'eraser') {
      // Erase strokes intersecting coords
      const currentStrokes = strokesRef.current;
      const remaining = currentStrokes.filter(s => {
        return !s.points.some(p => Math.hypot(p.x - coords.x, p.y - coords.y) < selectedSize * 3);
      });
      if (remaining.length !== currentStrokes.length) {
        saveStrokes(remaining);
      }
      return;
    }

    const newStroke: WhiteboardStroke = {
      id: `stroke-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      color: effectiveColor,
      size: Math.max(1.5, effectiveSize),
      tool: effectiveTool,
      opacity: effectiveTool === 'highlighter' ? 0.45 : 1,
      points: [{ x: coords.x, y: coords.y, pressure }],
    };

    activeStrokeRef.current = newStroke;
    drawIncrementalSegment(newStroke);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return;
    if (penOnlyMode && e.pointerType === 'touch') return;

    // Coalesced hardware events for high precision stylus tracing
    const events = (e.nativeEvent as any).getCoalescedEvents ? (e.nativeEvent as any).getCoalescedEvents() : [e];

    for (const ev of events) {
      const canvas = canvasRef.current;
      if (!canvas) continue;
      const rect = canvas.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;
      const pressure = ev.pressure !== undefined && ev.pressure > 0 ? ev.pressure : 0.5;

      if (activeTool === 'eraser' || ev.buttons === 32) {
        const currentStrokes = strokesRef.current;
        const remaining = currentStrokes.filter(s => {
          return !s.points.some(p => Math.hypot(p.x - x, p.y - y) < selectedSize * 3);
        });
        if (remaining.length !== currentStrokes.length) {
          saveStrokes(remaining);
        }
        continue;
      }

      if (activeStrokeRef.current) {
        activeStrokeRef.current.points.push({ x, y, pressure });
        drawIncrementalSegment(activeStrokeRef.current);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
    isDrawing.current = false;

    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;

    if (finished && finished.points.length > 0) {
      saveStrokes([...strokesRef.current, finished]);
    }
  };

  return { canvasRef, handlePointerDown, handlePointerMove, handlePointerUp };
}

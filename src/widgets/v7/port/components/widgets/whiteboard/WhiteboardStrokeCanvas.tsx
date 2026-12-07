/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import { WhiteboardBackground, WhiteboardStroke } from '../../../types';
import { drawWhiteboardStrokes, getWhiteboardBackgroundStyle } from './whiteboardRender';

interface WhiteboardStrokeCanvasProps {
  strokes: WhiteboardStroke[];
  background: WhiteboardBackground;
  /** The CSS pixel size of the canvas the strokes were originally drawn
   * on (a student's own device) — needed to scale them correctly onto a
   * differently-sized viewer canvas (a small grid thumbnail vs. the
   * featured fullscreen view) instead of only filling a corner of it or
   * overflowing it. Falls back to filling the viewer 1:1 if omitted. */
  sourceWidth?: number;
  sourceHeight?: number;
  className?: string;
}

/** Read-only render of a set of strokes — used for the teacher's live
 * session monitor (thumbnail grid + the featured "show on screen" view),
 * never for drawing. Resizes and redraws whenever its container size or
 * the strokes themselves change. */
export function WhiteboardStrokeCanvas({ strokes, background, sourceWidth, sourceHeight, className }: WhiteboardStrokeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    const draw = () => {
      const rect = parent.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      // Strokes are drawn in the SOURCE device's own coordinate space —
      // scale that space to exactly fill this canvas's actual pixel size
      // (dpr-aware) rather than assuming a 1:1 match.
      const srcW = sourceWidth && sourceWidth > 0 ? sourceWidth : rect.width;
      const srcH = sourceHeight && sourceHeight > 0 ? sourceHeight : rect.height;
      const scaleX = (rect.width * dpr) / srcW;
      const scaleY = (rect.height * dpr) / srcH;
      ctx.scale(scaleX, scaleY);
      drawWhiteboardStrokes(ctx, srcW, srcH, strokes, background);
    };

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [strokes, background, sourceWidth, sourceHeight]);

  return (
    <div className="relative w-full h-full" style={getWhiteboardBackgroundStyle(background)}>
      <canvas ref={canvasRef} className={`absolute inset-0 w-full h-full ${className || ''}`} />
    </div>
  );
}

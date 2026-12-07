/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CSSProperties } from 'react';
import { WhiteboardBackground, WhiteboardStroke } from '../../../types';

/**
 * Draws a whiteboard's strokes onto a 2D canvas context — extracted from
 * WhiteboardBlock.tsx's own redrawCanvas so the exact same rendering logic
 * (colour inversion on a dark blackboard background, highlighter opacity,
 * eraser "paint over" behaviour, quadratic-curve smoothing) is shared
 * between the interactive widget, the teacher's live monitor thumbnails/
 * featured view, and a student's own session board — rather than three
 * near-identical copies quietly drifting apart.
 */
export function drawWhiteboardStrokes(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  strokes: WhiteboardStroke[],
  background: WhiteboardBackground,
  currentStroke?: WhiteboardStroke | null
): void {
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  const isDark = background === 'blackboard';
  const allStrokes = currentStroke ? [...strokes, currentStroke] : strokes;

  allStrokes.forEach((stroke) => {
    if (!stroke.points || stroke.points.length < 1) return;

    ctx.save();
    ctx.beginPath();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    let drawColor = stroke.color;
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
}

/** CSS background (colour + pattern) for each whiteboard background option
 * — same values WhiteboardBlock.tsx's own getBackgroundStyle uses, shared
 * here so a read-only thumbnail/featured view matches exactly. */
export function getWhiteboardBackgroundStyle(background: WhiteboardBackground): CSSProperties {
  switch (background) {
    case 'grid':
      return {
        backgroundColor: '#ffffff',
        backgroundImage:
          'linear-gradient(to right, rgba(59, 130, 246, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(59, 130, 246, 0.12) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
      };
    case 'lined':
      return {
        backgroundColor: '#ffffff',
        backgroundImage: 'linear-gradient(to bottom, transparent 27px, rgba(59, 130, 246, 0.18) 28px)',
        backgroundSize: '100% 28px',
      };
    case 'dots':
      return {
        backgroundColor: '#ffffff',
        backgroundImage: 'radial-gradient(rgba(100, 116, 139, 0.25) 1.5px, transparent 1.5px)',
        backgroundSize: '24px 24px',
      };
    case 'blackboard':
      return {
        backgroundColor: '#09231b',
        backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      };
    case 'split':
    case 'plain':
    default:
      return { backgroundColor: '#ffffff' };
  }
}

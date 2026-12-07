import React from 'react';
import { FlowchartData } from '../../../../types';
import { getShapePort } from './canvasGeometry';

type Shape = FlowchartData['shapes'][0];
type PortId = 'top' | 'right' | 'bottom' | 'left';

// Render standard geometry shapes. isLight/monochrome make the editing
// canvas itself switch to a report-friendly look (not just what gets
// exported afterward) — a white canvas with a white shape border/outline
// would otherwise vanish, and a coloured shape's own fill needs to fall
// back to a plain neutral one when colour-coding is turned off.
function renderShapeElement(shape: Shape, isSelected: boolean, isLight: boolean, monochrome: boolean) {
  const borderStroke = isSelected ? '#22d3ee' : (isLight ? '#0f172a' : '#ffffff');
  const borderStrokeWidth = isSelected ? 3 : 2;
  const fillColor = monochrome ? (isLight ? '#ffffff' : '#1e293b') : shape.color;

  switch (shape.type) {
    case 'start':
    case 'stop':
      return (
        <rect
          x={shape.x}
          y={shape.y}
          width={shape.width}
          height={shape.height}
          rx={shape.height / 2}
          ry={shape.height / 2}
          fill={fillColor}
          stroke={borderStroke}
          strokeWidth={borderStrokeWidth}
          filter="url(#drop-shadow)"
        />
      );
    case 'rectangle':
      return (
        <rect
          x={shape.x}
          y={shape.y}
          width={shape.width}
          height={shape.height}
          rx={6}
          ry={6}
          fill={fillColor}
          stroke={borderStroke}
          strokeWidth={borderStrokeWidth}
          filter="url(#drop-shadow)"
        />
      );
    case 'diamond':
      return (
        <polygon
          points={`
              ${shape.x + shape.width / 2},${shape.y}
              ${shape.x + shape.width},${shape.y + shape.height / 2}
              ${shape.x + shape.width / 2},${shape.y + shape.height}
              ${shape.x},${shape.y + shape.height / 2}
            `}
          fill={fillColor}
          stroke={borderStroke}
          strokeWidth={borderStrokeWidth}
          filter="url(#drop-shadow)"
        />
      );
    case 'parallelogram':
      return (
        <polygon
          points={`
              ${shape.x + 20},${shape.y}
              ${shape.x + shape.width + 20},${shape.y}
              ${shape.x + shape.width},${shape.y + shape.height}
              ${shape.x},${shape.y + shape.height}
            `}
          fill={fillColor}
          stroke={borderStroke}
          strokeWidth={borderStrokeWidth}
          filter="url(#drop-shadow)"
        />
      );
    // --- System-flowchart-only symbols (ISO 5807-style, simplified) ---
    case 'document': {
      const { x, y, width: w, height: h } = shape;
      return (
        <path
          d={`M ${x},${y} L ${x + w},${y} L ${x + w},${y + h - 8} Q ${x + w / 2},${y + h + 12} ${x},${y + h - 8} Z`}
          fill={fillColor}
          stroke={borderStroke}
          strokeWidth={borderStrokeWidth}
          filter="url(#drop-shadow)"
        />
      );
    }
    case 'manual_input': {
      const { x, y, width: w, height: h } = shape;
      return (
        <polygon
          points={`${x},${y + 12} ${x + w},${y} ${x + w},${y + h} ${x},${y + h}`}
          fill={fillColor}
          stroke={borderStroke}
          strokeWidth={borderStrokeWidth}
          filter="url(#drop-shadow)"
        />
      );
    }
    case 'storage': {
      const { x, y, width: w, height: h } = shape;
      const rx = w / 2;
      const ry = 8;
      return (
        <g filter="url(#drop-shadow)">
          <path
            d={`M ${x},${y + ry} A ${rx},${ry} 0 0 1 ${x + w},${y + ry} L ${x + w},${y + h - ry} A ${rx},${ry} 0 0 1 ${x},${y + h - ry} Z`}
            fill={fillColor}
            stroke={borderStroke}
            strokeWidth={borderStrokeWidth}
          />
          <ellipse cx={x + rx} cy={y + ry} rx={rx} ry={ry} fill="none" stroke={borderStroke} strokeWidth={borderStrokeWidth} />
        </g>
      );
    }
    case 'display': {
      const { x, y, width: w, height: h } = shape;
      return (
        <path
          d={`M ${x},${y} L ${x + w * 0.7},${y} Q ${x + w},${y} ${x + w},${y + h / 2} Q ${x + w},${y + h} ${x + w * 0.7},${y + h} L ${x},${y + h} Z`}
          fill={fillColor}
          stroke={borderStroke}
          strokeWidth={borderStrokeWidth}
          filter="url(#drop-shadow)"
        />
      );
    }
    case 'comm_link': {
      const { x, y, width: w, height: h } = shape;
      const midY = y + h / 2;
      return (
        <path
          d={`M ${x},${y} L ${x + w / 2},${midY} L ${x},${y + h} Z M ${x + w},${y} L ${x + w / 2},${midY} L ${x + w},${y + h} Z`}
          fill={fillColor}
          stroke={borderStroke}
          strokeWidth={borderStrokeWidth}
          filter="url(#drop-shadow)"
        />
      );
    }
    default:
      return null;
  }
}

interface Props {
  shape: Shape;
  isSelected: boolean;
  isHovered: boolean;
  showPorts: boolean;
  isEditing: boolean;
  canvasTheme?: 'dark' | 'light';
  monochrome?: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
  onDoubleClick: (e: React.MouseEvent) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onUpdateText: (id: string, text: string) => void;
  onTextEditBlur: () => void;
  onPortMouseDown: (e: React.MouseEvent, shapeId: string, portId: PortId) => void;
  onPortMouseUp: (shapeId: string, portId: PortId) => void;
}

export const CanvasShapeNode: React.FC<Props> = ({
  shape,
  isSelected,
  isHovered,
  showPorts,
  isEditing,
  canvasTheme = 'dark',
  monochrome = false,
  onMouseDown,
  onDoubleClick,
  onMouseEnter,
  onMouseLeave,
  onUpdateText,
  onTextEditBlur,
  onPortMouseDown,
  onPortMouseUp,
}) => {
  const isLight = canvasTheme === 'light';
  // Inside a coloured shape, white text stays readable against that
  // shape's own saturated fill regardless of the canvas theme; in
  // monochrome mode the fill itself is near-white/near-black instead, so
  // the text needs to match the outline colour to stay visible against it.
  const labelTextClass = monochrome ? (isLight ? 'text-slate-900' : 'text-white') : 'text-white';

  return (
    <g
      onMouseDown={onMouseDown}
      onDoubleClick={onDoubleClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="cursor-move"
    >
      {/* Custom styled shape SVG node */}
      {renderShapeElement(shape, isSelected, isLight, monochrome)}

      {/* Label render — wrapped inside the shape's own bounds (via
          foreignObject) rather than a single-line SVG <text>, which used
          to just run straight past the edge of the shape for anything
          longer than a couple of words. Text still wraps (break-words)
          but overflow was 'visible', so text with enough wrapped LINES to
          exceed the shape's own height spilled out past its top/bottom
          edge instead — 'hidden' actually contains it, and the extra
          font-size tier (shape.text.length > 60) gives long text one more
          chance to shrink and fit before that clipping ever kicks in. */}
      {!isEditing ? (
        <foreignObject
          x={shape.x + 6}
          y={shape.y + 4}
          width={Math.max(shape.width - 12, 10)}
          height={Math.max(shape.height - 8, 10)}
          style={{ pointerEvents: 'none', overflow: 'hidden' }}
        >
          <div className="w-full h-full flex items-center justify-center text-center overflow-hidden">
            <span
              className={`${labelTextClass} font-medium leading-tight break-words`}
              style={{ fontSize: shape.text.length > 60 ? '8px' : shape.text.length > 40 ? '9px' : shape.text.length > 22 ? '10px' : '12px' }}
            >
              {shape.text}
            </span>
          </div>
        </foreignObject>
      ) : (
        <foreignObject
          x={shape.x + 8}
          y={shape.y + 8}
          width={shape.width - 16}
          height={shape.height - 16}
        >
          <div className="w-full h-full flex items-center justify-center">
            <textarea
              className="w-full h-full bg-slate-950/95 text-white text-xs text-center border border-cyan-500 rounded p-1 focus:outline-none resize-none overflow-hidden select-text font-bold"
              style={{ color: '#ffffff', backgroundColor: '#020617', caretColor: '#38bdf8' }}
              value={shape.text}
              autoFocus
              onFocus={(e) => e.target.select()}
              onChange={(e) => onUpdateText(shape.id, e.target.value)}
              onBlur={onTextEditBlur}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  onTextEditBlur();
                }
              }}
            />
          </div>
        </foreignObject>
      )}

      {/* Ports (top, right, bottom, left) */}
      {showPorts &&
        (['top', 'right', 'bottom', 'left'] as PortId[]).map((portId) => {
          const pos = getShapePort(shape, portId);
          return (
            <circle
              key={`${shape.id}-port-${portId}`}
              cx={pos.x}
              cy={pos.y}
              r={6}
              className="fill-slate-900 stroke-cyan-400 stroke-2 cursor-crosshair hover:fill-cyan-400 hover:stroke-white transition-colors duration-100"
              onMouseDown={(e) => onPortMouseDown(e, shape.id, portId)}
              onMouseUp={(e) => {
                e.stopPropagation();
                onPortMouseUp(shape.id, portId);
              }}
            />
          );
        })}
    </g>
  );
};

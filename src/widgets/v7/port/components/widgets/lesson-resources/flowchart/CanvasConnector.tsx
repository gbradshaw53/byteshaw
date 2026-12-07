import React from 'react';
import { FlowchartData } from '../../../../types';
import { getConnectorPath, getMidpoint } from './canvasGeometry';

type Connector = FlowchartData['connectors'][0];

interface Props {
  conn: Connector;
  isSelected: boolean;
  shapes: FlowchartData['shapes'];
  onMouseMove: (e: React.MouseEvent, conn: Connector) => void;
  onMouseLeave: () => void;
  onMouseDown: (e: React.MouseEvent, conn: Connector) => void;
}

export const CanvasConnector: React.FC<Props> = ({ conn, isSelected, shapes, onMouseMove, onMouseLeave, onMouseDown }) => {
  const rawColor = conn.color || '#94a3b8';
  const strokeColor = isSelected ? '#22d3ee' : rawColor;

  const arrowMode = conn.arrowMode || 'end';
  const markerEnd = (arrowMode === 'end' || arrowMode === 'both') ? `url(#arrow-end-${conn.id})` : undefined;
  const markerStart = (arrowMode === 'start' || arrowMode === 'both') ? `url(#arrow-start-${conn.id})` : undefined;
  const mid = getMidpoint(conn.points);
  const path = getConnectorPath(conn, conn.type, shapes);

  return (
    <g
      onMouseMove={(e) => onMouseMove(e, conn)}
      onMouseLeave={onMouseLeave}
      onMouseDown={(e) => onMouseDown(e, conn)}
    >
      {/* Thick transparent path for easy click selection */}
      <path d={path} fill="none" stroke="transparent" strokeWidth={18} className="cursor-pointer" />

      {/* Display Line */}
      <path
        d={path}
        fill="none"
        stroke={strokeColor}
        strokeWidth={isSelected ? 3 : 2}
        style={{ color: strokeColor, stroke: strokeColor }}
        markerEnd={markerEnd}
        markerStart={markerStart}
        className="pointer-events-none transition-colors duration-150"
      />

      {/* Connector Optional Label */}
      {conn.label && (
        <g style={{ pointerEvents: 'none' }}>
          <text
            x={mid.x}
            y={mid.y + 4}
            textAnchor="middle"
            fill="#38bdf8"
            fontSize={11}
            fontWeight="700"
            stroke="#020617"
            strokeWidth={4}
            paintOrder="stroke"
          >
            {conn.label}
          </text>
        </g>
      )}
    </g>
  );
};

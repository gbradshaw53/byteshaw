import React from 'react';
import { FlowchartData } from '../../../../types';
import { useFlowchartCanvasData } from './useFlowchartCanvasData';
import { CanvasShapeNode } from './CanvasShapeNode';
import { CanvasConnector } from './CanvasConnector';
import { CanvasZoomControls } from './CanvasZoomControls';

export { getShapePort } from './canvasGeometry';

type FlowchartShapeType = FlowchartData['shapes'][number]['type'];

interface Props {
  data: FlowchartData;
  setData: (data: FlowchartData) => void;
  selectedIds: string[];
  setSelectedIds: (ids: string[]) => void;
  editingShapeId: string | null;
  setEditingShapeId: (id: string | null) => void;
  isConnecting: boolean;
  setIsConnecting: (is: boolean) => void;
  connectorType: 'straight' | 'curve' | 'angular';
  pushState: (nextState: FlowchartData) => void;
  onAddShapeAt: (type: FlowchartShapeType, x: number, y: number) => void;
  /** Report-friendly view — a light canvas with dark outlines/text instead
   * of the default dark editing theme, and optionally every shape's own
   * colour coding stripped down to a plain outline. Changes what's ACTUALLY
   * on screen (not just what gets exported afterward), since a toggle with
   * no visible effect when clicked just reads as broken. */
  canvasTheme?: 'dark' | 'light';
  monochrome?: boolean;
}

export const FlowchartCanvas: React.FC<Props> = ({
  data,
  setData,
  selectedIds,
  setSelectedIds,
  editingShapeId,
  setEditingShapeId,
  isConnecting,
  setIsConnecting,
  connectorType,
  pushState,
  onAddShapeAt,
  canvasTheme = 'dark',
  monochrome = false,
}) => {
  const isLight = canvasTheme === 'light';
  const c = useFlowchartCanvasData({
    data,
    setData,
    selectedIds,
    setSelectedIds,
    editingShapeId,
    setEditingShapeId,
    isConnecting,
    setIsConnecting,
    connectorType,
    pushState,
    onAddShapeAt,
  });

  return (
    <div
      className={`flex-1 ${isLight ? 'bg-white' : 'bg-slate-950'} relative overflow-auto select-none ${
        c.isPanning ? 'cursor-grabbing' : 'cursor-default'
      }`}
      ref={c.wrapperRef}
    >
      <svg
        style={{ minWidth: '100%', minHeight: '100%', width: Math.max(c.calculatedMaxX, 10), height: Math.max(c.calculatedMaxY, 10) }}
        ref={c.svgRef}
        className="absolute top-0 left-0"
        onMouseMove={c.handleMouseMove}
        onMouseDown={c.handleContainerMouseDown}
        onMouseUp={c.handleMouseUp}
        onMouseLeave={c.handleMouseUp}
        onDragOver={(e) => e.preventDefault()}
        onDrop={c.handleDrop}
      >
        <defs>
          <filter id="drop-shadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000000" floodOpacity="0.4" />
          </filter>
          <pattern id="dot-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill={isLight ? '#cbd5e1' : '#334155'} />
          </pattern>
          {/* Dynamic connector arrow markers matching exact line stroke colors */}
          {data.connectors.map((conn) => {
            const isSelected = selectedIds.includes(conn.id);
            const rawColor = conn.color || '#94a3b8';
            const strokeColor = isSelected ? '#22d3ee' : rawColor;

            return (
              <React.Fragment key={`marker-def-${conn.id}`}>
                <marker
                  id={`arrow-end-${conn.id}`}
                  viewBox="0 0 10 10"
                  refX="10"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <path d="M 0 2 L 10 5 L 0 8 z" fill={strokeColor} />
                </marker>
                <marker
                  id={`arrow-start-${conn.id}`}
                  viewBox="0 0 10 10"
                  refX="10"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 2 L 10 5 L 0 8 z" fill={strokeColor} />
                </marker>
              </React.Fragment>
            );
          })}
        </defs>

        {/* Grid Background */}
        <rect id="grid-rect" width="100%" height="100%" fill="url(#dot-grid)" />

        {/* Scaled Viewport Group */}
        <g ref={c.viewportGroupRef} transform={`scale(${c.zoom})`}>
          {/* Render Shapes */}
          {data.shapes.map((shape) => {
            const isSelected = selectedIds.includes(shape.id);
            const isHovered = c.hoveredShapeId === shape.id;
            const showPorts = isHovered || c.isDrawingConnector !== null || isConnecting;

            return (
              <CanvasShapeNode
                key={shape.id}
                shape={shape}
                isSelected={isSelected}
                isHovered={isHovered}
                showPorts={showPorts}
                isEditing={editingShapeId === shape.id}
                canvasTheme={canvasTheme}
                monochrome={monochrome}
                onMouseDown={(e) => c.handleMouseDown(e, shape)}
                onDoubleClick={(e) => c.handleShapeDoubleClick(e, shape.id)}
                onMouseEnter={() => c.setHoveredShapeId(shape.id)}
                onMouseLeave={() => c.setHoveredShapeId(null)}
                onUpdateText={c.handleUpdateShapeText}
                onTextEditBlur={c.handleTextEditBlur}
                onPortMouseDown={c.handlePortMouseDown}
                onPortMouseUp={c.handlePortMouseUp}
              />
            );
          })}

          {/* Render Connectors */}
          {data.connectors.map((conn) => (
            <CanvasConnector
              key={conn.id}
              conn={conn}
              isSelected={selectedIds.includes(conn.id)}
              shapes={data.shapes}
              onMouseMove={c.handleConnectorMouseMove}
              onMouseLeave={c.handleConnectorMouseLeave}
              onMouseDown={c.handleConnectorMouseDown}
            />
          ))}

          {/* Live connector drag ghost handle */}
          {c.hoveredConnector && (
            <circle
              cx={c.hoveredConnector.point.x}
              cy={c.hoveredConnector.point.y}
              r={5}
              className="fill-cyan-400 stroke-white stroke-1 pointer-events-none opacity-80"
            />
          )}

          {/* Connector active bend handles */}
          {data.connectors.map((conn) => {
            if (!selectedIds.includes(conn.id) || conn.type === 'straight') return null;
            return conn.points.slice(1, -1).map((p, idx) => {
              const actualIndex = idx + 1;
              return (
                <circle
                  key={`${conn.id}-bend-${actualIndex}`}
                  cx={p.x}
                  cy={p.y}
                  r={6}
                  className="fill-cyan-400 stroke-slate-900 stroke-2 cursor-move hover:fill-cyan-300 hover:stroke-cyan-500 transition-colors duration-100"
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    c.setDraggingBend({
                      connectorId: conn.id,
                      pointIndex: actualIndex,
                    });
                  }}
                  onDoubleClick={(e) => c.handleBendPointDoubleClick(e, conn.id, actualIndex)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    c.handleBendPointDoubleClick(e, conn.id, actualIndex);
                  }}
                />
              );
            });
          })}

          {/* Drag Line Preview when drawing a connector */}
          {c.dragLine && (
            <g style={{ pointerEvents: 'none' }}>
              <line
                x1={c.dragLine.x1}
                y1={c.dragLine.y1}
                x2={c.dragLine.x2}
                y2={c.dragLine.y2}
                stroke="#22d3ee"
                strokeWidth={2}
                strokeDasharray="4 4"
              />
              <circle cx={c.dragLine.x2} cy={c.dragLine.y2} r={4} fill="#22d3ee" />
            </g>
          )}
        </g>
      </svg>

      {/* Floating Canvas Zoom Controls */}
      <CanvasZoomControls
        zoom={c.zoom}
        onZoomIn={c.handleZoomIn}
        onZoomOut={c.handleZoomOut}
        onResetZoom={c.handleResetZoom}
        onFitToView={c.handleFitToView}
      />
    </div>
  );
};

import React, { useState, useRef, useEffect } from 'react';
import { FlowchartData } from '../../../../types';
import { ALL_FLOWCHART_SHAPE_TYPES } from '../../../../widgetData/contentWidgetData';

type FlowchartConnector = FlowchartData['connectors'][number];
type FlowchartShapeType = FlowchartData['shapes'][number]['type'];
import { closestPointOnPolyline, Point } from './utils/geometry';
import { getShapePort, updateConnectorPoints, findClosestPort, createConnector, pruneAdjacentBendPoint } from './canvasGeometry';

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
}

export function useFlowchartCanvasData({
  data,
  setData,
  selectedIds,
  setSelectedIds,
  editingShapeId,
  setEditingShapeId,
  isConnecting,
  connectorType,
  pushState,
  onAddShapeAt,
}: Props) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [hoveredShapeId, setHoveredShapeId] = useState<string | null>(null);

  // Connection dragging state
  const [isDrawingConnector, setIsDrawingConnector] = useState<{
    shapeId: string;
    portId: 'top' | 'right' | 'bottom' | 'left';
  } | null>(null);

  // Bend point dragging state
  const [draggingBend, setDraggingBend] = useState<{
    connectorId: string;
    pointIndex: number;
  } | null>(null);

  // Live ghost handle for adding new bend points
  const [hoveredConnector, setHoveredConnector] = useState<{
    id: string;
    point: Point;
    segmentIndex: number;
  } | null>(null);

  // Zoom state
  const [zoom, setZoom] = useState<number>(1.0);

  // Temporary link drag line
  const [dragLine, setDragLine] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);
  const viewportGroupRef = useRef<SVGGElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dragStartPositionsRef = useRef<Record<string, { x: number; y: number }>>({});
  const dragStartMouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const getSvgCoords = (e: React.MouseEvent) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const targetEl = viewportGroupRef.current || svg;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = targetEl.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const svgP = pt.matrixTransform(ctm.inverse());
    return { x: svgP.x, y: svgP.y };
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(2.5, parseFloat((prev + 0.15).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(0.3, parseFloat((prev - 0.15).toFixed(2))));
  };

  const handleResetZoom = () => {
    setZoom(1.0);
  };

  const handleFitToView = () => {
    if (data.shapes.length === 0) {
      setZoom(1.0);
      return;
    }
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    data.shapes.forEach((s) => {
      minX = Math.min(minX, s.x);
      minY = Math.min(minY, s.y);
      maxX = Math.max(maxX, s.x + s.width);
      maxY = Math.max(maxY, s.y + s.height);
    });
    const contentW = maxX - minX + 100;
    const contentH = maxY - minY + 100;
    const wrapperW = wrapperRef.current?.clientWidth || 800;
    const wrapperH = wrapperRef.current?.clientHeight || 600;

    const scaleX = wrapperW / contentW;
    const scaleY = wrapperH / contentH;
    const fitted = Math.min(scaleX, scaleY);
    const clampedFit = Math.min(1.5, Math.max(0.4, parseFloat(fitted.toFixed(2))));
    setZoom(clampedFit);

    if (wrapperRef.current) {
      wrapperRef.current.scrollLeft = Math.max(0, minX * clampedFit - 40);
      wrapperRef.current.scrollTop = Math.max(0, minY * clampedFit - 40);
    }
  };

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setZoom((prev) => Math.min(2.5, Math.max(0.3, parseFloat((prev + delta).toFixed(2)))));
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
    };
  }, []);

  const handleMouseDown = (e: React.MouseEvent, shape: FlowchartData['shapes'][0]) => {
    e.stopPropagation();
    if (editingShapeId === shape.id) return;

    const isShift = e.shiftKey;
    let nextSelectedIds = [...selectedIds];

    if (isShift) {
      if (selectedIds.includes(shape.id)) {
        nextSelectedIds = selectedIds.filter((id) => id !== shape.id);
      } else {
        nextSelectedIds.push(shape.id);
      }
    } else {
      if (!selectedIds.includes(shape.id)) {
        nextSelectedIds = [shape.id];
      }
    }

    setSelectedIds(nextSelectedIds);
    setDraggingId(shape.id);

    if (svgRef.current) {
      const coords = getSvgCoords(e);
      const startPositions: Record<string, { x: number; y: number }> = {};
      data.shapes.forEach((s) => {
        if (nextSelectedIds.includes(s.id)) {
          startPositions[s.id] = { x: s.x, y: s.y };
        }
      });
      dragStartPositionsRef.current = startPositions;
      dragStartMouseRef.current = { x: coords.x, y: coords.y };
    }
  };

  const handleContainerMouseDown = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget || (e.target as SVGElement).id === 'grid-rect') {
      setIsPanning(true);
      setPanStart({ x: e.clientX, y: e.clientY });
      setSelectedIds([]);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (draggingId && svgRef.current) {
      const coords = getSvgCoords(e);
      const dx = coords.x - dragStartMouseRef.current.x;
      const dy = coords.y - dragStartMouseRef.current.y;

      // Update positions of all selected shapes with grid snap
      const updatedShapes = data.shapes.map((s) => {
        if (selectedIds.includes(s.id)) {
          const startPos = dragStartPositionsRef.current[s.id];
          if (startPos) {
            const newX = Math.round((startPos.x + dx) / 10) * 10;
            const newY = Math.round((startPos.y + dy) / 10) * 10;
            return { ...s, x: newX, y: newY };
          }
        }
        return s;
      });

      // Update connectors endpoints for all moving shapes
      let updatedConnectors = [...data.connectors];
      updatedShapes.forEach((s) => {
        if (selectedIds.includes(s.id)) {
          updatedConnectors = updateConnectorPoints(s.id, s.x, s.y, s.width, s.height, {
            ...data,
            connectors: updatedConnectors,
          });
        }
      });

      setData({ ...data, shapes: updatedShapes, connectors: updatedConnectors });
    } else if (isDrawingConnector && svgRef.current) {
      const coords = getSvgCoords(e);
      setDragLine((prev) => (prev ? { ...prev, x2: coords.x, y2: coords.y } : null));
    } else if (draggingBend && svgRef.current) {
      const coords = getSvgCoords(e);
      const snappedX = Math.round(coords.x / 10) * 10;
      const snappedY = Math.round(coords.y / 10) * 10;

      const updatedConnectors = data.connectors.map((c) => {
        if (c.id === draggingBend.connectorId) {
          const points = [...c.points];
          points[draggingBend.pointIndex] = { x: snappedX, y: snappedY };
          return { ...c, points };
        }
        return c;
      });
      setData({ ...data, connectors: updatedConnectors });
    } else if (isPanning && wrapperRef.current) {
      const dx = panStart.x - e.clientX;
      const dy = panStart.y - e.clientY;
      wrapperRef.current.scrollLeft += dx;
      wrapperRef.current.scrollTop += dy;
      setPanStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (draggingId) {
      // Commit the drag movement to history
      pushState(data);
      setDraggingId(null);
    } else if (isDrawingConnector) {
      // Forgiving connection: release mouse over any shape connects to closest port
      const coords = getSvgCoords(e);
      let targetShape = null;
      for (const shape of data.shapes) {
        if (
          coords.x >= shape.x &&
          coords.x <= shape.x + shape.width &&
          coords.y >= shape.y &&
          coords.y <= shape.y + shape.height &&
          shape.id !== isDrawingConnector.shapeId
        ) {
          targetShape = shape;
          break;
        }
      }

      if (targetShape) {
        const closestPort = findClosestPort(targetShape, coords);
        const fromShape = data.shapes.find((s) => s.id === isDrawingConnector.shapeId);
        if (fromShape) {
          const newConnector = createConnector(
            isDrawingConnector.shapeId,
            isDrawingConnector.portId,
            fromShape,
            targetShape.id,
            closestPort,
            targetShape,
            connectorType
          );

          pushState({
            ...data,
            connectors: [...data.connectors, newConnector],
          });
        }
      }
      setIsDrawingConnector(null);
      setDragLine(null);
    } else if (draggingBend) {
      // Check if dragged onto adjacent vertex to merge/remove it
      const conn = data.connectors.find((c) => c.id === draggingBend.connectorId);
      if (conn) {
        const { points, removed } = pruneAdjacentBendPoint(conn.points, draggingBend.pointIndex);
        if (removed) {
          const updatedConnectors = data.connectors.map((c) =>
            c.id === conn.id ? { ...c, points } : c
          );
          pushState({ ...data, connectors: updatedConnectors });
        } else {
          pushState(data);
        }
      }
      setDraggingBend(null);
    }
    setIsPanning(false);
  };

  const handlePortMouseDown = (
    e: React.MouseEvent,
    shapeId: string,
    portId: 'top' | 'right' | 'bottom' | 'left'
  ) => {
    e.stopPropagation();
    const shape = data.shapes.find((s) => s.id === shapeId);
    if (shape) {
      const portPos = getShapePort(shape, portId);
      setIsDrawingConnector({ shapeId, portId });
      setDragLine({ x1: portPos.x, y1: portPos.y, x2: portPos.x, y2: portPos.y });
    }
  };

  const handlePortMouseUp = (
    shapeId: string,
    portId: 'top' | 'right' | 'bottom' | 'left'
  ) => {
    if (isDrawingConnector && isDrawingConnector.shapeId !== shapeId) {
      const fromShape = data.shapes.find((s) => s.id === isDrawingConnector.shapeId);
      const toShape = data.shapes.find((s) => s.id === shapeId);

      if (fromShape && toShape) {
        const newConnector = createConnector(
          isDrawingConnector.shapeId,
          isDrawingConnector.portId,
          fromShape,
          shapeId,
          portId,
          toShape,
          connectorType
        );

        pushState({
          ...data,
          connectors: [...data.connectors, newConnector],
        });
      }
    }
    setIsDrawingConnector(null);
    setDragLine(null);
  };

  // Double-click/right-click to remove a bend point
  const handleBendPointDoubleClick = (e: React.MouseEvent, connId: string, idx: number) => {
    e.stopPropagation();
    e.preventDefault();
    const conn = data.connectors.find((c) => c.id === connId);
    if (conn) {
      const points = [...conn.points];
      points.splice(idx, 1);
      const updatedConnectors = data.connectors.map((c) =>
        c.id === connId ? { ...c, points } : c
      );
      pushState({ ...data, connectors: updatedConnectors });
    }
  };

  // Connector mouse hover for ghost handle
  const handleConnectorMouseMove = (e: React.MouseEvent, conn: FlowchartConnector) => {
    if (conn.type === 'straight') return;
    const coords = getSvgCoords(e);
    const best = closestPointOnPolyline(conn.points, coords);
    if (best && best.distance < 15) {
      setHoveredConnector({
        id: conn.id,
        point: best.point,
        segmentIndex: best.segmentIndex,
      });
    } else {
      setHoveredConnector(null);
    }
  };

  const handleConnectorMouseLeave = () => {
    setHoveredConnector(null);
  };

  // Add bend point on click
  const handleConnectorMouseDown = (e: React.MouseEvent, conn: FlowchartConnector) => {
    e.stopPropagation();
    setSelectedIds([conn.id]);

    if (conn.type === 'straight') return;

    if (hoveredConnector && hoveredConnector.id === conn.id) {
      const newPoints = [...conn.points];
      const snappedPoint = {
        x: Math.round(hoveredConnector.point.x / 10) * 10,
        y: Math.round(hoveredConnector.point.y / 10) * 10,
      };
      const insertIndex = hoveredConnector.segmentIndex + 1;
      newPoints.splice(insertIndex, 0, snappedPoint);

      const updatedConnectors = data.connectors.map((c) =>
        c.id === conn.id ? { ...c, points: newPoints } : c
      );
      setData({ ...data, connectors: updatedConnectors });

      setDraggingBend({
        connectorId: conn.id,
        pointIndex: insertIndex,
      });
      setHoveredConnector(null);
    }
  };

  // HTML5 Drop to add shapes from Palette
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('text/plain');
    if ((ALL_FLOWCHART_SHAPE_TYPES as readonly string[]).includes(type)) {
      const svg = svgRef.current;
      if (svg) {
        const pt = svg.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const svgP = pt.matrixTransform(svg.getScreenCTM()!.inverse());
        const x = Math.round((svgP.x - 60) / 10) * 10;
        const y = Math.round((svgP.y - 30) / 10) * 10;
        onAddShapeAt(type as FlowchartData['shapes'][number]['type'], x, y);
      }
    }
  };

  // Double-click shape to rename in place
  const handleShapeDoubleClick = (e: React.MouseEvent, shapeId: string) => {
    e.stopPropagation();
    setEditingShapeId(shapeId);
  };

  const handleUpdateShapeText = (id: string, text: string) => {
    const updated = data.shapes.map((s) => (s.id === id ? { ...s, text } : s));
    setData({ ...data, shapes: updated });
  };

  const handleTextEditBlur = () => {
    pushState(data);
    setEditingShapeId(null);
  };

  // Layout limits with zoom
  const calculatedMaxX = Math.max(800, ...data.shapes.map((s) => s.x + s.width + 150)) * zoom;
  const calculatedMaxY = Math.max(600, ...data.shapes.map((s) => s.y + s.height + 150)) * zoom;

  return {
    svgRef,
    viewportGroupRef,
    wrapperRef,
    draggingId,
    isPanning,
    hoveredShapeId,
    setHoveredShapeId,
    isDrawingConnector,
    draggingBend,
    setDraggingBend,
    hoveredConnector,
    zoom,
    dragLine,
    isConnecting,
    calculatedMaxX,
    calculatedMaxY,
    handleZoomIn,
    handleZoomOut,
    handleResetZoom,
    handleFitToView,
    handleMouseDown,
    handleContainerMouseDown,
    handleMouseMove,
    handleMouseUp,
    handlePortMouseDown,
    handlePortMouseUp,
    handleBendPointDoubleClick,
    handleConnectorMouseMove,
    handleConnectorMouseLeave,
    handleConnectorMouseDown,
    handleDrop,
    handleShapeDoubleClick,
    handleUpdateShapeText,
    handleTextEditBlur,
  };
}

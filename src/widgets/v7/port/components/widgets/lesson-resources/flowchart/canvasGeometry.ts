import { FlowchartData } from '../../../../types';
import { Point } from './utils/geometry';

export function getShapePort(
  shape: { x: number; y: number; width: number; height: number; type: string },
  portId: 'top' | 'right' | 'bottom' | 'left'
): Point {
  const { x, y, width, height, type } = shape;
  if (type === 'parallelogram') {
    switch (portId) {
      case 'top':
        return { x: x + width / 2 + 10, y };
      case 'right':
        return { x: x + width + 10, y: y + height / 2 };
      case 'bottom':
        return { x: x + width / 2 - 10, y: y + height };
      case 'left':
        return { x: x + 10, y: y + height / 2 };
    }
  }
  if (type === 'diamond') {
    switch (portId) {
      case 'top':
        return { x: x + width / 2, y };
      case 'right':
        return { x: x + width, y: y + height / 2 };
      case 'bottom':
        return { x: x + width / 2, y: y + height };
      case 'left':
        return { x: x, y: y + height / 2 };
    }
  }
  switch (portId) {
    case 'top':
      return { x: x + width / 2, y };
    case 'right':
      return { x: x + width, y: y + height / 2 };
    case 'bottom':
      return { x: x + width / 2, y: y + height };
    case 'left':
      return { x: x, y: y + height / 2 };
  }
}

export const updateConnectorPoints = (
  shapeId: string,
  x: number,
  y: number,
  width: number,
  height: number,
  currentData: FlowchartData
) => {
  return currentData.connectors.map((conn) => {
    let updatedPoints = [...conn.points];
    const tempShape = {
      x,
      y,
      width,
      height,
      type: currentData.shapes.find((s) => s.id === shapeId)?.type || 'rectangle',
    };

    if (conn.fromNodeId === shapeId) {
      const port = conn.fromPort || 'bottom';
      updatedPoints[0] = getShapePort(tempShape, port);
    }
    if (conn.toNodeId === shapeId) {
      const port = conn.toPort || 'top';
      updatedPoints[updatedPoints.length - 1] = getShapePort(tempShape, port);
    }
    return { ...conn, points: updatedPoints };
  });
};

// Build path visual rendering
export const getConnectorPath = (
  conn: FlowchartData['connectors'][0],
  type: 'straight' | 'curve' | 'angular',
  shapes: FlowchartData['shapes']
) => {
  let points = [...conn.points];
  const fromShape = shapes.find((s) => s.id === conn.fromNodeId);
  const toShape = shapes.find((s) => s.id === conn.toNodeId);

  if (fromShape) {
    points[0] = getShapePort(fromShape, conn.fromPort || 'bottom');
  }
  if (toShape) {
    points[points.length - 1] = getShapePort(toShape, conn.toPort || 'top');
  }

  if (points.length < 2) return '';

  if (type === 'straight') {
    return `M ${points[0].x} ${points[0].y} L ${points[points.length - 1].x} ${
      points[points.length - 1].y
    }`;
  }

  if (type === 'angular') {
    return `M ${points[0].x} ${points[0].y} ` + points.slice(1).map((p) => `L ${p.x} ${p.y}`).join(' ');
  }

  // Curve rendering
  if (points.length === 2) {
    const p0 = points[0];
    const p1 = points[1];
    const cp1x = p0.x + (p1.x - p0.x) / 2;
    const cp1y = p0.y;
    const cp2x = p0.x + (p1.x - p0.x) / 2;
    const cp2y = p1.y;
    return `M ${p0.x} ${p0.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p1.x} ${p1.y}`;
  }

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const prev = points[i - 1] || p0;
    const next = points[i + 2] || p1;

    const cp1x = p0.x + (p1.x - prev.x) / 6;
    const cp1y = p0.y + (p1.y - prev.y) / 6;
    const cp2x = p1.x - (next.x - p0.x) / 6;
    const cp2y = p1.y - (next.y - p0.y) / 6;

    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p1.x} ${p1.y}`;
  }
  return d;
};

type PortId = 'top' | 'right' | 'bottom' | 'left';
type PortShape = { x: number; y: number; width: number; height: number; type: string };

export function findClosestPort(shape: PortShape, coords: Point): PortId {
  const ports: PortId[] = ['top', 'right', 'bottom', 'left'];
  let closestPort = ports[0];
  let minDist = Infinity;
  for (const port of ports) {
    const pos = getShapePort(shape, port);
    const dist = Math.hypot(coords.x - pos.x, coords.y - pos.y);
    if (dist < minDist) {
      minDist = dist;
      closestPort = port;
    }
  }
  return closestPort;
}

export function createConnector(
  fromNodeId: string,
  fromPort: PortId,
  fromShape: PortShape,
  toNodeId: string,
  toPort: PortId,
  toShape: PortShape,
  type: 'straight' | 'curve' | 'angular'
) {
  return {
    id: `conn-${Date.now()}`,
    fromNodeId,
    toNodeId,
    fromPort,
    toPort,
    points: [getShapePort(fromShape, fromPort), getShapePort(toShape, toPort)],
    type,
    color: '#ffffff',
  };
}

export function pruneAdjacentBendPoint(points: Point[], idx: number): { points: Point[]; removed: boolean } {
  const current = points[idx];
  const prev = points[idx - 1];
  const next = points[idx + 1];
  let shouldRemove = false;
  if (prev && Math.hypot(current.x - prev.x, current.y - prev.y) < 15) {
    shouldRemove = true;
  } else if (next && Math.hypot(current.x - next.x, current.y - next.y) < 15) {
    shouldRemove = true;
  }
  if (shouldRemove) {
    const newPoints = [...points];
    newPoints.splice(idx, 1);
    return { points: newPoints, removed: true };
  }
  return { points, removed: false };
}

export const getMidpoint = (points: Point[]) => {
  if (points.length < 2) return { x: 0, y: 0 };
  if (points.length % 2 === 0) {
    const i = points.length / 2 - 1;
    const j = i + 1;
    return { x: (points[i].x + points[j].x) / 2, y: (points[i].y + points[j].y) / 2 };
  } else {
    const i = Math.floor(points.length / 2);
    return points[i];
  }
};

export interface Point { x: number; y: number; }

export function closestPointOnPolyline(points: Point[], cursor: Point) {
  let best = null;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1];
    const abx = b.x - a.x, aby = b.y - a.y;
    const lenSq = abx * abx + aby * aby || 1;
    let t = ((cursor.x - a.x) * abx + (cursor.y - a.y) * aby) / lenSq;
    t = Math.max(0, Math.min(1, t));
    const point = { x: a.x + abx * t, y: a.y + aby * t };
    const distance = Math.hypot(cursor.x - point.x, cursor.y - point.y);
    if (!best || distance < best.distance) best = { point, segmentIndex: i, t, distance };
  }
  return best;
}

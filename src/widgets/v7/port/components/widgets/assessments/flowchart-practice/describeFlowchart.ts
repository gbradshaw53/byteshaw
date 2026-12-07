/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FlowchartData } from '../../../../types';

const TYPE_LABELS: Record<string, string> = {
  start: 'Start',
  stop: 'Stop',
  rectangle: 'Action',
  diamond: 'Decision',
  parallelogram: 'Input/Output',
};

/**
 * Serializes a flowchart's shapes + connectors into a short, numbered text
 * description ("1. [Decision] number > 0?", "1 -> 2", ...) rather than raw
 * pixel geometry. Both the canonical answer and a student's attempt get
 * reduced to this same format before being sent to the AI grader — it's
 * the flowchart's LOGIC that's being compared, not where anything happens
 * to sit on the canvas.
 *
 * Shapes are numbered by BFS traversal from the Start shape, following
 * connectors in the order a student would actually walk the flow — NOT by
 * data.shapes' raw array order, which is just whatever order the shapes
 * happened to be CREATED in on the canvas. A student very commonly adds
 * shapes out of sequence (drops the two branch outcomes on the canvas
 * before going back to add the decision between them, tidies up an
 * end-of-chain "Stop" they'd forgotten, etc.) — numbering by creation order
 * handed the AI a description where "1, 2, 3..." didn't correspond to the
 * flow at all, on top of the same canonical answer always being generated
 * in true reading order. Any shape the traversal never reaches (genuinely
 * disconnected from the Start) is still listed, appended at the end and
 * flagged, since "drew a shape but never wired it into the flow" is itself
 * meaningful information for the grader.
 */
export function describeFlowchart(data: FlowchartData | undefined | null): string {
  if (!data || !data.shapes || data.shapes.length === 0) return '';

  const outgoingByFrom = new Map<string, { toId: string; label?: string }[]>();
  (data.connectors || []).forEach((c) => {
    if (!outgoingByFrom.has(c.fromNodeId)) outgoingByFrom.set(c.fromNodeId, []);
    outgoingByFrom.get(c.fromNodeId)!.push({ toId: c.toNodeId, label: c.label });
  });

  const shapeById = new Map(data.shapes.map((s) => [s.id, s]));
  const startShape = data.shapes.find((s) => s.type === 'start');
  const visited = new Set<string>();
  const orderedIds: string[] = [];

  const queue: string[] = startShape ? [startShape.id] : [];
  while (queue.length > 0) {
    const id = queue.shift()!;
    if (visited.has(id) || !shapeById.has(id)) continue;
    visited.add(id);
    orderedIds.push(id);
    (outgoingByFrom.get(id) || []).forEach((edge) => { if (!visited.has(edge.toId)) queue.push(edge.toId); });
  }
  // Anything the traversal never reached — no Start shape at all, or a
  // shape genuinely disconnected from it — still gets listed, in its
  // original order, after everything reachable from Start.
  data.shapes.forEach((s) => { if (!visited.has(s.id)) orderedIds.push(s.id); });

  const indexById = new Map(orderedIds.map((id, i) => [id, i + 1]));
  const shapeLines = orderedIds.map((id, i) => {
    const s = shapeById.get(id)!;
    const note = visited.has(id) ? '' : ' (not connected to Start)';
    return `${i + 1}. [${TYPE_LABELS[s.type] || s.type}] ${s.text?.trim() || '(untitled)'}${note}`;
  });

  const connectorLines = (data.connectors || [])
    .map((c) => {
      const fromIdx = indexById.get(c.fromNodeId);
      const toIdx = indexById.get(c.toNodeId);
      if (!fromIdx || !toIdx) return null;
      return `${fromIdx} -> ${toIdx}${c.label ? ` (${c.label})` : ''}`;
    })
    .filter((line): line is string => !!line);

  return [
    'Shapes (numbered in flow order, following the connections from Start — NOT necessarily the order they were drawn):',
    ...shapeLines,
    '',
    'Connections:',
    ...(connectorLines.length ? connectorLines : ['(none)']),
  ].join('\n');
}

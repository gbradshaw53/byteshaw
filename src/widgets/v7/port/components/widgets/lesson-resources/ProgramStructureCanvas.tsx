/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Trash2, GripVertical } from 'lucide-react';
import { BOX_WIDTH, BOX_HEIGHT, GAP_Y, ScLayoutPosition, ScNode } from './programStructureTypes';

export const NODE_DRAG_TYPE = 'application/x-sc-node';
export const PRESET_DRAG_TYPE = 'application/x-sc-preset';

interface ProgramStructureCanvasProps {
  root: ScNode;
  flatNodes: { node: ScNode; pos: ScLayoutPosition }[];
  layoutWidth: number;
  layoutHeight: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onUpdateNode: (id: string, updater: (n: ScNode) => ScNode) => void;
  onRemoveNode: (id: string) => void;
  onMoveNode: (nodeId: string, newParentId: string) => void;
  onInsertPreset: (presetKey: string, parentId: string) => void;
  containerRef: React.RefObject<HTMLDivElement>;
}

const PADDING = 24;

/** The structure chart's actual drawing surface — every module box is
 * absolutely positioned at its already-computed layout coordinate (see
 * layoutTree in programStructureTypes.ts; there's no free dragging of
 * position here, only re-parenting), with a plain SVG elbow connector
 * drawn from each module down to each module it calls. Split out of
 * ProgramStructureBlock.tsx from the start (this project's 500-line
 * convention) since it's a naturally self-contained piece. */
export function ProgramStructureCanvas({
  root, flatNodes, layoutWidth, layoutHeight, selectedId, onSelect,
  onUpdateNode, onRemoveNode, onMoveNode, onInsertPreset, containerRef,
}: ProgramStructureCanvasProps) {
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const connectors = flatNodes.flatMap(({ node, pos }) => {
    if (node.children.length === 0) return [];
    const midY = pos.y + BOX_HEIGHT + GAP_Y / 2;
    const x1 = pos.x + BOX_WIDTH / 2 + PADDING;
    const y1 = pos.y + BOX_HEIGHT + PADDING;
    return node.children.map((child) => {
      const childPos = flatNodes.find((f) => f.node.id === child.id)?.pos;
      if (!childPos) return null;
      const x2 = childPos.x + BOX_WIDTH / 2 + PADDING;
      const y2 = childPos.y + PADDING;
      return (
        <path
          key={`${node.id}-${child.id}`}
          d={`M ${x1} ${y1} L ${x1} ${midY + PADDING} L ${x2} ${midY + PADDING} L ${x2} ${y2}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-slate-400 dark:text-slate-500"
        />
      );
    });
  });

  return (
    <div
      ref={containerRef}
      className="relative overflow-auto rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-[radial-gradient(circle,#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(circle,#334155_1px,transparent_1px)] [background-size:20px_20px]"
      style={{ minHeight: 320 }}
    >
      <div className="relative" style={{ width: layoutWidth + PADDING * 2, height: layoutHeight + PADDING * 2 }}>
        <svg className="absolute inset-0 pointer-events-none" width={layoutWidth + PADDING * 2} height={layoutHeight + PADDING * 2}>
          {connectors}
        </svg>

        {flatNodes.map(({ node, pos }) => {
          const isRoot = node.id === root.id;
          const isSelected = node.id === selectedId;
          const isDragOver = node.id === dragOverId;
          return (
            <div
              key={node.id}
              onClick={() => onSelect(node.id)}
              onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = e.dataTransfer.types.includes(NODE_DRAG_TYPE) ? 'move' : 'copy'; setDragOverId(node.id); }}
              onDragLeave={() => setDragOverId((prev) => (prev === node.id ? null : prev))}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverId(null);
                const presetKey = e.dataTransfer.getData(PRESET_DRAG_TYPE);
                const draggedNodeId = e.dataTransfer.getData(NODE_DRAG_TYPE);
                if (presetKey) onInsertPreset(presetKey, node.id);
                else if (draggedNodeId) onMoveNode(draggedNodeId, node.id);
              }}
              className={`absolute flex items-center gap-0.5 rounded-lg border-2 bg-white dark:bg-slate-900 pl-1 pr-2 shadow-sm transition-colors ${
                isDragOver ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                : isSelected ? 'border-indigo-500'
                : 'border-slate-700 dark:border-slate-500'
              }`}
              style={{ left: pos.x + PADDING, top: pos.y + PADDING, width: BOX_WIDTH, height: BOX_HEIGHT }}
              title={isRoot ? 'The top-level module — drag another module or preset onto this box to attach it below that module' : 'Drag the grip to move this module onto another box; drag a preset/module here to attach a new one below it'}
            >
              {/* A dedicated drag handle, NOT the whole box — the box also
                  contains a text input filling most of its width, and a
                  draggable ancestor around a text input loses the drag
                  gesture to the browser's own "select this text" behavior
                  the moment the mouse comes down inside it. Only this
                  handle is draggable; the box itself stays a DROP target
                  (for presets and for other modules being moved onto it). */}
              <span
                draggable
                onDragStart={(e) => { e.dataTransfer.setData(NODE_DRAG_TYPE, node.id); e.dataTransfer.effectAllowed = 'move'; }}
                onClick={(e) => e.stopPropagation()}
                className="text-slate-300 dark:text-slate-600 hover:text-slate-500 dark:hover:text-slate-400 cursor-grab active:cursor-grabbing shrink-0"
                title="Drag to move this module"
              >
                <GripVertical className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                value={node.label}
                onChange={(e) => onUpdateNode(node.id, (n) => ({ ...n, label: e.target.value }))}
                onClick={(e) => e.stopPropagation()}
                className="flex-1 min-w-0 bg-transparent text-xs font-bold text-center text-slate-800 dark:text-slate-100 focus:outline-none"
              />
              {!isRoot && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onRemoveNode(node.id); }}
                  className="text-slate-300 dark:text-slate-600 hover:text-rose-500 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

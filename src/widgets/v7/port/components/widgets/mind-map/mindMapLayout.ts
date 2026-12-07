/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MindMapNodeItem } from '../../../types';

export interface CalculatedNodePosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function buildNodeTree(nodes: MindMapNodeItem[]) {
  const root = nodes.find(n => !n.parentId) || nodes[0];
  const childrenMap = new Map<string, MindMapNodeItem[]>();

  nodes.forEach(n => {
    if (n.parentId) {
      const list = childrenMap.get(n.parentId) || [];
      list.push(n);
      childrenMap.set(n.parentId, list);
    }
  });

  return { root, childrenMap };
}

/**
 * Returns smooth cubic Bézier SVG curve path between parent node and child node.
 */
export function generateBranchPath(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  lineStyle: 'curved' | 'straight' | 'orthogonal' | 'rounded' = 'curved'
): string {
  if (lineStyle === 'straight') {
    return `M ${startX} ${startY} L ${endX} ${endY}`;
  }

  if (lineStyle === 'orthogonal') {
    const midX = (startX + endX) / 2;
    return `M ${startX} ${startY} H ${midX} V ${endY} H ${endX}`;
  }

  // Smooth horizontal S-curve (standard mindmap branch)
  const dx = endX - startX;
  const dy = endY - startY;
  const isHorizontal = Math.abs(dx) >= Math.abs(dy);

  if (isHorizontal) {
    const cp1x = startX + dx * 0.5;
    const cp1y = startY;
    const cp2x = startX + dx * 0.5;
    const cp2y = endY;
    return `M ${startX} ${startY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${endX} ${endY}`;
  } else {
    const cp1x = startX;
    const cp1y = startY + dy * 0.5;
    const cp2x = endX;
    const cp2y = startY + dy * 0.5;
    return `M ${startX} ${startY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${endX} ${endY}`;
  }
}

/**
 * Automatically calculates organic left/right branching positions for nodes
 * that do not have manual coordinates set.
 */
export function autoLayoutMindMap(nodes: MindMapNodeItem[]): Record<string, { x: number; y: number }> {
  const positions: Record<string, { x: number; y: number }> = {};
  if (!nodes || nodes.length === 0) return positions;

  const root = nodes.find(n => !n.parentId) || nodes[0];
  positions[root.id] = { x: root.x ?? 0, y: root.y ?? 0 };

  const directChildren = nodes.filter(n => n.parentId === root.id);
  if (directChildren.length === 0) return positions;

  // Split direct children into right and left branches
  const rightChildren: MindMapNodeItem[] = [];
  const leftChildren: MindMapNodeItem[] = [];

  directChildren.forEach((child, idx) => {
    if (child.side === 'left') {
      leftChildren.push(child);
    } else if (child.side === 'right') {
      rightChildren.push(child);
    } else {
      // Balance evenly
      if (idx % 2 === 0) rightChildren.push(child);
      else leftChildren.push(child);
    }
  });

  const layoutBranch = (branchNodes: MindMapNodeItem[], direction: 1 | -1) => {
    const total = branchNodes.length;
    const verticalSpread = Math.max(90, 360 / Math.max(1, total));
    const startY = -((total - 1) * verticalSpread) / 2;

    branchNodes.forEach((node, idx) => {
      const nodeX = node.x ?? direction * 240;
      const nodeY = node.y ?? startY + idx * verticalSpread;
      positions[node.id] = { x: nodeX, y: nodeY };

      // Layout sub-children recursively
      const layoutSubChildren = (parentId: string, parentX: number, parentY: number, level: number) => {
        const subChildren = nodes.filter(n => n.parentId === parentId);
        if (subChildren.length === 0) return;

        const subSpread = 60;
        const subStartY = parentY - ((subChildren.length - 1) * subSpread) / 2;

        subChildren.forEach((sub, subIdx) => {
          const subX = sub.x ?? parentX + direction * 200;
          const subY = sub.y ?? subStartY + subIdx * subSpread;
          positions[sub.id] = { x: subX, y: subY };
          layoutSubChildren(sub.id, subX, subY, level + 1);
        });
      };

      layoutSubChildren(node.id, nodeX, nodeY, 1);
    });
  };

  layoutBranch(rightChildren, 1);
  layoutBranch(leftChildren, -1);

  return positions;
}

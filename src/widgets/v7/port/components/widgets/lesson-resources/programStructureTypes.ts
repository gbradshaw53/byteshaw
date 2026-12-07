/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { safeLocalStorageGet } from '../../../utils/safeStorage';
import { getAuthInstance, getFreshIdToken } from '../../../utils/firebaseClient';

// Top-down structure chart model — a plain TREE (a main program/module at
// the top, calling subroutines/modules below it, which can call their own
// further down), unlike OO Class Designer's free-form connector graph.
// Because it's a strict tree with fixed-size boxes, layout is entirely
// auto-computed (see layoutTree below) — no free dragging of positions is
// needed, which also sidesteps the fiddly measure-the-DOM approach that
// graph has to use.
export interface ScNode {
  id: string;
  label: string;
  children: ScNode[];
}

export const BOX_WIDTH = 150;
export const BOX_HEIGHT = 44;
export const GAP_X = 28;
export const GAP_Y = 56;

export const newId = () => `mod-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function makeRoot(): ScNode {
  return { id: newId(), label: 'Main Program', children: [] };
}

// --- Presets — common structure-chart shapes, "attached" onto whichever
// module box a preset is dropped on (or the currently-selected module, for
// the click-to-add fallback), matching the "common patterns" scope agreed
// for this widget rather than full worked example programs. ---
export interface ScPreset {
  key: string;
  label: string;
  hint: string;
  build: () => ScNode[];
}

export const PRESETS: ScPreset[] = [
  { key: 'module', label: 'Module', hint: 'A single subroutine/module called by this one', build: () => [{ id: newId(), label: 'NewModule', children: [] }] },
  {
    key: 'ipo', label: 'Input / Process / Output', hint: 'The classic three-part breakdown of a program',
    build: () => [
      { id: newId(), label: 'Input', children: [] },
      { id: newId(), label: 'Process', children: [] },
      { id: newId(), label: 'Output', children: [] },
    ],
  },
  {
    key: 'two-subs', label: 'Two Subroutines', hint: 'Two modules called side by side',
    build: () => [
      { id: newId(), label: 'ModuleA', children: [] },
      { id: newId(), label: 'ModuleB', children: [] },
    ],
  },
];

// --- Tree helpers — every mutation returns a NEW tree (never mutates in
// place), matching this app's usual React-state-update conventions. ---

export function findNode(node: ScNode, targetId: string): ScNode | null {
  if (node.id === targetId) return node;
  for (const child of node.children) {
    const found = findNode(child, targetId);
    if (found) return found;
  }
  return null;
}

function findParentId(node: ScNode, targetId: string): string | null {
  for (const child of node.children) {
    if (child.id === targetId) return node.id;
    const found = findParentId(child, targetId);
    if (found) return found;
  }
  return null;
}

export function addChildren(root: ScNode, parentId: string, toAdd: ScNode[]): ScNode {
  if (root.id === parentId) return { ...root, children: [...root.children, ...toAdd] };
  return { ...root, children: root.children.map((c) => addChildren(c, parentId, toAdd)) };
}

export function removeNode(root: ScNode, targetId: string): ScNode {
  return { ...root, children: root.children.filter((c) => c.id !== targetId).map((c) => removeNode(c, targetId)) };
}

export function updateNode(root: ScNode, targetId: string, updater: (n: ScNode) => ScNode): ScNode {
  if (root.id === targetId) return updater(root);
  return { ...root, children: root.children.map((c) => updateNode(c, targetId, updater)) };
}

/** Re-parents an existing module under a new parent (drag a box onto
 * another box) — removing it from wherever it currently lives first, so
 * it's never duplicated. A no-op if either id can't be found, the target
 * IS the node itself, is already its parent, or is one of its own
 * descendants (which would create a cycle). */
export function moveNode(root: ScNode, nodeId: string, newParentId: string): ScNode {
  if (nodeId === newParentId) return root;
  const moving = findNode(root, nodeId);
  if (!moving) return root;
  if (findNode(moving, newParentId)) return root; // would create a cycle
  if (findParentId(root, nodeId) === newParentId) return root; // already there
  const withoutNode = removeNode(root, nodeId);
  if (!findNode(withoutNode, newParentId)) return root;
  return addChildren(withoutNode, newParentId, [moving]);
}

export interface ScLayoutPosition { x: number; y: number; }

/** Simple, deterministic top-down tree layout: leaves are placed left to
 * right in visiting order, and every parent is centered above the span of
 * its own children — the standard "org chart" arrangement. Fixed box size
 * means this can run purely off the tree shape, with no DOM measurement
 * needed (unlike OO Class Designer's free-form graph, which has to measure
 * actual rendered box positions). */
export function layoutTree(root: ScNode): { positions: Record<string, ScLayoutPosition>; width: number; height: number } {
  const positions: Record<string, ScLayoutPosition> = {};
  let nextX = 0;
  let maxDepth = 0;

  const place = (node: ScNode, depth: number): number => {
    maxDepth = Math.max(maxDepth, depth);
    if (node.children.length === 0) {
      const x = nextX;
      nextX += BOX_WIDTH + GAP_X;
      positions[node.id] = { x, y: depth * (BOX_HEIGHT + GAP_Y) };
      return x + BOX_WIDTH / 2;
    }
    const childCenters = node.children.map((child) => place(child, depth + 1));
    const center = (childCenters[0] + childCenters[childCenters.length - 1]) / 2;
    positions[node.id] = { x: center - BOX_WIDTH / 2, y: depth * (BOX_HEIGHT + GAP_Y) };
    return center;
  };

  place(root, 0);
  return { positions, width: Math.max(BOX_WIDTH, nextX - GAP_X), height: (maxDepth + 1) * (BOX_HEIGHT + GAP_Y) - GAP_Y };
}

/** Every node, flattened depth-first, paired with its already-computed
 * layout position — what the renderer actually iterates over, rather than
 * recursing through JSX (layout is computed once, up front, over the whole
 * tree shape; rendering is then just "draw a box at each of these
 * positions, plus a line from each node to each of its children"). */
export function flattenWithPositions(root: ScNode, positions: Record<string, ScLayoutPosition>): { node: ScNode; pos: ScLayoutPosition }[] {
  const out: { node: ScNode; pos: ScLayoutPosition }[] = [];
  const visit = (node: ScNode) => {
    out.push({ node, pos: positions[node.id] });
    node.children.forEach(visit);
  };
  visit(root);
  return out;
}

export function storageKey(blockId: string) {
  return `program-structure-${blockId}`;
}

export function loadState(blockId: string): ScNode {
  try {
    const saved = safeLocalStorageGet(storageKey(blockId));
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.children) && typeof parsed.label === 'string') return parsed as ScNode;
    }
  } catch { /* ignore malformed saved state */ }
  return makeRoot();
}

function countModules(node: ScNode): number {
  return 1 + node.children.reduce((sum, c) => sum + countModules(c), 0);
}

// Same best-effort, fire-and-forget summary sync OoClassDesignerBlock.tsx
// uses — the diagram itself stays entirely in this browser's localStorage;
// this just lets a teacher see, from their Student Profile panel in
// Markbook, THAT a given student has saved a diagram here.
export async function syncStructureSummaryToServer(blockId: string, title: string, root: ScNode): Promise<void> {
  try {
    const uid = getAuthInstance().currentUser?.uid;
    if (!uid) return;
    const token = await getFreshIdToken();
    if (!token) return;
    await fetch(`/api/students/${uid}/program-structure/${blockId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title, nodeCount: countModules(root) }),
    });
  } catch (err) {
    console.error('[ProgramStructure] Failed to sync progress summary to server:', err);
  }
}

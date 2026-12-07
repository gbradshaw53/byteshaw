/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { safeLocalStorageGet } from '../../../utils/safeStorage';
import { getAuthInstance, getFreshIdToken } from '../../../utils/firebaseClient';

export const BOX_WIDTH = 224; // matches the w-56 class box width in OoClassDesignerBlock.tsx
export const DEFAULT_BOX_HEIGHT_GUESS = 260; // used only for a class not yet measured (just added, or canvas-height fallback)

export type Visibility = '+' | '-' | '#';
export type RelType = 'inheritance' | 'realization' | 'composition' | 'aggregation' | 'association';

export interface OoAttribute { id: string; visibility: Visibility; name: string; type: string; }
export interface OoMethod { id: string; visibility: Visibility; name: string; params: string; returnType: string; }
export interface OoClass { id: string; name: string; isAbstract?: boolean; x: number; y: number; attributes: OoAttribute[]; methods: OoMethod[]; }
export interface OoRelationship { id: string; fromId: string; toId: string; type: RelType; label?: string; }
export interface OoDesignState { classes: OoClass[]; relationships: OoRelationship[]; }

export const VISIBILITY_LABEL: Record<Visibility, string> = {
  '+': 'Public — accessible from anywhere',
  '-': 'Private — only accessible within this class',
  '#': 'Protected — accessible within this class and its subclasses',
};

export const REL_META: Record<RelType, { label: string; symbol: string; hint: string }> = {
  inheritance: { label: 'Inheritance ("is-a")', symbol: '▷—', hint: 'Child extends/inherits from Parent' },
  realization: { label: 'Realization (implements)', symbol: '▷- -', hint: 'Class implements an interface' },
  composition: { label: 'Composition ("owns, part dies with whole")', symbol: '◆—', hint: 'Whole owns Part; Part cannot exist without Whole' },
  aggregation: { label: 'Aggregation ("has-a, but independent")', symbol: '◇—', hint: 'Whole has Part; Part can exist independently' },
  association: { label: 'Association (uses/knows about)', symbol: '——', hint: 'One class references or uses another' },
};

export const newId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

// A loose starting grid (3 per row) purely so a freshly-added class doesn't
// land exactly on top of the last one — it's fully free to drag anywhere
// from there.
export function startingPosition(index: number): { x: number; y: number } {
  const col = index % 3;
  const row = Math.floor(index / 3);
  return { x: 24 + col * (BOX_WIDTH + 32), y: 24 + row * (DEFAULT_BOX_HEIGHT_GUESS + 20) };
}

export function makeEmptyClass(name: string, index: number): OoClass {
  return { id: newId('cls'), name, ...startingPosition(index), attributes: [], methods: [] };
}

export function storageKey(blockId: string) {
  return `oo-class-design-${blockId}`;
}

export function loadState(blockId: string): OoDesignState {
  try {
    const saved = safeLocalStorageGet(storageKey(blockId));
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed?.classes)) {
        // A design saved before free positioning existed has no x/y at all
        // — backfill with the same starting grid rather than stacking every
        // class at (0, 0).
        const classes: OoClass[] = parsed.classes.map((c: any, i: number) => ({
          ...c,
          x: typeof c.x === 'number' ? c.x : startingPosition(i).x,
          y: typeof c.y === 'number' ? c.y : startingPosition(i).y,
        }));
        return { classes, relationships: parsed.relationships || [] };
      }
    }
  } catch { /* ignore malformed saved state */ }
  return { classes: [], relationships: [] };
}

/** Clips a line from a box's center outward in the direction of (dx, dy) to
 * where it crosses the box's own edge, so connector lines start/end at a
 * class box's border rather than being drawn straight through its middle. */
export function clipToBoxEdge(cx: number, cy: number, halfW: number, halfH: number, dx: number, dy: number): { x: number; y: number } {
  if (dx === 0 && dy === 0) return { x: cx, y: cy };
  const scaleX = dx !== 0 ? halfW / Math.abs(dx) : Infinity;
  const scaleY = dy !== 0 ? halfH / Math.abs(dy) : Infinity;
  const scale = Math.min(scaleX, scaleY);
  return { x: cx + dx * scale, y: cy + dy * scale };
}

// Best-effort, fire-and-forget summary sync — the design itself still lives
// (and auto-saves) entirely in this browser's localStorage, same as before;
// this just lets a teacher see, from their Student Profile panel in
// Markbook, THAT a given student has saved a design here and roughly how
// big it is, since a teacher's own browser obviously has no access to a
// student's localStorage. Never blocks or gates the local Save button —
// a failure here (offline, not signed in as a real student account, etc.)
// is silently swallowed.
export async function syncDesignSummaryToServer(blockId: string, title: string, state: OoDesignState): Promise<void> {
  try {
    const uid = getAuthInstance().currentUser?.uid;
    if (!uid) return;
    const token = await getFreshIdToken();
    if (!token) return;
    await fetch(`/api/students/${uid}/oo-class-design/${blockId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title, classCount: state.classes.length, relationshipCount: state.relationships.length }),
    });
  } catch (err) {
    console.error('[OoClassDesigner] Failed to sync progress summary to server:', err);
  }
}

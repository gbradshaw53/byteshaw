/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { toJpeg, toBlob } from 'html-to-image';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../utils/safeStorage';
import {
  BOX_WIDTH, DEFAULT_BOX_HEIGHT_GUESS, OoClass, OoDesignState, OoRelationship,
  clipToBoxEdge, loadState, makeEmptyClass, newId, storageKey, syncDesignSummaryToServer,
} from './ooClassDesignerTypes';
import { appConfirm } from '../../../utils/appDialog';

interface UseOoClassDesignerStateParams {
  blockId: string;
  title: string;
}

/**
 * All state/handlers for the OO Class Designer — design data (classes,
 * relationships), explicit Save/Load checkpoints (plus the best-effort
 * server summary sync for the teacher's Student Profile panel), connector
 * line geometry, free-drag positioning, and image export. Split out of
 * OoClassDesignerBlock.tsx (which was over the project's 500-line
 * convention) since none of it is JSX — the component consumes this hook
 * and just renders.
 */
export function useOoClassDesignerState({ blockId, title }: UseOoClassDesignerStateParams) {
  const [design, setDesign] = useState<OoDesignState>(() => loadState(blockId));
  useEffect(() => {
    setDesign(loadState(blockId));
  }, [blockId]);

  const save = useCallback((next: OoDesignState) => {
    setDesign(next);
    safeLocalStorageSet(storageKey(blockId), JSON.stringify(next));
  }, [blockId]);

  // Explicit checkpoint/restore — every edit already auto-saves to this
  // device as it happens, but a student clicking a visible "Save" button
  // (and seeing it confirm) is a different, worthwhile guarantee from an
  // invisible background write, same reasoning as the Flowchart Practice
  // widget's own Save/Load pair. "Save" is also the moment a summary gets
  // pushed to the server for the teacher's Student Profile panel to read.
  const [saveLoadStatus, setSaveLoadStatus] = useState<'idle' | 'saved' | 'loaded' | 'nothing-to-load'>('idle');

  const handleSaveNow = () => {
    safeLocalStorageSet(storageKey(blockId), JSON.stringify(design));
    setSaveLoadStatus('saved');
    void syncDesignSummaryToServer(blockId, title, design);
    setTimeout(() => setSaveLoadStatus('idle'), 2000);
  };

  const handleLoadSaved = async () => {
    const saved = safeLocalStorageGet(storageKey(blockId));
    if (!saved) {
      setSaveLoadStatus('nothing-to-load');
      setTimeout(() => setSaveLoadStatus('idle'), 2000);
      return;
    }
    if ((design.classes.length > 0 || design.relationships.length > 0) && !(await appConfirm('Load your last save? This will replace what you currently have on the canvas.'))) {
      return;
    }
    setDesign(loadState(blockId));
    setSaveLoadStatus('loaded');
    setTimeout(() => setSaveLoadStatus('idle'), 2000);
  };

  const updateClass = (classId: string, updater: (c: OoClass) => OoClass) => {
    save({ ...design, classes: design.classes.map((c) => (c.id === classId ? updater(c) : c)) });
  };

  const addClass = () => {
    save({ ...design, classes: [...design.classes, makeEmptyClass(`NewClass${design.classes.length + 1}`, design.classes.length)] });
  };

  const removeClass = (classId: string) => {
    save({
      classes: design.classes.filter((c) => c.id !== classId),
      relationships: design.relationships.filter((r) => r.fromId !== classId && r.toId !== classId),
    });
  };

  const addRelationship = () => {
    if (design.classes.length < 2) return;
    const [a, b] = design.classes;
    save({
      ...design,
      relationships: [...design.relationships, { id: newId('rel'), fromId: a.id, toId: b.id, type: 'association' }],
    });
  };

  const updateRelationship = (relId: string, updates: Partial<OoRelationship>) => {
    save({ ...design, relationships: design.relationships.map((r) => (r.id === relId ? { ...r, ...updates } : r)) });
  };

  const removeRelationship = (relId: string) => {
    save({ ...design, relationships: design.relationships.filter((r) => r.id !== relId) });
  };

  const clearAll = async () => {
    if (!(await appConfirm('Clear this whole class design? This cannot be undone.'))) return;
    save({ classes: [], relationships: [] });
  };

  // --- Connector line geometry -----------------------------------------
  const containerRef = useRef<HTMLDivElement>(null);
  const boxRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const [anchors, setAnchors] = useState<Record<string, { cx: number; cy: number; hw: number; hh: number }>>({});

  const recomputeAnchors = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    const next: Record<string, { cx: number; cy: number; hw: number; hh: number }> = {};
    boxRefs.current.forEach((el, id) => {
      const r = el.getBoundingClientRect();
      next[id] = {
        cx: r.left - containerRect.left + r.width / 2,
        cy: r.top - containerRect.top + r.height / 2,
        hw: r.width / 2,
        hh: r.height / 2,
      };
    });
    setAnchors(next);
  }, []);

  useLayoutEffect(() => {
    recomputeAnchors();
  }, [design.classes, recomputeAnchors]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => recomputeAnchors());
    ro.observe(container);
    boxRefs.current.forEach((el) => ro.observe(el));
    window.addEventListener('resize', recomputeAnchors);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', recomputeAnchors);
    };
  }, [design.classes, recomputeAnchors]);

  const lines = useMemo(() => {
    // Two relationships between the SAME pair of classes both compute their
    // line from those two classes' box centers — with no offset, a second
    // (or third) relationship between an already-linked pair drew exactly
    // on top of the first one, start point and end point identical. It
    // wasn't blocked or missing from the data (see the Relationships list
    // below, which showed every one of them just fine) — it was just
    // invisible, hidden directly behind the line already there, which read
    // as "the app won't let me add more than one relationship". Fanning
    // each pair's relationships out into parallel lines, offset
    // perpendicular to the connection, makes every one of them visible.
    const pairTotals: Record<string, number> = {};
    design.relationships.forEach((rel) => {
      const key = [rel.fromId, rel.toId].sort().join('|');
      pairTotals[key] = (pairTotals[key] || 0) + 1;
    });
    const pairSeen: Record<string, number> = {};

    return design.relationships
      .map((rel) => {
        const from = anchors[rel.fromId];
        const to = anchors[rel.toId];
        if (!from || !to) return null;

        const [lowId, highId] = [rel.fromId, rel.toId].sort();
        const key = `${lowId}|${highId}`;
        const total = pairTotals[key];
        const index = pairSeen[key] || 0;
        pairSeen[key] = index + 1;

        // The perpendicular offset direction MUST come from a direction
        // that's the same for every relationship in this pair, regardless
        // of which way each one's own fromId/toId happens to point — e.g.
        // "A associates with B" then "B inherits from A" is a completely
        // normal thing to model, but the second relationship's fromId/toId
        // are reversed relative to the first. Deriving (nx, ny) from THIS
        // relationship's own to.cx - from.cx (as it used to) flips sign
        // whenever direction is reversed, which shifts BOTH lines the same
        // way instead of apart — they land back on top of each other, and
        // adding a second relationship looks like it did nothing at all.
        // Using the two classes' sorted ids as a fixed reference direction
        // keeps every relationship between this pair using the same lane
        // spacing, while start/end below still use the REAL from/to anchors
        // so arrowheads keep pointing the correct way.
        const lowAnchor = anchors[lowId];
        const highAnchor = anchors[highId];
        const rawDx = highAnchor.cx - lowAnchor.cx;
        const rawDy = highAnchor.cy - lowAnchor.cy;
        const len = Math.hypot(rawDx, rawDy) || 1;
        const offset = total > 1 ? (index - (total - 1) / 2) * 14 : 0;
        const nx = (-rawDy / len) * offset;
        const ny = (rawDx / len) * offset;

        const fromCx = from.cx + nx, fromCy = from.cy + ny;
        const toCx = to.cx + nx, toCy = to.cy + ny;
        const dx = toCx - fromCx;
        const dy = toCy - fromCy;
        const start = clipToBoxEdge(fromCx, fromCy, from.hw, from.hh, dx, dy);
        const end = clipToBoxEdge(toCx, toCy, to.hw, to.hh, -dx, -dy);
        return { rel, start, end };
      })
      .filter((l): l is { rel: OoRelationship; start: { x: number; y: number }; end: { x: number; y: number } } => !!l);
  }, [design.relationships, anchors]);

  // The canvas grows to fit whatever's been dragged into it — content
  // extending below a FIXED-height container would need its own internal
  // scrollbar, which would also clip the SVG connector layer (sized to
  // match the container's own box, not its scrolled content). Growing the
  // container itself instead means the page just scrolls normally, and the
  // SVG's inset-0 sizing always covers everything in it.
  const canvasHeight = useMemo(() => {
    const maxBottom = design.classes.reduce((max, c) => {
      const measuredHeight = anchors[c.id] ? anchors[c.id].hh * 2 : DEFAULT_BOX_HEIGHT_GUESS;
      return Math.max(max, c.y + measuredHeight);
    }, 0);
    return Math.max(420, maxBottom + 40);
  }, [design.classes, anchors]);

  // --- Free-drag positioning ---------------------------------------------
  // Plain mouse events rather than HTML5 drag-and-drop — this needs
  // continuous (x, y) tracking for a live-follows-the-cursor feel, not a
  // drop-zone handoff. designRef mirrors state so the mouseup handler (set
  // up once, in an effect with no per-render dependency) always persists
  // whatever the LATEST position was, not whatever it captured at mount.
  const designRef = useRef(design);
  useEffect(() => { designRef.current = design; }, [design]);

  const dragState = useRef<{ classId: string; offsetX: number; offsetY: number } | null>(null);

  const handleBoxMouseDown = (e: React.MouseEvent, cls: OoClass) => {
    // Let clicks on the actual editable fields (name input, delete button,
    // attribute/method rows) behave normally instead of starting a drag.
    const target = e.target as HTMLElement;
    if (target.closest('input, select, textarea, button')) return;
    const container = containerRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    dragState.current = {
      classId: cls.id,
      offsetX: e.clientX - containerRect.left - cls.x,
      offsetY: e.clientY - containerRect.top - cls.y,
    };
    e.preventDefault();
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const drag = dragState.current;
      const container = containerRef.current;
      if (!drag || !container) return;
      const containerRect = container.getBoundingClientRect();
      // X is clamped to the canvas width so dragging never causes the whole
      // widget to overflow the page horizontally — Y is free (the canvas
      // grows to follow, see canvasHeight above), since a taller widget is
      // normal but a wider one breaks the page layout.
      const maxX = Math.max(0, containerRect.width - BOX_WIDTH);
      const nextX = Math.min(maxX, Math.max(0, e.clientX - containerRect.left - drag.offsetX));
      const nextY = Math.max(0, e.clientY - containerRect.top - drag.offsetY);
      setDesign((prev) => ({
        ...prev,
        classes: prev.classes.map((c) => (c.id === drag.classId ? { ...c, x: nextX, y: nextY } : c)),
      }));
    };
    const handleMouseUp = () => {
      if (!dragState.current) return;
      dragState.current = null;
      safeLocalStorageSet(storageKey(blockId), JSON.stringify(designRef.current));
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [blockId]);

  // --- Export as image ----------------------------------------------------
  // White background regardless of the app's current theme — this is meant
  // to be dropped straight into a report/write-up, where a dark-mode
  // background would look like a mistake.
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');

  const handleExportJpg = async () => {
    if (!containerRef.current) return;
    try {
      const dataUrl = await toJpeg(containerRef.current, { backgroundColor: '#ffffff', quality: 0.95, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `${(title || 'class-design').replace(/\s+/g, '_')}.jpg`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('[OoClassDesigner] JPG export failed:', err);
    }
  };

  const handleCopyToClipboard = async () => {
    if (!containerRef.current) return;
    try {
      const blob = await toBlob(containerRef.current, { backgroundColor: '#ffffff', pixelRatio: 2 });
      if (!blob) throw new Error('No image data produced');
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setCopyState('copied');
      setTimeout(() => setCopyState('idle'), 2000);
    } catch (err) {
      console.error('[OoClassDesigner] Copy to clipboard failed:', err);
      setCopyState('error');
      setTimeout(() => setCopyState('idle'), 2000);
    }
  };

  return {
    design, saveLoadStatus, handleSaveNow, handleLoadSaved,
    updateClass, addClass, removeClass, addRelationship, updateRelationship, removeRelationship, clearAll,
    containerRef, boxRefs, lines, canvasHeight, handleBoxMouseDown,
    copyState, handleExportJpg, handleCopyToClipboard,
  };
}

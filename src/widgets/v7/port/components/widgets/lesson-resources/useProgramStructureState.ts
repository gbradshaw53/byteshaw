/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toJpeg, toBlob } from 'html-to-image';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../utils/safeStorage';
import {
  ScNode, PRESETS, addChildren, findNode, loadState, makeRoot, moveNode, removeNode,
  storageKey, syncStructureSummaryToServer, updateNode, layoutTree, flattenWithPositions,
} from './programStructureTypes';
import { appConfirm } from '../../../utils/appDialog';

interface UseProgramStructureStateParams {
  blockId: string;
  title: string;
}

/**
 * All state/handlers for the Program Structure (top-down structure chart)
 * widget — the tree itself, explicit Save/Load checkpoints (plus the
 * best-effort server summary sync for the teacher's Student Profile
 * panel), preset/module insertion, drag-to-reparent moves, and image
 * export. Split out of ProgramStructureBlock.tsx from the start (this
 * project's 500-line convention) since none of it is JSX.
 */
export function useProgramStructureState({ blockId, title }: UseProgramStructureStateParams) {
  const [root, setRoot] = useState<ScNode>(() => loadState(blockId));
  useEffect(() => {
    setRoot(loadState(blockId));
  }, [blockId]);

  const save = useCallback((next: ScNode) => {
    setRoot(next);
    safeLocalStorageSet(storageKey(blockId), JSON.stringify(next));
  }, [blockId]);

  // Explicit checkpoint/restore — same reasoning as OO Class Designer's own
  // Save/Load pair. "Save" is also the moment a summary gets pushed to the
  // server for the teacher's Student Profile panel to read.
  const [saveLoadStatus, setSaveLoadStatus] = useState<'idle' | 'saved' | 'loaded' | 'nothing-to-load'>('idle');

  const handleSaveNow = () => {
    safeLocalStorageSet(storageKey(blockId), JSON.stringify(root));
    setSaveLoadStatus('saved');
    void syncStructureSummaryToServer(blockId, title, root);
    setTimeout(() => setSaveLoadStatus('idle'), 2000);
  };

  const handleLoadSaved = async () => {
    const saved = safeLocalStorageGet(storageKey(blockId));
    if (!saved) {
      setSaveLoadStatus('nothing-to-load');
      setTimeout(() => setSaveLoadStatus('idle'), 2000);
      return;
    }
    if (root.children.length > 0 && !(await appConfirm('Load your last save? This will replace what you currently have on the diagram.'))) {
      return;
    }
    setRoot(loadState(blockId));
    setSaveLoadStatus('loaded');
    setTimeout(() => setSaveLoadStatus('idle'), 2000);
  };

  const [selectedId, setSelectedId] = useState<string | null>(null);
  useEffect(() => {
    // Keep a valid selection — most usefully, always select the root once
    // on mount, so the very first click of a palette preset (before a
    // student has clicked any box yet) has an obvious, sensible target.
    if (!selectedId || !findNode(root, selectedId)) setSelectedId(root.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [root]);

  const handleInsertPreset = (presetKey: string, parentId: string) => {
    const preset = PRESETS.find((p) => p.key === presetKey);
    if (!preset) return;
    save(addChildren(root, parentId, preset.build()));
  };

  const handleMoveNode = (nodeId: string, newParentId: string) => {
    save(moveNode(root, nodeId, newParentId));
  };

  const handleUpdateNode = (nodeId: string, updater: (n: ScNode) => ScNode) => {
    save(updateNode(root, nodeId, updater));
  };

  const handleRemoveNode = async (nodeId: string) => {
    if (nodeId === root.id) return; // the top-level module can't be removed, only renamed
    const target = findNode(root, nodeId);
    if (target && target.children.length > 0 && !(await appConfirm('Remove this module? Everything it calls will be removed too.'))) {
      return;
    }
    save(removeNode(root, nodeId));
    if (selectedId === nodeId) setSelectedId(root.id);
  };

  const clearAll = async () => {
    if (root.children.length === 0) return;
    if (!(await appConfirm('Clear this whole diagram (except the top-level module)? This cannot be undone.'))) return;
    save({ ...root, children: [] });
  };

  const layout = useMemo(() => layoutTree(root), [root]);
  const flatNodes = useMemo(() => flattenWithPositions(root, layout.positions), [root, layout.positions]);

  // --- Export as image ----------------------------------------------------
  const containerRef = useRef<HTMLDivElement>(null);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');

  const handleExportJpg = async () => {
    if (!containerRef.current) return;
    try {
      const dataUrl = await toJpeg(containerRef.current, { backgroundColor: '#ffffff', quality: 0.95, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `${(title || 'program-structure').replace(/\s+/g, '_')}.jpg`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('[ProgramStructure] JPG export failed:', err);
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
      console.error('[ProgramStructure] Copy to clipboard failed:', err);
      setCopyState('error');
      setTimeout(() => setCopyState('idle'), 2000);
    }
  };

  return {
    root, saveLoadStatus, handleSaveNow, handleLoadSaved,
    selectedId, setSelectedId,
    handleInsertPreset, handleMoveNode, handleUpdateNode, handleRemoveNode, clearAll,
    layout, flatNodes,
    containerRef, copyState, handleExportJpg, handleCopyToClipboard,
  };
}

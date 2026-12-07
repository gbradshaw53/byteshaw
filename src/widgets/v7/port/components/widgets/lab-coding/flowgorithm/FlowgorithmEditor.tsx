/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Trash2 } from 'lucide-react';
import { FlowBlock, sanitizeVarName } from './evaluator';

interface FlowgorithmEditorProps {
  selectedBlock: FlowBlock | null;
  selectedBlockId: string | null;
  setSelectedBlockId: (id: string | null) => void;
  handleUpdateBlockValue: (updates: Partial<FlowBlock>) => void;
  handleDeleteBlock: (id: string) => void;
}

const POPOVER_WIDTH = 272;
const MARGIN = 12;

export const FlowgorithmEditor: React.FC<FlowgorithmEditorProps> = ({
  selectedBlock,
  selectedBlockId,
  setSelectedBlockId,
  handleUpdateBlockValue,
  handleDeleteBlock,
}) => {
  const popoverRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  // Small popover anchored right next to the block that was clicked
  // (found via its data-block-id, set on each shape in FlowchartTree.tsx)
  // instead of a huge fixed drawer on the right edge of the screen —
  // recomputed on selection change and on scroll/resize so it tracks the
  // block if the canvas is panned or the window is resized.
  useLayoutEffect(() => {
    if (!selectedBlockId) {
      setPos(null);
      return;
    }
    const reposition = () => {
      const el = document.querySelector(`[data-block-id="${selectedBlockId}"]`);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const fitsRight = rect.right + MARGIN + POPOVER_WIDTH <= window.innerWidth;
      const left = fitsRight
        ? rect.right + MARGIN
        : Math.max(MARGIN, rect.left - MARGIN - POPOVER_WIDTH);
      // Popover height isn't known yet (content-dependent), so clamp
      // against a worst-case max-height (matches the max-h-[70vh] class
      // below) rather than the real rendered height.
      const maxPopoverHeight = window.innerHeight * 0.7;
      const top = Math.min(
        Math.max(MARGIN, rect.top),
        Math.max(MARGIN, window.innerHeight - MARGIN - maxPopoverHeight)
      );
      setPos({ top, left });
    };
    reposition();
    window.addEventListener('scroll', reposition, true);
    window.addEventListener('resize', reposition);
    return () => {
      window.removeEventListener('scroll', reposition, true);
      window.removeEventListener('resize', reposition);
    };
  }, [selectedBlockId]);

  // Escape, or a click that isn't inside the popover and isn't on any
  // flowchart block (clicking a different block re-selects via its own
  // onClick — this must not race that and close-then-reopen), dismisses it.
  useEffect(() => {
    if (!selectedBlockId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedBlockId(null);
    };
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement;
      if (popoverRef.current?.contains(target)) return;
      if (target.closest?.('[data-block-id]')) return;
      setSelectedBlockId(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown, true);
    };
  }, [selectedBlockId, setSelectedBlockId]);

  if (!selectedBlock || !pos) return null;

  return createPortal(
    <div
      ref={popoverRef}
      style={{ top: pos.top, left: pos.left, width: POPOVER_WIDTH }}
      className="fixed z-[100005] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-h-[70vh] overflow-y-auto p-4 select-none animate-in fade-in zoom-in-95 duration-150"
    >
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
        <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-800 dark:text-slate-300">Properties</h3>
        <button
          onClick={() => setSelectedBlockId(null)}
          className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3 text-xs">
        <div className="bg-indigo-50/55 dark:bg-indigo-950/35 p-2.5 rounded-xl border border-indigo-100/50 dark:border-indigo-900/40">
          <strong className="text-indigo-900 dark:text-indigo-500 uppercase font-black tracking-wider text-[11px] block">{selectedBlock.type}</strong>
          <span className="text-[9px] text-slate-400 dark:text-slate-500 font-mono">ID: {selectedBlock.id}</span>
        </div>

        {/* --- DECLARE EDITOR --- */}
        {selectedBlock.type === 'declare' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500">Variable Name</label>
              <input
                type="text"
                required
                value={selectedBlock.varName || ''}
                onChange={(e) => handleUpdateBlockValue({ varName: sanitizeVarName(e.target.value) })}
                className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500">Variable Type</label>
              <select
                value={selectedBlock.varType || 'Integer'}
                onChange={(e) => handleUpdateBlockValue({ varType: e.target.value as FlowBlock['varType'] })}
                className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="Integer">Integer (Whole Numbers)</option>
                <option value="Real">Real (Decimal Numbers)</option>
                <option value="String">String (Text)</option>
                <option value="Boolean">Boolean (True/False)</option>
              </select>
            </div>

            <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
              <label className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">Is Array Variable</label>
              <input
                type="checkbox"
                checked={!!selectedBlock.isArray}
                onChange={(e) => handleUpdateBlockValue({ isArray: e.target.checked })}
                className="w-4 h-4 accent-indigo-600 cursor-pointer"
              />
            </div>

            {selectedBlock.isArray && (
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-400">Array Size Expression</label>
                <input
                  type="text"
                  value={selectedBlock.arraySize || '10'}
                  onChange={(e) => handleUpdateBlockValue({ arraySize: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-mono font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            )}
          </div>
        )}

        {/* --- ASSIGN EDITOR --- */}
        {selectedBlock.type === 'assign' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Destination Variable Name</label>
              <input
                type="text"
                required
                placeholder="e.g. x, total, names[0]"
                value={selectedBlock.varName || ''}
                onChange={(e) => handleUpdateBlockValue({ varName: sanitizeVarName(e.target.value) })}
                className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <p className="text-[9px] text-slate-400">Support array indices: <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">arr[0]</code></p>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Assignment Expression</label>
              <input
                type="text"
                required
                value={selectedBlock.expression || ''}
                onChange={(e) => handleUpdateBlockValue({ expression: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-mono font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>
        )}

        {/* --- INPUT EDITOR --- */}
        {selectedBlock.type === 'input' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Store Into Variable</label>
              <input
                type="text"
                required
                value={selectedBlock.varName || ''}
                onChange={(e) => handleUpdateBlockValue({ varName: sanitizeVarName(e.target.value) })}
                className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Console Display Prompt</label>
              <input
                type="text"
                value={selectedBlock.prompt || ''}
                onChange={(e) => handleUpdateBlockValue({ prompt: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="Enter prompt message..."
              />
            </div>
          </div>
        )}

        {/* --- OUTPUT EDITOR --- */}
        {selectedBlock.type === 'output' && (
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-slate-400">Expression / String</label>
            <input
              type="text"
              required
              value={selectedBlock.expression || ''}
              onChange={(e) => handleUpdateBlockValue({ expression: e.target.value })}
              className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-mono font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <p className="text-[9px] text-slate-400 mt-1">
              Combine strings with <code className="bg-slate-100 dark:bg-slate-900 font-mono px-1 rounded">&</code> (e.g. <code className="bg-slate-100 dark:bg-slate-900 font-mono px-1 rounded">"Sum: " & sumResult</code>).
            </p>
          </div>
        )}

        {/* --- IF BRANCH EDITOR --- */}
        {selectedBlock.type === 'if' && (
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-slate-400">Boolean Condition Expression</label>
            <input
              type="text"
              required
              value={selectedBlock.condition || ''}
              onChange={(e) => handleUpdateBlockValue({ condition: e.target.value })}
              className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-mono font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <p className="text-[9px] text-slate-400 mt-1">
              Use keywords <code className="bg-slate-100 dark:bg-slate-900 px-1 rounded">and</code>, <code className="bg-slate-100 dark:bg-slate-900 px-1 rounded">or</code>, <code className="bg-slate-100 dark:bg-slate-900 px-1 rounded">not</code> for complex logic.
            </p>
          </div>
        )}

        {/* --- WHILE LOOP EDITOR --- */}
        {selectedBlock.type === 'while' && (
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-slate-400">Loop Condition Expression</label>
            <input
              type="text"
              required
              value={selectedBlock.condition || ''}
              onChange={(e) => handleUpdateBlockValue({ condition: e.target.value })}
              className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-mono font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        )}

        {/* --- FOR LOOP EDITOR --- */}
        {selectedBlock.type === 'for' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Loop Variable</label>
              <input
                type="text"
                required
                value={selectedBlock.forVar || 'i'}
                onChange={(e) => handleUpdateBlockValue({ forVar: sanitizeVarName(e.target.value) })}
                className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[9px] font-bold uppercase text-slate-400">Start Value</label>
                <input
                  type="text"
                  required
                  value={selectedBlock.forStart || '1'}
                  onChange={(e) => handleUpdateBlockValue({ forStart: e.target.value })}
                  className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-mono font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold uppercase text-slate-400">End Value</label>
                <input
                  type="text"
                  required
                  value={selectedBlock.forEnd || '10'}
                  onChange={(e) => handleUpdateBlockValue({ forEnd: e.target.value })}
                  className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-mono font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[9px] font-bold uppercase text-slate-400">Step Value</label>
                <input
                  type="text"
                  required
                  value={selectedBlock.forStep || '1'}
                  onChange={(e) => handleUpdateBlockValue({ forStep: e.target.value })}
                  className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-mono font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold uppercase text-slate-400">Direction</label>
                <select
                  value={selectedBlock.forDirection || 'Increasing'}
                  onChange={(e) => handleUpdateBlockValue({ forDirection: e.target.value as FlowBlock['forDirection'] })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-bold focus:outline-none"
                >
                  <option value="Increasing">Increasing (+)</option>
                  <option value="Decreasing">Decreasing (-)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* --- SUBROUTINE CALL EDITOR --- */}
        {selectedBlock.type === 'call' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Subroutine Function Name</label>
              <input
                type="text"
                required
                value={selectedBlock.subName || ''}
                onChange={(e) => handleUpdateBlockValue({ subName: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Arguments (Comma Separated)</label>
              <input
                type="text"
                value={selectedBlock.arguments || ''}
                onChange={(e) => handleUpdateBlockValue({ arguments: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-mono font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="e.g. x, y + 1"
              />
            </div>
          </div>
        )}

        {/* Global Delete Button */}
        {selectedBlock.type !== 'start' && selectedBlock.type !== 'end' && (
          <button
            onClick={() => handleDeleteBlock(selectedBlock.id)}
            className="w-full mt-2 flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-900/30 text-red-600 hover:text-red-700 dark:text-red-400 py-2 px-3 text-[11px] font-black rounded-xl transition-all border border-red-200/50 dark:border-red-900/30 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Block</span>
          </button>
        )}
      </div>
    </div>,
    document.body
  );
};

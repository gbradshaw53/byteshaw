/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ListTree, Info, Download, Copy, Check, Save, FolderOpen, Trash2 } from 'lucide-react';
import { CurriculumBlock, ProgramStructureData } from '../../../types';
import { PRESETS } from './programStructureTypes';
import { useProgramStructureState } from './useProgramStructureState';
import { ProgramStructureCanvas, PRESET_DRAG_TYPE } from './ProgramStructureCanvas';

interface ProgramStructureBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
}

/** Top-down structure chart builder — a main program/module at the top,
 * calling subroutines/modules below it (which can call their own further
 * down), built by dragging preset modules from the palette onto whichever
 * box they should be attached below (or clicking a preset to attach it to
 * the currently-selected box), and dragging existing boxes onto a new
 * parent to re-organize the hierarchy. Each student's own diagram (not
 * shared block data, see ProgramStructureData's own doc comment) so it
 * survives a refresh but never overwrites a classmate's work on the same
 * page — same model as OO Class Designer's own design canvas. */
export function ProgramStructureBlock({ block, isTeacherMode, isEditingSettings, onUpdateBlock }: ProgramStructureBlockProps) {
  const data: ProgramStructureData = block.programStructureData || {};
  const persist = (updates: Partial<ProgramStructureData>) => {
    onUpdateBlock({ ...block, programStructureData: { ...data, ...updates } });
  };

  const {
    root, saveLoadStatus, handleSaveNow, handleLoadSaved,
    selectedId, setSelectedId,
    handleInsertPreset, handleMoveNode, handleUpdateNode, handleRemoveNode, clearAll,
    layout, flatNodes,
    containerRef, copyState, handleExportJpg, handleCopyToClipboard,
  } = useProgramStructureState({ blockId: block.id, title: data.title || block.title || 'Program Structure Diagram' });

  const hasContent = root.children.length > 0;
  const selectedLabel = flatNodes.find((f) => f.node.id === selectedId)?.node.label;

  return (
    <div className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-4 flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
          <ListTree className="w-4.5 h-4.5" />
        </div>
        <span className="text-sm font-bold">{data.title || block.title || 'Program Structure Diagram'}</span>
      </div>

      {isTeacherMode && isEditingSettings && (
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Widget Title</label>
            <input
              type="text"
              value={data.title || ''}
              onChange={(e) => persist({ title: e.target.value })}
              className="w-full border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-900 dark:text-white font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Instructions shown above the tool</label>
            <textarea
              value={data.instructions || ''}
              onChange={(e) => persist({ instructions: e.target.value })}
              rows={2}
              className="w-full border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs bg-white dark:bg-slate-900 dark:text-white resize-y"
            />
          </div>
          <p className="text-[10px] text-slate-400">Each student's own diagram is kept in their own browser (via the Save/Load buttons below), not saved here — this panel only controls the title/instructions shown to everyone. A short summary is shared to their Student Profile in Markbook when they click Save.</p>
        </div>
      )}

      <div className="p-4 space-y-4">
        {data.instructions && (
          <div className="flex items-start gap-2 bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/50 rounded-xl p-3">
            <Info className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <p className="text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">{data.instructions}</p>
          </div>
        )}

        {/* Preset palette — drag a module onto any box in the diagram to
            attach it below that module, or click one to attach it to
            whichever box is currently selected (shown alongside). Plain
            divs, not <button>s — some browsers suppress native drag
            initiation on form controls, which made the very first version
            of this palette effectively undraggable. */}
        <div className="flex flex-wrap items-center gap-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-1">Presets</span>
          {PRESETS.map((preset) => (
            <div
              key={preset.key}
              role="button"
              tabIndex={0}
              draggable
              onDragStart={(e) => { e.dataTransfer.setData(PRESET_DRAG_TYPE, preset.key); e.dataTransfer.effectAllowed = 'copy'; }}
              onClick={() => selectedId && handleInsertPreset(preset.key, selectedId)}
              onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && selectedId) { e.preventDefault(); handleInsertPreset(preset.key, selectedId); } }}
              title={`${preset.hint} — drag onto a module in the diagram, or click to attach to "${selectedLabel || 'the selected module'}"`}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-400 text-slate-600 dark:text-slate-300 cursor-grab active:cursor-grabbing select-none"
            >
              {preset.label}
            </div>
          ))}
          {selectedLabel && (
            <span className="ml-auto text-[10px] text-slate-400">
              Selected: <span className="font-bold text-indigo-500">{selectedLabel}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleSaveNow}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            title="Save your progress on this device, and share a summary to your Student Profile"
          >
            <Save className="w-3.5 h-3.5" /> {saveLoadStatus === 'saved' ? 'Saved!' : 'Save'}
          </button>
          <button
            type="button"
            onClick={handleLoadSaved}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            title="Load your last saved diagram on this device"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            {saveLoadStatus === 'loaded' ? 'Loaded!' : saveLoadStatus === 'nothing-to-load' ? 'Nothing saved' : 'Load'}
          </button>
          {hasContent && (
            <>
              <button
                type="button"
                onClick={handleExportJpg}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                title="Download this diagram as a JPG — ready to drop into your write-up"
              >
                <Download className="w-3.5 h-3.5" /> Export JPG
              </button>
              <button
                type="button"
                onClick={handleCopyToClipboard}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                title="Copy this diagram as an image, ready to paste into a document"
              >
                {copyState === 'copied' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copyState === 'copied' ? 'Copied!' : copyState === 'error' ? "Couldn't copy" : 'Copy Image'}
              </button>
              <button
                type="button"
                onClick={clearAll}
                className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear All
              </button>
            </>
          )}
        </div>

        <ProgramStructureCanvas
          root={root}
          flatNodes={flatNodes}
          layoutWidth={layout.width}
          layoutHeight={layout.height}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onUpdateNode={handleUpdateNode}
          onRemoveNode={handleRemoveNode}
          onMoveNode={handleMoveNode}
          onInsertPreset={handleInsertPreset}
          containerRef={containerRef}
        />
      </div>
    </div>
  );
}

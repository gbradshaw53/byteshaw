/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Trash2, Layers } from 'lucide-react';
import { FlowchartData } from '../../../../types';

interface Props {
  data: FlowchartData;
  selectedIds: string[];
  onUpdateShapeText: (id: string, text: string) => void;
  onUpdateConnectorLabel: (id: string, label: string) => void;
  onDeleteSelected: () => void;
}

/**
 * A deliberately minimal properties panel for the Flowchart Practice
 * widget's student build area — just enough to label a shape and set a
 * decision branch's Yes/No label, plus delete. The full Flowchart Builder
 * widget's PropertiesPanel also offers "Exercises"/"Templates" tabs with
 * premade example flowcharts, which would let a student browse a worked
 * answer while attempting a graded question — so this is a separate,
 * narrower panel rather than reusing that one.
 */
export function FlowchartPracticeSidePanel({ data, selectedIds, onUpdateShapeText, onUpdateConnectorLabel, onDeleteSelected }: Props) {
  const selectedShape = selectedIds.length === 1 ? data.shapes.find((s) => s.id === selectedIds[0]) : undefined;
  const selectedConnector = selectedIds.length === 1 ? data.connectors.find((c) => c.id === selectedIds[0]) : undefined;

  return (
    <div className="w-56 shrink-0 bg-slate-950 border-l border-slate-800 p-3 flex flex-col gap-4">
      <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
        <Layers className="w-3.5 h-3.5" /> Properties
      </div>

      {selectedShape ? (
        <div className="space-y-3">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Label Text</label>
            <textarea
              value={selectedShape.text}
              onChange={(e) => onUpdateShapeText(selectedShape.id, e.target.value)}
              rows={3}
              className="w-full bg-[#0F172A] border border-slate-700 p-2.5 rounded-xl text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30 outline-none resize-none font-medium"
              placeholder="What happens at this step?"
              style={{
                color: '#ffffff',
                backgroundColor: '#0f172a',
                caretColor: '#38bdf8'
              }}
            />
          </div>
          <button
            type="button"
            onClick={onDeleteSelected}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-rose-950/60 hover:bg-rose-900/60 border border-rose-800/60 text-rose-300 rounded-lg text-xs font-bold cursor-pointer transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete Shape
          </button>
        </div>
      ) : selectedConnector ? (
        <div className="space-y-3">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
              Branch Label (e.g. Yes / No)
            </label>
            <input
              type="text"
              value={selectedConnector.label || ''}
              onChange={(e) => onUpdateConnectorLabel(selectedConnector.id, e.target.value)}
              className="w-full bg-[#0F172A] border border-slate-700 p-2.5 rounded-xl text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30 outline-none font-medium"
              placeholder="e.g. Yes"
              style={{
                color: '#ffffff',
                backgroundColor: '#0f172a',
                caretColor: '#38bdf8'
              }}
            />
          </div>
          <button
            type="button"
            onClick={onDeleteSelected}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-rose-950/60 hover:bg-rose-900/60 border border-rose-800/60 text-rose-300 rounded-lg text-xs font-bold cursor-pointer transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete Connector
          </button>
        </div>
      ) : (
        <p className="text-[11px] text-slate-500 leading-relaxed">
          Click a shape or connector on the canvas to edit its label, or select something and press Delete to remove it.
        </p>
      )}
    </div>
  );
}

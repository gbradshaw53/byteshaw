import React from 'react';
import { Copy, Trash2 } from 'lucide-react';
import { FlowchartData } from '../flowchartTypes';

type FlowchartShape = FlowchartData['shapes'][number];

interface ShapePropertiesViewProps {
  selectedShape: FlowchartShape;
  updateShape: (updates: Partial<FlowchartShape>) => void;
  updateShapeComplete: (updates: Partial<FlowchartShape>) => void;
  handleDuplicate: () => void;
  handleDeleteSelected: () => void;
  swatches: Array<{ value: string; name: string }>;
  handleBulkColorChange?: (color: string) => void;
}

export const ShapePropertiesView: React.FC<ShapePropertiesViewProps> = ({
  selectedShape,
  updateShape,
  updateShapeComplete,
  handleDuplicate,
  handleDeleteSelected,
  swatches,
}) => {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
          {selectedShape.type.toUpperCase()} Properties
        </span>
        <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
          {selectedShape.id.split('-')[1] || 'Node'}
        </span>
      </div>

      <div>
        <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
          Text Label
        </label>
        <input
          type="text"
          className="w-full bg-slate-950 border border-slate-800 p-2 rounded-lg text-xs font-medium focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all text-white"
          value={selectedShape.text}
          onChange={(e) => updateShape({ text: e.target.value })}
          onBlur={(e) => updateShapeComplete({ text: e.target.value })}
          style={{ color: '#ffffff', backgroundColor: '#020617', caretColor: '#38bdf8' }}
        />
      </div>

      <div>
        <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
          Size (Width & Height)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className="text-[9px] text-slate-500">Width (px)</span>
            <input
              type="number"
              step={10}
              className="w-full bg-slate-950 border border-slate-800 p-2 rounded-lg text-xs font-semibold focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all text-white"
              value={selectedShape.width}
              onChange={(e) => updateShape({ width: parseInt(e.target.value) || 10 })}
              onBlur={(e) => updateShapeComplete({ width: parseInt(e.target.value) || 10 })}
            />
          </div>
          <div>
            <span className="text-[9px] text-slate-500">Height (px)</span>
            <input
              type="number"
              step={10}
              className="w-full bg-slate-950 border border-slate-800 p-2 rounded-lg text-xs font-semibold focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all text-white"
              value={selectedShape.height}
              onChange={(e) => updateShape({ height: parseInt(e.target.value) || 10 })}
              onBlur={(e) => updateShapeComplete({ height: parseInt(e.target.value) || 10 })}
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-wider">
          Fill Color
        </label>
        <div className="flex gap-2 items-center mb-3">
          <input
            type="color"
            className="w-10 h-10 bg-slate-950 border border-slate-800 p-1 rounded-lg cursor-pointer shrink-0"
            value={selectedShape.color}
            onChange={(e) => updateShape({ color: e.target.value })}
            onBlur={(e) => updateShapeComplete({ color: e.target.value })}
          />
          <input
            type="text"
            className="w-full bg-slate-950 border border-slate-800 p-2 rounded-lg text-xs font-semibold uppercase text-white"
            value={selectedShape.color}
            onChange={(e) => updateShape({ color: e.target.value })}
            onBlur={(e) => updateShapeComplete({ color: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-6 gap-1.5">
          {swatches.map((swatch) => (
            <button
              key={swatch.value}
              onClick={() => updateShapeComplete({ color: swatch.value })}
              className="h-6 w-full rounded border border-slate-950 cursor-pointer shadow-sm hover:scale-110 active:scale-95 transition-all"
              style={{ backgroundColor: swatch.value }}
              title={swatch.name}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-4 border-t border-slate-800">
        <button
          onClick={handleDuplicate}
          className="flex items-center justify-center gap-1.5 bg-slate-800 text-slate-200 p-2.5 rounded-lg text-xs font-semibold hover:bg-slate-700 active:bg-slate-700 transition-all shadow cursor-pointer"
        >
          <Copy size={13} /> Duplicate
        </button>
        <button
          onClick={handleDeleteSelected}
          className="flex items-center justify-center gap-1.5 bg-rose-900/50 border border-rose-800 text-rose-200 p-2.5 rounded-lg text-xs font-semibold hover:bg-rose-900 active:bg-rose-950 transition-all shadow cursor-pointer"
        >
          <Trash2 size={13} /> Delete
        </button>
      </div>
    </div>
  );
};

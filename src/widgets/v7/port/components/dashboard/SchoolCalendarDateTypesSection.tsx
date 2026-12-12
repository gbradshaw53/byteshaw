/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Tag, Plus, Trash2, Edit2 } from 'lucide-react';

export interface DateType { 
  id: string; 
  name: string; 
  color: string; 
  description?: string;
}

interface SchoolCalendarDateTypesSectionProps {
  dateTypes: DateType[];
  newTypeName: string;
  setNewTypeName: (v: string) => void;
  newTypeColor: string;
  setNewTypeColor: (v: string) => void;
  newTypeDesc: string;
  setNewTypeDesc: (v: string) => void;
  onAddDateType: (e: React.FormEvent) => void;
  onDeleteDateType: (id: string) => void;
  onUpdateDateType?: (id: string, updates: { name?: string; color?: string; description?: string }) => void;
}

export const PRESET_COLORS = [
  { id: 'indigo', name: 'Indigo', hex: '#6366f1' },
  { id: 'amber', name: 'Amber', hex: '#f59e0b' },
  { id: 'rose', name: 'Rose', hex: '#f43f5e' },
  { id: 'emerald', name: 'Emerald', hex: '#10b981' },
  { id: 'purple', name: 'Purple', hex: '#a855f7' },
  { id: 'cyan', name: 'Cyan', hex: '#06b6d4' },
  { id: 'teal', name: 'Teal', hex: '#14b8a6' },
  { id: 'sky', name: 'Sky', hex: '#0ea5e9' },
  { id: 'pink', name: 'Pink', hex: '#ec4899' },
  { id: 'orange', name: 'Orange', hex: '#f97316' },
];

export function getDateTypeHex(color: string): string {
  if (color && color.startsWith('#')) return color;
  const match = PRESET_COLORS.find(c => c.id === color);
  return match ? match.hex : '#6366f1';
}

export function SchoolCalendarDateTypesSection({
  dateTypes, newTypeName, setNewTypeName, newTypeColor, setNewTypeColor,
  newTypeDesc, setNewTypeDesc, onAddDateType, onDeleteDateType,
  onUpdateDateType,
}: SchoolCalendarDateTypesSectionProps) {
  const [customHexInput, setCustomHexInput] = useState('#6366f1');

  const handleSelectColor = (val: string) => {
    setNewTypeColor(val);
    if (val.startsWith('#')) {
      setCustomHexInput(val);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 pb-8 space-y-5 mb-10 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h4 className="text-sm font-black text-white flex items-center gap-2">
            <Tag className="w-4 h-4 text-purple-400" />
            <span>Define Calendar Date Types & Categories</span>
          </h4>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Create and edit event categories. Click any title, color, or description below to update in real-time.
          </p>
        </div>
      </div>

      {/* Add New Date Type Form */}
      <form onSubmit={onAddDateType} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end bg-slate-950/60 p-4 rounded-xl border border-slate-800">
        <div className="sm:col-span-4">
          <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Type Name</label>
          <input
            type="text"
            placeholder="e.g. Inset Training Day, Exeat"
            value={newTypeName}
            onChange={e => setNewTypeName(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white font-bold outline-none focus:border-purple-500"
          />
        </div>

        {/* Custom Color Selector */}
        <div className="sm:col-span-4">
          <label className="block text-[10px] font-black uppercase text-slate-400 mb-1 flex items-center justify-between">
            <span>Badge Color</span>
            <span className="text-[9px] text-purple-400 font-bold lowercase">Preset or Custom Hex</span>
          </label>
          <div className="flex items-center gap-2">
            {/* Color Swatch Picker Button */}
            <div className="relative flex items-center shrink-0">
              <input
                type="color"
                value={getDateTypeHex(newTypeColor)}
                onChange={e => handleSelectColor(e.target.value)}
                className="w-8 h-8 rounded-lg cursor-pointer border border-slate-700 bg-transparent p-0.5"
                title="Choose custom color"
              />
            </div>

            {/* Quick Preset Selector */}
            <select
              value={newTypeColor.startsWith('#') ? 'custom' : newTypeColor}
              onChange={e => {
                if (e.target.value === 'custom') {
                  setNewTypeColor(customHexInput || '#6366f1');
                } else {
                  setNewTypeColor(e.target.value);
                }
              }}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white font-bold outline-none cursor-pointer"
            >
              {PRESET_COLORS.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.id})
                </option>
              ))}
              <option value="custom">Custom Color ({getDateTypeHex(newTypeColor)})</option>
            </select>
          </div>
        </div>

        <div className="sm:col-span-3">
          <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Description (Optional)</label>
          <input
            type="text"
            placeholder="Brief purpose"
            value={newTypeDesc}
            onChange={e => setNewTypeDesc(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-purple-500"
          />
        </div>

        <div className="sm:col-span-1 flex justify-end">
          <button
            type="submit"
            className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1 cursor-pointer transition-all shadow-sm"
            title="Add Date Type"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* Date Types List Cards with Full Inline Editing */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
        {dateTypes.map(dt => {
          const hex = getDateTypeHex(dt.color);
          return (
            <div 
              key={dt.id} 
              className="bg-slate-950/60 border border-slate-800 hover:border-purple-500/40 rounded-xl p-3.5 space-y-2.5 transition-all shadow-xs"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  {/* Editable Color Picker Swatch */}
                  <div className="relative shrink-0 flex items-center">
                    <input
                      type="color"
                      value={hex}
                      onChange={e => onUpdateDateType && onUpdateDateType(dt.id, { color: e.target.value })}
                      className="w-6 h-6 rounded-full border border-slate-700 bg-transparent p-0 cursor-pointer shadow-xs"
                      title="Click to change badge color"
                    />
                  </div>

                  {/* Inline Editable Name Input */}
                  <input
                    type="text"
                    value={dt.name}
                    onChange={e => onUpdateDateType && onUpdateDateType(dt.id, { name: e.target.value })}
                    className="w-full text-xs font-black px-2 py-1 rounded-md border outline-none transition-all"
                    style={{
                      backgroundColor: `${hex}20`,
                      color: hex,
                      borderColor: `${hex}50`,
                    }}
                    placeholder="Event Name"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteDateType(dt.id)}
                  className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-500/10 transition-all cursor-pointer shrink-0"
                  title="Delete Date Type"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Inline Editable Description */}
              <div>
                <input
                  type="text"
                  value={dt.description || ''}
                  onChange={e => onUpdateDateType && onUpdateDateType(dt.id, { description: e.target.value })}
                  placeholder="Add optional description..."
                  className="w-full bg-slate-900 border border-slate-800/80 focus:border-purple-500/50 rounded-lg px-2.5 py-1 text-[11px] text-slate-300 placeholder:text-slate-600 outline-none"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

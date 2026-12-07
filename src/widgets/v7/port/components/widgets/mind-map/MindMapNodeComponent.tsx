/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Plus, Trash2, Edit3, ChevronRight, ChevronDown, Sparkles, Palette, StickyNote } from 'lucide-react';
import { MindMapNodeItem, MindMapShapeType } from '../../../types';
import { COLOR_PALETTE, NODE_SHAPES, QUICK_EMOJIS } from './mindMapTypes';

interface MindMapNodeComponentProps {
  node: MindMapNodeItem;
  hasChildren: boolean;
  childCount: number;
  isRoot: boolean;
  isSelected: boolean;
  isSpotlighted: boolean;
  onSelect: () => void;
  onUpdate: (updated: MindMapNodeItem) => void;
  onAddChild: () => void;
  onAddSibling: () => void;
  onDelete: () => void;
  onToggleCollapse: () => void;
  zoom: number;
}

export function MindMapNodeComponent({
  node,
  hasChildren,
  childCount,
  isRoot,
  isSelected,
  isSpotlighted,
  onSelect,
  onUpdate,
  onAddChild,
  onAddSibling,
  onDelete,
  onToggleCollapse,
  zoom,
}: MindMapNodeComponentProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(node.text);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'color' | 'shape' | 'emoji' | 'note'>('color');
  const [editNote, setEditNote] = useState(node.note || '');

  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, startNodeX: 0, startNodeY: 0 });

  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    onSelect();
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      startNodeX: node.x ?? 0,
      startNodeY: node.y ?? 0,
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = (e.clientX - dragStart.current.x) / zoom;
    const dy = (e.clientY - dragStart.current.y) / zoom;
    onUpdate({
      ...node,
      x: Math.round(dragStart.current.startNodeX + dx),
      y: Math.round(dragStart.current.startNodeY + dy),
    });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
    setIsDragging(false);
  };

  const handleCommitEdit = () => {
    setIsEditing(false);
    if (editText.trim()) {
      onUpdate({ ...node, text: editText.trim() });
    } else {
      setEditText(node.text);
    }
  };

  // Node Shape classes
  const getShapeClass = (shape: MindMapShapeType = 'rounded') => {
    switch (shape) {
      case 'pill': return 'rounded-full px-5 py-2';
      case 'oval': return 'rounded-[40px] px-6 py-2.5';
      case 'diamond': return 'rotate-45 p-4 rounded-lg [&>*]:-rotate-45';
      case 'cloud': return 'rounded-3xl border-dashed border-2 px-5 py-2.5';
      case 'hexagon': return 'rounded-xl px-5 py-2.5 border-2';
      case 'sticky': return 'rounded-md p-3.5 shadow-xl rotate-[-1deg]';
      case 'rectangle': return 'rounded-none px-4 py-2';
      case 'rounded':
      default:
        return 'rounded-2xl px-4 py-2.5';
    }
  };

  const nodeColor = node.color || (isRoot ? '#6366f1' : '#38bdf8');
  const textColor = node.textColor || '#ffffff';
  const fontSize = node.fontSize || (isRoot ? 18 : 14);

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        transform: `translate(${node.x ?? 0}px, ${node.y ?? 0}px)`,
        touchAction: 'none',
      }}
      className={`absolute z-10 select-none group cursor-move transition-shadow ${
        isSpotlighted ? 'ring-4 ring-amber-400 shadow-[0_0_40px_rgba(251,191,36,0.6)] scale-105' : ''
      }`}
    >
      {/* Node Bubble Container */}
      <div
        style={{
          backgroundColor: nodeColor,
          color: textColor,
          boxShadow: isSelected
            ? '0 0 0 3px #38bdf8, 0 10px 25px -5px rgba(0, 0, 0, 0.4)'
            : '0 4px 14px 0 rgba(0, 0, 0, 0.25)',
        }}
        className={`flex items-center gap-2 border border-white/20 transition-all active:scale-95 ${getShapeClass(
          node.shape
        )}`}
      >
        {/* Node Icon / Emoji */}
        {node.icon && <span className="text-base select-none">{node.icon}</span>}

        {/* Text / Inline Editor */}
        {isEditing ? (
          <input
            autoFocus
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={handleCommitEdit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCommitEdit();
              if (e.key === 'Escape') {
                setEditText(node.text);
                setIsEditing(false);
              }
            }}
            style={{ fontSize: `${fontSize}px` }}
            className="bg-black/30 text-white rounded px-2 py-0.5 border border-white/40 focus:outline-none min-w-[80px]"
          />
        ) : (
          <span
            onDoubleClick={() => {
              setEditText(node.text);
              setIsEditing(true);
            }}
            style={{ fontSize: `${fontSize}px` }}
            className="font-bold tracking-tight text-center whitespace-pre-wrap cursor-text"
          >
            {node.text}
          </span>
        )}

        {/* Collapsible toggle for parent nodes */}
        {hasChildren && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCollapse();
            }}
            className="ml-1 bg-black/20 hover:bg-black/40 text-white/90 p-0.5 rounded-full text-[10px] font-mono flex items-center justify-center cursor-pointer transition-colors"
            title={node.isCollapsed ? `Expand ${childCount} sub-branches` : 'Collapse branch'}
          >
            {node.isCollapsed ? (
              <span className="px-1 font-bold">+{childCount}</span>
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </div>

      {/* Quick Add Branch Buttons (+ on right & left) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onAddChild();
        }}
        className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-md z-20 hover:scale-110 cursor-pointer"
        title="Add Child Branch (Tab)"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>

      {/* Floating Toolbar when selected */}
      {isSelected && (
        <div className="absolute -top-11 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-slate-900/95 border border-slate-700 px-2 py-1 rounded-xl shadow-2xl text-white z-30 animate-fade-in backdrop-blur-sm">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setEditText(node.text);
              setIsEditing(true);
            }}
            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white"
            title="Edit Text"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsMenuOpen(!isMenuOpen);
            }}
            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white"
            title="Style & Color"
          >
            <Palette className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAddChild();
            }}
            className="p-1.5 hover:bg-indigo-950 text-indigo-400 hover:text-indigo-300 rounded-lg flex items-center gap-1 text-[11px] font-bold"
            title="Add Child Branch"
          >
            <Plus className="w-3 h-3" />
            <span>Child</span>
          </button>

          {!isRoot && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAddSibling();
              }}
              className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg flex items-center gap-1 text-[11px] font-bold"
              title="Add Sibling (Enter)"
            >
              <span>+ Sibling</span>
            </button>
          )}

          {!isRoot && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="p-1.5 hover:bg-rose-950/60 text-rose-400 hover:text-rose-300 rounded-lg"
              title="Delete Branch"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Style & Color Dropdown Menu */}
      {isMenuOpen && isSelected && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute -bottom-36 left-1/2 -translate-x-1/2 w-64 bg-slate-900 border border-slate-700 p-3 rounded-2xl shadow-2xl text-white z-40 space-y-2.5 text-left text-xs"
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('color')}
                className={`text-[10px] font-bold uppercase tracking-wider pb-0.5 ${
                  activeTab === 'color' ? 'text-indigo-400 border-b border-indigo-400' : 'text-slate-400'
                }`}
              >
                Color
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('shape')}
                className={`text-[10px] font-bold uppercase tracking-wider pb-0.5 ${
                  activeTab === 'shape' ? 'text-indigo-400 border-b border-indigo-400' : 'text-slate-400'
                }`}
              >
                Shape
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('emoji')}
                className={`text-[10px] font-bold uppercase tracking-wider pb-0.5 ${
                  activeTab === 'emoji' ? 'text-indigo-400 border-b border-indigo-400' : 'text-slate-400'
                }`}
              >
                Icon
              </button>
            </div>
            <button
              type="button"
              onClick={() => setIsMenuOpen(false)}
              className="text-slate-400 hover:text-white text-xs font-bold"
            >
              ✕
            </button>
          </div>

          {activeTab === 'color' && (
            <div className="grid grid-cols-6 gap-1.5">
              {COLOR_PALETTE.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onUpdate({ ...node, color: c })}
                  style={{ backgroundColor: c }}
                  className={`w-7 h-7 rounded-lg border border-white/20 transition-transform hover:scale-110 ${
                    node.color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900' : ''
                  }`}
                />
              ))}
            </div>
          )}

          {activeTab === 'shape' && (
            <div className="grid grid-cols-2 gap-1.5">
              {NODE_SHAPES.map((s) => (
                <button
                  key={s.type}
                  type="button"
                  onClick={() => onUpdate({ ...node, shape: s.type })}
                  className={`px-2 py-1.5 rounded-lg border text-left text-[11px] font-medium transition-colors ${
                    node.shape === s.type
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}

          {activeTab === 'emoji' && (
            <div className="grid grid-cols-8 gap-1">
              {QUICK_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => onUpdate({ ...node, icon: em })}
                  className="p-1 text-base hover:bg-slate-800 rounded text-center transition-transform hover:scale-125"
                >
                  {em}
                </button>
              ))}
              <button
                type="button"
                onClick={() => onUpdate({ ...node, icon: undefined })}
                className="col-span-8 mt-1 py-1 text-[10px] text-slate-400 hover:text-white bg-slate-800 rounded font-semibold"
              >
                Clear Icon
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

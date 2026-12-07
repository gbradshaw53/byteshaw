/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Trash2, Edit2, Check } from 'lucide-react';
import { MindMapShapeItem } from '../../../types';

interface MindMapShapeComponentProps {
  shape: MindMapShapeItem;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updated: MindMapShapeItem) => void;
  onDelete: () => void;
  zoom: number;
}

export function MindMapShapeComponent({
  shape,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  zoom,
}: MindMapShapeComponentProps) {
  const [isEditingText, setIsEditingText] = useState(false);
  const [editText, setEditText] = useState(shape.text || '');
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, startShapeX: 0, startShapeY: 0 });

  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    onSelect();
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      startShapeX: shape.x,
      startShapeY: shape.y,
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = (e.clientX - dragStart.current.x) / zoom;
    const dy = (e.clientY - dragStart.current.y) / zoom;
    onUpdate({
      ...shape,
      x: Math.round(dragStart.current.startShapeX + dx),
      y: Math.round(dragStart.current.startShapeY + dy),
    });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
    setIsDragging(false);
  };

  const handleSaveText = () => {
    setIsEditingText(false);
    onUpdate({ ...shape, text: editText });
  };

  // Render specific shape styles
  const renderShapeBody = () => {
    const width = shape.width || 140;
    const height = shape.height || 100;
    const color = shape.color || '#f59e0b';
    const fillColor = shape.fillColor || `${color}20`;

    if (shape.type === 'sticky') {
      return (
        <div
          style={{
            width: `${width}px`,
            minHeight: `${height}px`,
            backgroundColor: color,
            color: shape.textColor || '#1e293b',
          }}
          className="p-3.5 rounded-lg shadow-lg border border-black/10 transform rotate-[-1deg] transition-transform hover:rotate-0 select-none flex flex-col justify-between"
        >
          {isEditingText ? (
            <textarea
              autoFocus
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onBlur={handleSaveText}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.ctrlKey) handleSaveText();
              }}
              className="w-full h-full bg-transparent border-none resize-none focus:outline-none text-xs font-semibold leading-relaxed"
            />
          ) : (
            <div
              onDoubleClick={() => {
                setEditText(shape.text || '');
                setIsEditingText(true);
              }}
              className="text-xs font-semibold leading-relaxed whitespace-pre-wrap cursor-text"
            >
              {shape.text || 'Double-click to write note...'}
            </div>
          )}
          <div className="text-[9px] opacity-40 font-mono text-right mt-2">📌 NOTE</div>
        </div>
      );
    }

    if (shape.type === 'circle') {
      return (
        <div
          style={{
            width: `${width}px`,
            height: `${width}px`,
            borderColor: color,
            backgroundColor: fillColor,
            color: shape.textColor || '#ffffff',
          }}
          className="rounded-full border-2 flex items-center justify-center p-3 text-center shadow-md select-none"
        >
          {isEditingText ? (
            <input
              autoFocus
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onBlur={handleSaveText}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveText();
              }}
              className="w-full bg-transparent border-none text-center focus:outline-none text-xs font-bold"
            />
          ) : (
            <span
              onDoubleClick={() => {
                setEditText(shape.text || '');
                setIsEditingText(true);
              }}
              className="text-xs font-bold"
            >
              {shape.text || 'Circle'}
            </span>
          )}
        </div>
      );
    }

    if (shape.type === 'callout') {
      return (
        <div
          style={{
            width: `${width}px`,
            minHeight: `${height}px`,
            borderColor: color,
            backgroundColor: fillColor,
            color: shape.textColor || '#ffffff',
          }}
          className="border-2 rounded-2xl p-3 shadow-md relative select-none flex items-center justify-center text-center"
        >
          {isEditingText ? (
            <input
              autoFocus
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onBlur={handleSaveText}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveText();
              }}
              className="w-full bg-transparent border-none text-center focus:outline-none text-xs font-bold"
            />
          ) : (
            <span
              onDoubleClick={() => {
                setEditText(shape.text || '');
                setIsEditingText(true);
              }}
              className="text-xs font-bold"
            >
              {shape.text || '💬 Callout'}
            </span>
          )}
        </div>
      );
    }

    // Default Rectangle
    return (
      <div
        style={{
          width: `${width}px`,
          minHeight: `${height}px`,
          borderColor: color,
          backgroundColor: fillColor,
          color: shape.textColor || '#ffffff',
        }}
        className="border-2 rounded-xl p-3 shadow-md flex items-center justify-center text-center select-none"
      >
        {isEditingText ? (
          <input
            autoFocus
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={handleSaveText}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSaveText();
            }}
            className="w-full bg-transparent border-none text-center focus:outline-none text-xs font-bold"
          />
        ) : (
          <span
            onDoubleClick={() => {
              setEditText(shape.text || '');
              setIsEditingText(true);
            }}
            className="text-xs font-bold"
          >
            {shape.text || 'Rectangle'}
          </span>
        )}
      </div>
    );
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        transform: `translate(${shape.x}px, ${shape.y}px)`,
        touchAction: 'none',
      }}
      className={`absolute z-10 cursor-move group ${
        isSelected ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-transparent' : ''
      }`}
    >
      {renderShapeBody()}

      {/* Floating control bar on selection/hover */}
      {isSelected && (
        <div className="absolute -top-9 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-slate-900/95 border border-slate-700 px-2 py-1 rounded-lg shadow-xl text-white z-30">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setEditText(shape.text || '');
              setIsEditingText(!isEditingText);
            }}
            className="p-1 hover:bg-slate-800 rounded text-slate-300 hover:text-white"
            title="Edit Text"
          >
            <Edit2 className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-1 hover:bg-rose-900/50 rounded text-rose-400 hover:text-rose-300"
            title="Delete Shape"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}

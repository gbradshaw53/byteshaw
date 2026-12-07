/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Component, Plus, Trash2, Info, ArrowRight, Download, Copy, Check, Save, FolderOpen, X } from 'lucide-react';
import { CurriculumBlock, OoClassDesignerData } from '../../../types';
import { Visibility, RelType, VISIBILITY_LABEL, REL_META, newId } from './ooClassDesignerTypes';
import { useOoClassDesignerState } from './useOoClassDesignerState';

interface OoClassDesignerBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
}

/** UML-style class diagram builder — each student's own design (not shared
 * block data, see OoClassDesignerData's own doc comment) so it survives a
 * refresh but never overwrites a classmate's work on the same page.
 * Connector lines are computed from the actual rendered box positions
 * (measured via ResizeObserver + getBoundingClientRect), not fixed
 * coordinates, so the diagram still reads correctly how ever the flex-wrap
 * layout reflows at different widths. */
export function OoClassDesignerBlock({ block, isTeacherMode, isEditingSettings, onUpdateBlock }: OoClassDesignerBlockProps) {
  const data: OoClassDesignerData = block.ooClassDesignerData || {};
  const persist = (updates: Partial<OoClassDesignerData>) => {
    onUpdateBlock({ ...block, ooClassDesignerData: { ...data, ...updates } });
  };

  const {
    design, saveLoadStatus, handleSaveNow, handleLoadSaved,
    updateClass, addClass, removeClass, addRelationship, updateRelationship, removeRelationship, clearAll,
    containerRef, boxRefs, lines, canvasHeight, handleBoxMouseDown,
    copyState, handleExportJpg, handleCopyToClipboard,
  } = useOoClassDesignerState({ blockId: block.id, title: data.title || block.title || 'OO Class Designer' });

  // Clicking a relationship's own line pops a small From/To editor right
  // next to where you clicked, instead of making you scroll down to find
  // its row in the Relationships list below — handy once there are several
  // lines crossing the canvas and you just want to know/fix what one
  // specific arrow connects.
  const [editingRel, setEditingRel] = useState<{ id: string; x: number; y: number } | null>(null);
  useEffect(() => {
    if (!editingRel) return;
    const close = () => setEditingRel(null);
    window.addEventListener('click', close);
    window.addEventListener('scroll', close, true);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [editingRel]);
  const editingRelData = editingRel ? design.relationships.find((r) => r.id === editingRel.id) : undefined;

  return (
    <div className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
      <div className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white p-4 flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
          <Component className="w-4.5 h-4.5" />
        </div>
        <span className="text-sm font-bold">{data.title || block.title || 'OO Class Designer'}</span>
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
          <p className="text-[10px] text-slate-400">Each student's own class design is kept in their own browser (via the Save/Load buttons below), not saved here — this panel only controls the title/instructions shown to everyone. A short summary (class/relationship counts) is shared to their Student Profile in Markbook when they click Save.</p>
        </div>
      )}

      <div className="p-4 space-y-4">
        {data.instructions && (
          <div className="flex items-start gap-2 bg-cyan-50/60 dark:bg-cyan-950/20 border border-cyan-100 dark:border-cyan-900/50 rounded-xl p-3">
            <Info className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
            <p className="text-xs text-cyan-900 dark:text-cyan-200 leading-relaxed">{data.instructions}</p>
          </div>
        )}

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={addClass}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-cyan-600 hover:bg-cyan-700 text-white cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Class
          </button>
          <button
            type="button"
            onClick={addRelationship}
            disabled={design.classes.length < 2}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            title={design.classes.length < 2 ? 'Add at least 2 classes first' : undefined}
          >
            <ArrowRight className="w-3.5 h-3.5" /> Add Relationship
          </button>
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
            title="Load your last saved design on this device"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            {saveLoadStatus === 'loaded' ? 'Loaded!' : saveLoadStatus === 'nothing-to-load' ? 'Nothing saved' : 'Load'}
          </button>
          {design.classes.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleExportJpg}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                title="Download this diagram as a JPG — ready to drop into your NEA write-up"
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
            </>
          )}
          {(design.classes.length > 0 || design.relationships.length > 0) && (
            <button
              type="button"
              onClick={clearAll}
              className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear All
            </button>
          )}
        </div>

        {design.classes.length === 0 ? (
          <div className="text-center py-8 text-sm text-slate-400 font-medium">Click "Add Class" to start sketching your class design.</div>
        ) : (
          <div
            ref={containerRef}
            className="relative w-full rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-[radial-gradient(circle,#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(circle,#334155_1px,transparent_1px)] [background-size:20px_20px]"
            style={{ height: canvasHeight }}
          >
            <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
              <defs>
                <marker id={`oo-tri-${block.id}`} markerWidth="12" markerHeight="10" refX="11" refY="5" orient="auto">
                  <path d="M0,0 L12,5 L0,10 Z" fill="white" stroke="currentColor" strokeWidth="1.5" />
                </marker>
                <marker id={`oo-tri-dash-${block.id}`} markerWidth="12" markerHeight="10" refX="11" refY="5" orient="auto">
                  <path d="M0,0 L12,5 L0,10 Z" fill="white" stroke="currentColor" strokeWidth="1.5" />
                </marker>
                <marker id={`oo-diamond-fill-${block.id}`} markerWidth="14" markerHeight="10" refX="1" refY="5" orient="auto">
                  <path d="M1,5 L7,1 L13,5 L7,9 Z" fill="currentColor" />
                </marker>
                <marker id={`oo-diamond-open-${block.id}`} markerWidth="14" markerHeight="10" refX="1" refY="5" orient="auto">
                  <path d="M1,5 L7,1 L13,5 L7,9 Z" fill="white" stroke="currentColor" strokeWidth="1.5" />
                </marker>
                <marker id={`oo-arrow-${block.id}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </marker>
              </defs>
              {lines.map(({ rel, start, end }) => {
                const isDashed = rel.type === 'realization';
                const markerEnd =
                  rel.type === 'inheritance' ? `url(#oo-tri-${block.id})`
                  : rel.type === 'realization' ? `url(#oo-tri-dash-${block.id})`
                  : rel.type === 'association' ? `url(#oo-arrow-${block.id})`
                  : undefined;
                const markerStart =
                  rel.type === 'composition' ? `url(#oo-diamond-fill-${block.id})`
                  : rel.type === 'aggregation' ? `url(#oo-diamond-open-${block.id})`
                  : undefined;
                return (
                  <g key={rel.id} className="text-slate-400 dark:text-slate-500">
                    {/* Wide invisible hit-target — the visible line is only
                        1.5px wide, far too thin to reliably click. The
                        parent <svg> is pointer-events-none (so it doesn't
                        block clicks on the class boxes above it); this one
                        line opts back in. */}
                    <line
                      x1={start.x} y1={start.y} x2={end.x} y2={end.y}
                      stroke="transparent" strokeWidth="16"
                      className="pointer-events-auto cursor-pointer"
                      onClick={(e) => { e.stopPropagation(); setEditingRel({ id: rel.id, x: e.clientX, y: e.clientY }); }}
                    />
                    <line
                      x1={start.x} y1={start.y} x2={end.x} y2={end.y}
                      stroke="currentColor" strokeWidth="1.5"
                      strokeDasharray={isDashed ? '5,4' : undefined}
                      markerEnd={markerEnd} markerStart={markerStart}
                      className="pointer-events-none"
                    />
                    {rel.label && (
                      <text x={(start.x + end.x) / 2} y={(start.y + end.y) / 2 - 4} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400" fontSize="10" fontWeight="700">
                        {rel.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>

            {design.classes.map((cls) => (
              <div
                key={cls.id}
                ref={(el) => { if (el) boxRefs.current.set(cls.id, el); else boxRefs.current.delete(cls.id); }}
                onMouseDown={(e) => handleBoxMouseDown(e, cls)}
                className="absolute w-56 rounded-lg border-2 border-slate-700 dark:border-slate-500 bg-white dark:bg-slate-900 shadow-sm overflow-hidden cursor-grab active:cursor-grabbing select-none"
                style={{ left: cls.x, top: cls.y, zIndex: 1 }}
              >
                <div className="flex items-center gap-1 px-2 py-1.5 border-b-2 border-slate-700 dark:border-slate-500 bg-slate-50 dark:bg-slate-800">
                  <input
                    type="text"
                    value={cls.name}
                    onChange={(e) => updateClass(cls.id, (c) => ({ ...c, name: e.target.value }))}
                    className={`flex-1 min-w-0 bg-transparent text-sm font-black text-center text-slate-800 dark:text-slate-100 focus:outline-none ${cls.isAbstract ? 'italic' : ''}`}
                  />
                  <button type="button" onClick={() => removeClass(cls.id)} className="text-slate-400 hover:text-rose-500 cursor-pointer shrink-0" title="Delete class">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                  <div className="px-2 py-1.5 border-b border-slate-200 dark:border-slate-800 space-y-1 min-h-[1.75rem]">
                    {cls.attributes.map((attr) => (
                      <div key={attr.id} className="flex items-center gap-1">
                        <select
                          value={attr.visibility}
                          onChange={(e) => updateClass(cls.id, (c) => ({ ...c, attributes: c.attributes.map((a) => (a.id === attr.id ? { ...a, visibility: e.target.value as Visibility } : a)) }))}
                          title={VISIBILITY_LABEL[attr.visibility]}
                          className="text-[10px] bg-transparent text-slate-400 cursor-pointer"
                        >
                          <option value="+" title={VISIBILITY_LABEL['+']}>+</option>
                          <option value="-" title={VISIBILITY_LABEL['-']}>-</option>
                          <option value="#" title={VISIBILITY_LABEL['#']}>#</option>
                        </select>
                        <input
                          type="text"
                          value={attr.name}
                          onChange={(e) => updateClass(cls.id, (c) => ({ ...c, attributes: c.attributes.map((a) => (a.id === attr.id ? { ...a, name: e.target.value } : a)) }))}
                          placeholder="name"
                          className="min-w-0 flex-1 bg-transparent text-[11px] text-slate-700 dark:text-slate-200 focus:outline-none"
                        />
                        <span className="text-[10px] text-slate-400">:</span>
                        <input
                          type="text"
                          value={attr.type}
                          onChange={(e) => updateClass(cls.id, (c) => ({ ...c, attributes: c.attributes.map((a) => (a.id === attr.id ? { ...a, type: e.target.value } : a)) }))}
                          placeholder="type"
                          className="w-14 bg-transparent text-[11px] text-slate-500 dark:text-slate-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => updateClass(cls.id, (c) => ({ ...c, attributes: c.attributes.filter((a) => a.id !== attr.id) }))}
                          className="text-slate-300 hover:text-rose-500 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => updateClass(cls.id, (c) => ({ ...c, attributes: [...c.attributes, { id: newId('attr'), visibility: '-', name: 'attribute', type: 'string' }] }))}
                      className="text-[10px] font-bold text-cyan-600 hover:text-cyan-700 cursor-pointer"
                    >
                      + attribute
                    </button>
                  </div>

                  <div className="px-2 py-1.5 space-y-1 min-h-[1.75rem]">
                    {cls.methods.map((m) => (
                      <div key={m.id} className="flex items-center gap-1">
                        <select
                          value={m.visibility}
                          onChange={(e) => updateClass(cls.id, (c) => ({ ...c, methods: c.methods.map((mm) => (mm.id === m.id ? { ...mm, visibility: e.target.value as Visibility } : mm)) }))}
                          title={VISIBILITY_LABEL[m.visibility]}
                          className="text-[10px] bg-transparent text-slate-400 cursor-pointer"
                        >
                          <option value="+" title={VISIBILITY_LABEL['+']}>+</option>
                          <option value="-" title={VISIBILITY_LABEL['-']}>-</option>
                          <option value="#" title={VISIBILITY_LABEL['#']}>#</option>
                        </select>
                        <input
                          type="text"
                          value={m.name}
                          onChange={(e) => updateClass(cls.id, (c) => ({ ...c, methods: c.methods.map((mm) => (mm.id === m.id ? { ...mm, name: e.target.value } : mm)) }))}
                          placeholder="method"
                          className="min-w-0 flex-1 bg-transparent text-[11px] text-slate-700 dark:text-slate-200 focus:outline-none"
                        />
                        <span className="text-[10px] text-slate-400">(</span>
                        <input
                          type="text"
                          value={m.params}
                          onChange={(e) => updateClass(cls.id, (c) => ({ ...c, methods: c.methods.map((mm) => (mm.id === m.id ? { ...mm, params: e.target.value } : mm)) }))}
                          placeholder="params"
                          className="w-10 bg-transparent text-[10px] text-slate-500 dark:text-slate-400 focus:outline-none"
                        />
                        <span className="text-[10px] text-slate-400">)</span>
                        <button
                          type="button"
                          onClick={() => updateClass(cls.id, (c) => ({ ...c, methods: c.methods.filter((mm) => mm.id !== m.id) }))}
                          className="text-slate-300 hover:text-rose-500 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => updateClass(cls.id, (c) => ({ ...c, methods: [...c.methods, { id: newId('meth'), visibility: '+', name: 'method', params: '', returnType: 'void' }] }))}
                      className="text-[10px] font-bold text-cyan-600 hover:text-cyan-700 cursor-pointer"
                    >
                      + method
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}

        {design.relationships.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Relationships</span>
            {design.relationships.map((rel) => (
              <div key={rel.id} className="flex items-center gap-1.5 flex-wrap bg-slate-50 dark:bg-slate-800/50 rounded-lg px-2.5 py-1.5">
                <select
                  value={rel.fromId}
                  onChange={(e) => updateRelationship(rel.id, { fromId: e.target.value })}
                  className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 cursor-pointer"
                >
                  {design.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select
                  value={rel.type}
                  onChange={(e) => updateRelationship(rel.id, { type: e.target.value as RelType })}
                  title={REL_META[rel.type].hint}
                  className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 cursor-pointer"
                >
                  {(Object.keys(REL_META) as RelType[]).map((t) => (
                    <option key={t} value={t}>{REL_META[t].symbol} {REL_META[t].label}</option>
                  ))}
                </select>
                <select
                  value={rel.toId}
                  onChange={(e) => updateRelationship(rel.id, { toId: e.target.value })}
                  className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 cursor-pointer"
                >
                  {design.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input
                  type="text"
                  value={rel.label || ''}
                  onChange={(e) => updateRelationship(rel.id, { label: e.target.value })}
                  placeholder="label (optional)"
                  className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 w-28"
                />
                <button type="button" onClick={() => removeRelationship(rel.id)} className="ml-auto text-slate-400 hover:text-rose-500 cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {editingRel && editingRelData && createPortal(
        <div
          className="fixed z-[9999] w-56 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl p-3 space-y-2"
          style={{
            left: Math.max(8, Math.min(editingRel.x, window.innerWidth - 232)),
            top: Math.max(8, Math.min(editingRel.y, window.innerHeight - 200)),
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 truncate">{REL_META[editingRelData.type].label}</span>
            <button type="button" onClick={() => setEditingRel(null)} className="text-slate-400 hover:text-rose-500 cursor-pointer shrink-0">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 mb-0.5">From</label>
            <select
              value={editingRelData.fromId}
              onChange={(e) => updateRelationship(editingRelData.id, { fromId: e.target.value })}
              className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-1 cursor-pointer"
            >
              {design.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 mb-0.5">To</label>
            <select
              value={editingRelData.toId}
              onChange={(e) => updateRelationship(editingRelData.id, { toId: e.target.value })}
              className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-1 cursor-pointer"
            >
              {design.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <button
            type="button"
            onClick={() => { removeRelationship(editingRelData.id); setEditingRel(null); }}
            className="w-full inline-flex items-center justify-center gap-1.5 text-[11px] font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg py-1.5 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" /> Remove relationship
          </button>
        </div>,
        document.body,
      )}
    </div>
  );
}

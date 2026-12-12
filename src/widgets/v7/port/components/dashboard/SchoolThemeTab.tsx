/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Sparkles, CheckCircle, AlertCircle, Save, RotateCcw, Plus, Trash2, Table, LayoutList } from 'lucide-react';
import { getSchoolTheme, fetchSchoolTheme, saveSchoolTheme, SchoolTheme } from '../../utils/schoolThemeUtils';
import { appConfirm } from '../../utils/appDialog';

interface SchoolThemeTabProps {
  schoolId: string;
}

/**
 * A tabbed table interface for managing a school-wide theme/charter.
 * Supports viewing all points in a horizontal table going across, or
 * selecting individual strand tabs along the top.
 */
export function SchoolThemeTab({ schoolId }: SchoolThemeTabProps) {
  const [theme, setTheme] = useState<SchoolTheme>(() => getSchoolTheme(schoolId));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | number>('all');
  const [newPointDraft, setNewPointDraft] = useState('');
  const [newDescDraft, setNewDescDraft] = useState('');

  useEffect(() => {
    fetchSchoolTheme(schoolId).then(setTheme).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schoolId]);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await saveSchoolTheme(theme, schoolId);
      setMessage({ text: 'School theme saved successfully!', type: 'success' });
    } catch (err) {
      setMessage({ text: 'Failed to save school theme.', type: 'error' });
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  const handleClearAll = async () => {
    if (theme.points.length === 0 && !theme.name) return;
    if (!(await appConfirm('Clear the school theme name and every point? Click Save afterwards to keep it cleared.'))) return;
    setTheme({ name: '', points: [], descriptions: {} });
    setActiveTab('all');
  };

  const handleAddPoint = () => {
    const trimmed = newPointDraft.trim();
    if (!trimmed) return;
    if (theme.points.some((p) => p.toLowerCase() === trimmed.toLowerCase())) {
      setNewPointDraft('');
      setNewDescDraft('');
      return;
    }
    const newPoints = [...theme.points, trimmed];
    const newDescriptions = { ...(theme.descriptions || {}) };
    if (newDescDraft.trim()) {
      newDescriptions[trimmed] = newDescDraft.trim();
    }
    setTheme((prev) => ({ ...prev, points: newPoints, descriptions: newDescriptions }));
    setNewPointDraft('');
    setNewDescDraft('');
    setActiveTab('all');
  };

  const handleRemovePoint = (point: string) => {
    setTheme((prev) => {
      const descriptions = { ...(prev.descriptions || {}) };
      delete descriptions[point];
      const nextPoints = prev.points.filter((p) => p !== point);
      return { ...prev, points: nextPoints, descriptions };
    });
    if (typeof activeTab === 'number') {
      setActiveTab('all');
    }
  };

  const handleRenamePoint = (index: number, newLabel: string) => {
    const trimmed = newLabel.trim();
    const oldLabel = theme.points[index];
    if (!trimmed || trimmed === oldLabel) return;
    setTheme((prev) => {
      const points = [...prev.points];
      points[index] = trimmed;
      const descriptions = { ...(prev.descriptions || {}) };
      if (oldLabel in descriptions) {
        descriptions[trimmed] = descriptions[oldLabel];
        delete descriptions[oldLabel];
      }
      return { ...prev, points, descriptions };
    });
  };

  const handleUpdateDescription = (point: string, description: string) => {
    setTheme((prev) => ({ ...prev, descriptions: { ...(prev.descriptions || {}), [point]: description } }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 flex-wrap gap-3">
        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>School Theme & Strands</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5 max-w-xl">
            Define a shared set of theme points and strands for your whole-school teaching & learning charter. These appear as tags across Schemes of Work and Lesson Plans.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleClearAll}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer border border-slate-700"
            title="Clear the theme name and every point"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-black rounded-xl transition-all shadow-md cursor-pointer"
          >
            <Save className="w-4 h-4 text-emerald-300" />
            <span>{saving ? 'Saving...' : 'Save'}</span>
          </button>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-xl border flex items-center gap-2 text-xs font-bold ${
          message.type === 'success' ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300' : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
        }`}>
          {message.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Main Configuration Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
        {/* Theme Name Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center bg-slate-950/60 p-4 rounded-xl border border-slate-800">
          <div>
            <label className="block text-[11px] font-black text-amber-400 uppercase tracking-wider">Theme / Charter Name</label>
            <p className="text-[10px] text-slate-400 mt-0.5">Shown as this field's title across all planning tools.</p>
          </div>
          <div className="md:col-span-2">
            <input
              type="text"
              value={theme.name}
              onChange={(e) => setTheme((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="e.g. Our 7-Point Charter, Learning Powers, CS Pillars…"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm font-bold text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* Tab Strip Along the Top */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Table className="w-3.5 h-3.5 text-amber-500" />
              Theme Strands ({theme.points.length})
            </span>
            <span className="text-[10px] text-slate-500 font-medium">Select a tab or view the full table along</span>
          </div>

          {/* Horizontal Tabs along the top */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-slate-700">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800 hover:border-slate-700'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>All Strands Table</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                activeTab === 'all' ? 'bg-amber-800/80 text-amber-100' : 'bg-slate-800 text-slate-400'
              }`}>
                {theme.points.length}
              </span>
            </button>

            {theme.points.map((point, idx) => {
              const isSelected = activeTab === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveTab(idx)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span className="text-[10px] opacity-75 font-mono">#{idx + 1}</span>
                  <span className="truncate max-w-[120px]">{point}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content 1: Tabbed Table along across columns */}
          {activeTab === 'all' ? (
            <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-900/90 border-b border-slate-800 text-slate-400 font-extrabold uppercase text-[10px] tracking-wider">
                      <th className="py-2.5 px-3 w-12 text-center">No.</th>
                      <th className="py-2.5 px-3 w-48">Theme Strand / Title</th>
                      <th className="py-2.5 px-3">Elaboration & In-Lesson Meaning</th>
                      <th className="py-2.5 px-3 w-16 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {theme.points.map((point, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                        <td className="py-2 px-3 text-center font-bold text-amber-500 text-xs font-mono">
                          {idx + 1}
                        </td>
                        <td className="py-2 px-3 align-top">
                          <input
                            type="text"
                            defaultValue={point}
                            onBlur={(e) => handleRenamePoint(idx, e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') { e.preventDefault(); (e.target as HTMLInputElement).blur(); }
                            }}
                            className="w-full bg-slate-900 border border-slate-700/80 focus:border-amber-500 rounded-lg px-2.5 py-1.5 text-xs font-bold text-amber-200 focus:outline-none"
                            placeholder="Strand Name..."
                          />
                        </td>
                        <td className="py-2 px-3 align-top">
                          <textarea
                            value={theme.descriptions?.[point] || ''}
                            onChange={(e) => handleUpdateDescription(point, e.target.value)}
                            rows={1}
                            placeholder="Optional elaboration — what this point means or looks like in a lesson…"
                            className="w-full bg-slate-900 border border-slate-700/80 focus:border-amber-500 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none resize-y min-h-[32px]"
                          />
                        </td>
                        <td className="py-2 px-3 text-center align-middle">
                          <button
                            type="button"
                            onClick={() => handleRemovePoint(point)}
                            className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg cursor-pointer transition-colors inline-flex items-center justify-center"
                            title={`Remove "${point}"`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}

                    {theme.points.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-slate-500 italic text-xs">
                          No theme strands configured yet. Add your first strand below.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Quick Add Row in Table Footer */}
              <div className="bg-slate-900/70 border-t border-slate-800 p-3 flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider shrink-0 flex items-center gap-1">
                  <Plus className="w-3 h-3" /> Quick Add Strand:
                </span>
                <input
                  type="text"
                  value={newPointDraft}
                  onChange={(e) => setNewPointDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddPoint(); } }}
                  placeholder="New strand name (e.g. Critical Thinking)…"
                  className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500 flex-1 min-w-[160px]"
                />
                <input
                  type="text"
                  value={newDescDraft}
                  onChange={(e) => setNewDescDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddPoint(); } }}
                  placeholder="Optional elaboration description…"
                  className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500 flex-2 min-w-[200px]"
                />
                <button
                  type="button"
                  onClick={handleAddPoint}
                  disabled={!newPointDraft.trim()}
                  className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0"
                >
                  Add Strand
                </button>
              </div>
            </div>
          ) : (
            /* Tab Content 2: Focused Single Strand Tab View */
            typeof activeTab === 'number' && theme.points[activeTab] && (
              <div className="bg-slate-950 border border-amber-900/60 rounded-xl p-4 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold">
                      Strand #{activeTab + 1}
                    </span>
                    <span className="text-sm font-extrabold text-white">
                      {theme.points[activeTab]}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRemovePoint(theme.points[activeTab])}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-rose-400 hover:bg-rose-950/50 border border-rose-900/50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove Strand
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Strand Title / Name</label>
                    <input
                      type="text"
                      defaultValue={theme.points[activeTab]}
                      onBlur={(e) => handleRenamePoint(activeTab, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') { e.preventDefault(); (e.target as HTMLInputElement).blur(); }
                      }}
                      className="w-full bg-slate-900 border border-slate-700 focus:border-amber-500 rounded-xl px-3 py-2 text-sm font-bold text-amber-200 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">In-Lesson Meaning & Elaboration</label>
                    <textarea
                      value={theme.descriptions?.[theme.points[activeTab]] || ''}
                      onChange={(e) => handleUpdateDescription(theme.points[activeTab], e.target.value)}
                      rows={3}
                      placeholder="Explain what this strand means or what students/teachers do in lessons..."
                      className="w-full bg-slate-900 border border-slate-700 focus:border-amber-500 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setActiveTab(activeTab > 0 ? activeTab - 1 : 'all')}
                    className="px-3 py-1.5 text-xs font-bold text-slate-400 hover:text-white bg-slate-900 rounded-lg cursor-pointer"
                  >
                    ← Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('all')}
                    className="px-3 py-1.5 text-xs font-bold text-amber-400 hover:text-amber-300 cursor-pointer"
                  >
                    Back to Full Table
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab(activeTab < theme.points.length - 1 ? activeTab + 1 : 'all')}
                    className="px-3 py-1.5 text-xs font-bold text-slate-400 hover:text-white bg-slate-900 rounded-lg cursor-pointer"
                  >
                    Next →
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Save, FolderOpen, Loader2, Trash2, AlertCircle } from 'lucide-react';
import { API_BASE } from '../../../utils/api';
import { getFreshIdToken } from '../../../utils/firebaseClient';
import { MindMapData } from '../../../types';

interface LibraryItem {
  id: string;
  title: string;
  updatedAt: string | null;
  nodeCount: number;
}

interface MindMapLibraryModalProps {
  isOpen: boolean;
  mode: 'save' | 'load';
  onClose: () => void;
  currentTitle: string;
  /** The mind map's own current shapes/nodes/drawings data — required to
      actually save anything; save mode is unusable without it. */
  mindMapData: MindMapData;
  onSaved: (title: string) => void;
  onLoad: (mindMapData: MindMapData) => void;
}

async function authedFetch(path: string, options: RequestInit = {}) {
  const token = await getFreshIdToken();
  const schoolId = (typeof localStorage !== 'undefined' && localStorage.getItem('cs_school_id')) || 'default-school';
  return fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token || ''}`,
      'x-school-id': schoolId,
      ...(options.headers || {}),
    },
  });
}

/**
 * Personal Mind Map library — save the current map to the signed-in user's
 * own account (reusable from any curriculum page, on any device, just by
 * logging in) or load one saved previously. Separate from the widget's own
 * autosave, which stays scoped to whichever curriculum page it's placed on.
 */
export function MindMapLibraryModal({ isOpen, mode, onClose, currentTitle, mindMapData, onSaved, onLoad }: MindMapLibraryModalProps) {
  const [saveTitle, setSaveTitle] = useState(currentTitle);
  const [isSaving, setIsSaving] = useState(false);
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [isListLoading, setIsListLoading] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && mode === 'save') {
      setSaveTitle(currentTitle);
      setError(null);
    }
  }, [isOpen, mode, currentTitle]);

  useEffect(() => {
    if (!isOpen || mode !== 'load') return;
    let cancelled = false;
    setIsListLoading(true);
    setError(null);
    authedFetch('/api/my-mind-maps')
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data?.items) setItems(data.items);
        else setError(data?.error || 'Failed to load your saved mind maps.');
      })
      .catch(() => { if (!cancelled) setError('Failed to load your saved mind maps.'); })
      .finally(() => { if (!cancelled) setIsListLoading(false); });
    return () => { cancelled = true; };
  }, [isOpen, mode]);

  if (!isOpen) return null;

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    try {
      const res = await authedFetch('/api/my-mind-maps', {
        method: 'POST',
        body: JSON.stringify({ title: saveTitle.trim() || 'Untitled Mind Map', mindMapData }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to save.');
      onSaved(data.title);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save this mind map to your library.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoad = async (id: string) => {
    setLoadingId(id);
    setError(null);
    try {
      const res = await authedFetch(`/api/my-mind-maps/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to load.');
      onLoad(data.mindMapData);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load this saved mind map.');
    } finally {
      setLoadingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await authedFetch(`/api/my-mind-maps/${id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((it) => it.id !== id));
    } catch {
      setError('Failed to delete this saved mind map.');
    } finally {
      setDeletingId(null);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100010] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-5 shadow-2xl text-slate-200 max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
            {mode === 'save' ? <Save className="w-4 h-4 text-emerald-400" /> : <FolderOpen className="w-4 h-4 text-amber-400" />}
            {mode === 'save' ? 'Save to My Mind Map Library' : 'Open from My Mind Map Library'}
          </h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="mb-3 flex items-start gap-2 text-[11px] text-rose-300 bg-rose-950/40 border border-rose-800/60 rounded-xl p-2.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {mode === 'save' ? (
          <div className="space-y-3">
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1.5">Name</label>
              <input
                type="text"
                value={saveTitle}
                onChange={(e) => setSaveTitle(e.target.value)}
                autoFocus
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                placeholder="e.g. Photosynthesis Overview"
              />
            </div>
            <p className="text-[11px] text-slate-500">
              Saves a copy of this mind map to your own account — you'll be able to load it back onto any curriculum page just by signing in. This doesn't affect the copy already saved on this page.
            </p>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white rounded-xl text-xs font-black transition-all cursor-pointer"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isSaving ? 'Saving…' : 'Save to My Library'}
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-2">
            {isListLoading ? (
              <div className="py-10 flex items-center justify-center text-slate-400">
                <Loader2 className="w-5 h-5 animate-spin" />
              </div>
            ) : items.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                You haven't saved any mind maps yet. Use "Save to My Mind Map Library" from the toolbar first.
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-2.5 bg-slate-800/60 border border-slate-700 rounded-xl hover:border-amber-500/60 transition-all"
                >
                  <button
                    type="button"
                    onClick={() => handleLoad(item.id)}
                    disabled={loadingId === item.id}
                    className="flex-1 text-left overflow-hidden pr-2 cursor-pointer disabled:opacity-60"
                  >
                    <span className="block text-xs font-bold text-white truncate">{item.title}</span>
                    <span className="block text-[10px] text-slate-400 mt-0.5">
                      {item.nodeCount} node{item.nodeCount === 1 ? '' : 's'}
                      {item.updatedAt ? ` · saved ${new Date(item.updatedAt).toLocaleDateString()}` : ''}
                    </span>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    {loadingId === item.id && <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />}
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingId === item.id}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                      title="Delete from library"
                    >
                      {deletingId === item.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

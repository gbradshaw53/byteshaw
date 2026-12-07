/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, X, Loader2, Wand2, AlertTriangle } from 'lucide-react';
import { PrepCodingQuestion } from '../../../../typesPrepCoding';
import { generatePrepQuestions, GenerateOptions } from './prepCodingApi';
import { PrepMarkdown } from './PrepMarkdown';
import { DIFFICULTY } from './prepCodingTheme';

type Draft = Omit<PrepCodingQuestion, 'id'>;

/** Teacher asks the AI for questions on a topic, previews them, ticks the
 * ones to keep and adds them. Nothing is added without the teacher's say. */
export function PrepCodingAiGenerateModal({ onAdd, onClose }: { onAdd: (qs: Draft[]) => void; onClose: () => void }) {
  const [opts, setOpts] = useState<GenerateOptions>({ topic: '', count: 3, difficulty: 'mixed', level: 'gcse', language: 'Python', notes: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [keep, setKeep] = useState<Set<number>>(new Set());

  const run = async () => {
    if (!opts.topic.trim() || busy) return;
    setBusy(true); setError(null);
    try {
      const qs = await generatePrepQuestions(opts);
      setDrafts(qs);
      setKeep(new Set(qs.map((_, i) => i)));
    } catch (e) { setError(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };
  const field = 'w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-800 dark:text-white';
  const label = 'block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1';

  return createPortal(
    <div className="fixed inset-0 z-[12000] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-4xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5"><Sparkles className="w-6 h-6" /><div><h3 className="font-black">Generate questions with AI</h3><p className="text-xs opacity-90">Review every question before adding it</p></div></div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/20 cursor-pointer"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-5 grid md:grid-cols-[18rem_1fr] gap-5 overflow-y-auto">
          <div className="space-y-3">
            <div><label className={label}>Topic</label><input value={opts.topic} onChange={(e) => setOpts({ ...opts, topic: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && run()} placeholder="e.g. while loops and input validation" className={field} /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><label className={label}>How many</label><select value={opts.count} onChange={(e) => setOpts({ ...opts, count: Number(e.target.value) })} className={field}>{[1, 2, 3, 4, 5, 6, 8].map((n) => <option key={n} value={n}>{n}</option>)}</select></div>
              <div><label className={label}>Language</label><select value={opts.language} onChange={(e) => setOpts({ ...opts, language: e.target.value })} className={field}>{['Python', 'JavaScript', 'Java', 'C#', 'pseudocode'].map((l) => <option key={l}>{l}</option>)}</select></div>
            </div>
            <div><label className={label}>Level</label><select value={opts.level} onChange={(e) => setOpts({ ...opts, level: e.target.value as GenerateOptions['level'] })} className={field}><option value="ks3">KS3 (beginners)</option><option value="gcse">GCSE</option><option value="alevel">A-level</option></select></div>
            <div>
              <label className={label}>Difficulty</label>
              <div className="flex flex-wrap gap-1.5">
                {(['mixed', 'easy', 'medium', 'hard'] as const).map((d) => (
                  <button key={d} type="button" onClick={() => setOpts({ ...opts, difficulty: d })} className={`px-2.5 py-1 rounded-full border text-[11px] font-black cursor-pointer ${opts.difficulty === d ? (d === 'mixed' ? 'bg-slate-800 text-white border-slate-800' : DIFFICULTY[d].pill + ' ring-2 ring-offset-1 ring-slate-300') : 'border-slate-200 dark:border-slate-700 text-slate-500'}`}>{d === 'mixed' ? 'Mixed' : DIFFICULTY[d].label}</button>
                ))}
              </div>
            </div>
            <div><label className={label}>Extra notes (optional)</label><textarea value={opts.notes} onChange={(e) => setOpts({ ...opts, notes: e.target.value })} rows={3} placeholder="e.g. use a shopping theme; no lists yet" className={field} /></div>
            <button onClick={run} disabled={!opts.topic.trim() || busy} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white text-sm font-black disabled:opacity-40 cursor-pointer">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}{busy ? 'Writing questions…' : drafts.length ? 'Generate again' : 'Generate'}
            </button>
            {error && <p className="flex items-start gap-1.5 text-xs font-semibold text-rose-600"><AlertTriangle className="w-4 h-4 shrink-0" />{error}</p>}
          </div>

          <div className="space-y-3 min-w-0">
            {drafts.length === 0 && !busy && <div className="h-full min-h-[200px] rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center text-center text-sm text-slate-400 p-6">Pick a topic and press Generate. Each question comes with starter code, a hint, a mark scheme and a model answer.</div>}
            {drafts.map((q, i) => (
              <label key={i} className={`block rounded-2xl border-2 p-3 cursor-pointer transition-colors ${keep.has(i) ? 'border-violet-400 bg-violet-50/50 dark:bg-violet-950/20' : 'border-slate-200 dark:border-slate-700 opacity-60'}`}>
                <div className="flex items-center gap-2 mb-2">
                  <input type="checkbox" checked={keep.has(i)} onChange={() => setKeep((s) => { const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); return n; })} />
                  <b className="text-sm text-slate-800 dark:text-white flex-1 truncate">{q.title || `Question ${i + 1}`}</b>
                  {q.difficulty && <span className={`px-1.5 rounded-md border text-[10px] font-bold ${DIFFICULTY[q.difficulty].pill}`}>{DIFFICULTY[q.difficulty].label}</span>}
                  <span className="text-[11px] font-bold text-slate-400">{q.maxMarks} marks</span>
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-200"><PrepMarkdown text={q.prompt} /></div>
                {q.markScheme && <p className="mt-2 text-[11px] text-violet-700 dark:text-violet-300"><b>Mark scheme:</b> {q.markScheme}</p>}
              </label>
            ))}
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2 bg-slate-50 dark:bg-slate-900/60">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">Cancel</button>
          <button disabled={keep.size === 0} onClick={() => onAdd(drafts.filter((_, i) => keep.has(i)))} className="px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white text-sm font-black disabled:opacity-40 cursor-pointer">
            Add {keep.size || ''} question{keep.size === 1 ? '' : 's'}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

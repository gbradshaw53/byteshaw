import React, { type RefObject } from 'react';
import { Plus, Trash2, GripVertical, Download, Upload, Target, CalendarClock, Sparkles, ExternalLink } from 'lucide-react';
import { CurriculumBlock, RevisionTopic } from '../types';
import { PRIORITY_STYLES } from './revisionPlannerHelpers';

interface RevisionPlannerSetupViewProps {
  block: CurriculumBlock;
  allBlocks: CurriculumBlock[];
  topics: RevisionTopic[];
  examDate: string | null;
  examLabel?: string;
  specUrl?: string;
  specLabel?: string;
  importError: string | null;
  fileInputRef: RefObject<HTMLInputElement>;
  handleImportFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  exportTopicsJson: () => void;
  triggerImport: () => void;
  loadEdexcelSpec: () => void;
  setMode: (mode: 'plan' | 'setup') => void;
  updateData: (patch: Partial<NonNullable<CurriculumBlock['revisionPlannerData']>>) => void;
  moveTopic: (index: number, dir: -1 | 1) => void;
  updateTopic: (id: string, patch: Partial<RevisionTopic>) => void;
  deleteTopic: (id: string) => void;
  addTopic: () => void;
}

/** Teacher "setup" mode of the Revision Planner: the editable topic list. */
export function RevisionPlannerSetupView({
  block,
  allBlocks,
  topics,
  examDate,
  examLabel,
  specUrl,
  specLabel,
  importError,
  fileInputRef,
  handleImportFile,
  exportTopicsJson,
  triggerImport,
  loadEdexcelSpec,
  setMode,
  updateData,
  moveTopic,
  updateTopic,
  deleteTopic,
  addTopic,
}: RevisionPlannerSetupViewProps) {
  return (
    // draggable={false} (+ swallowing dragstart) stops the curriculum
    // grid's own "drag this whole widget to reorder it" behaviour
    // (CurriculumGridView.tsx sets draggable on every block's outer
    // card in teacher/admin mode) from hijacking a click-drag gesture
    // that started on something inside this widget — most visibly the
    // topic reorder handles, which otherwise dragged the WHOLE widget
    // card around the page instead of just reordering a topic.
    <div className="space-y-4" draggable={false} onDragStart={(e) => e.stopPropagation()}>
      <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={handleImportFile} />

      <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-fuchsia-600 via-purple-600 to-indigo-600 p-5 text-white shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center shrink-0">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black">Revision Topics</h3>
              <p className="text-[11px] text-white/80">Every student builds their own calendar from this list — edit it any time.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={loadEdexcelSpec}
              title="Replace the topic list with the full official Edexcel GCSE Computer Science specification, broken into individual revisable content points (not whole units)"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-400 text-emerald-950 hover:bg-emerald-300 rounded-lg text-[11px] font-black cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" /> Load Edexcel GCSE CS Spec
            </button>
            <button
              onClick={exportTopicsJson}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/15 hover:bg-white/25 backdrop-blur rounded-lg text-[11px] font-bold cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> Export JSON
            </button>
            <button
              onClick={triggerImport}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/15 hover:bg-white/25 backdrop-blur rounded-lg text-[11px] font-bold cursor-pointer transition-colors"
            >
              <Upload className="w-3.5 h-3.5" /> Upload JSON
            </button>
            <button
              onClick={() => setMode('plan')}
              className="px-3 py-1.5 bg-white text-fuchsia-700 rounded-lg text-[11px] font-black hover:bg-white/90 cursor-pointer transition-colors"
            >
              Preview student view
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-4 bg-white/10 backdrop-blur rounded-xl px-3 py-2 w-fit">
          <CalendarClock className="w-4 h-4 text-white/80" />
          <label className="text-[11px] font-bold text-white/80 uppercase tracking-wide">Exam date</label>
          <input
            type="date"
            value={examDate || ''}
            onChange={(e) => updateData({ examDate: e.target.value || undefined })}
            className="border-0 bg-white/90 text-slate-800 rounded-lg px-2 py-1 text-xs font-bold"
          />
          <input
            type="text"
            value={examLabel || ''}
            onChange={(e) => updateData({ examLabel: e.target.value || undefined })}
            placeholder="Exam"
            title='What the countdown calls this date — e.g. "January Mock" to reuse this plan for a mock exam window'
            className="w-28 border-0 bg-white/90 text-slate-800 rounded-lg px-2 py-1 text-xs font-bold placeholder:text-slate-400"
          />
          <span className="text-[10px] text-white/70">Calendar stops here, or shows 8 weeks ahead if unset.</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-2 bg-white/10 backdrop-blur rounded-xl px-3 py-2 w-fit">
          <ExternalLink className="w-4 h-4 text-white/80" />
          <label className="text-[11px] font-bold text-white/80 uppercase tracking-wide">Spec link</label>
          <input
            type="url"
            value={specUrl || ''}
            onChange={(e) => updateData({ specUrl: e.target.value.trim() || undefined })}
            placeholder="e.g. the Edexcel GCSE CS spec PDF"
            className="w-56 border-0 bg-white/90 text-slate-800 rounded-lg px-2 py-1 text-xs placeholder:text-slate-400"
          />
          <input
            type="text"
            value={specLabel || ''}
            onChange={(e) => updateData({ specLabel: e.target.value || undefined })}
            placeholder="Edexcel Spec"
            className="w-32 border-0 bg-white/90 text-slate-800 rounded-lg px-2 py-1 text-xs font-bold placeholder:text-slate-400"
          />
          <span className="text-[10px] text-white/70">Shown as a button students can open any time.</span>
        </div>
      </div>

      {importError && (
        <p className="text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl px-3 py-2">{importError}</p>
      )}

      <div className="space-y-2.5">
        {topics.map((topic, idx) => {
          const style = PRIORITY_STYLES[topic.priority];
          const Icon = style.icon;
          return (
            <div key={topic.id} className={`flex items-start gap-2 p-3.5 bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 rounded-xl ${style.card}`}>
              <div className="flex flex-col items-center gap-1 pt-1 shrink-0">
                <button onClick={() => moveTopic(idx, -1)} disabled={idx === 0} className="text-slate-300 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer">
                  <GripVertical className="w-3.5 h-3.5" />
                </button>
                <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${style.solid} flex items-center justify-center text-white shrink-0`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="flex-1 space-y-2">
                <input
                  type="text"
                  value={topic.title}
                  onChange={(e) => updateTopic(topic.id, { title: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-lg px-2.5 py-1.5 text-xs font-bold"
                  placeholder="Topic title"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={topic.priority}
                    onChange={(e) => updateTopic(topic.id, { priority: e.target.value as RevisionTopic['priority'] })}
                    className={`border rounded-lg px-2 py-1 text-[11px] font-bold ${style.chip}`}
                  >
                    <option value="high">🔥 High priority</option>
                    <option value="medium">⚡ Medium priority</option>
                    <option value="low">🌿 Low priority</option>
                  </select>
                  <div className="flex-1 min-w-[160px] relative">
                    <ExternalLink className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="url"
                      value={topic.url || ''}
                      onChange={(e) => updateTopic(topic.id, { url: e.target.value.trim() || undefined })}
                      className="w-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-lg pl-6 pr-2.5 py-1 text-[11px]"
                      placeholder="Link a revision resource (URL, optional)"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  value={topic.notes || ''}
                  onChange={(e) => updateTopic(topic.id, { notes: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-lg px-2.5 py-1.5 text-[11px]"
                  placeholder="Notes / spec reference (optional)"
                />
                <details className="text-[10px]">
                  <summary className="cursor-pointer text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 select-none">
                    Or link an existing widget from this curriculum instead
                  </summary>
                  <select
                    value={topic.linkedBlockId || ''}
                    onChange={(e) => updateTopic(topic.id, { linkedBlockId: e.target.value || undefined })}
                    className="w-full mt-1.5 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-lg px-2 py-1 text-[11px]"
                  >
                    <option value="">No linked widget</option>
                    {allBlocks.filter((b) => b.id !== block.id).map((b) => (
                      <option key={b.id} value={b.id}>{b.title || b.id}</option>
                    ))}
                  </select>
                  {allBlocks.length === 0 && (
                    <p className="text-slate-400 italic mt-1">No other widgets found in this curriculum yet — a URL above works everywhere, including inside a Card Deck slide.</p>
                  )}
                </details>
              </div>
              <button onClick={() => deleteTopic(topic.id)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg cursor-pointer shrink-0">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
        {topics.length === 0 && (
          <div className="text-center p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            <Sparkles className="w-8 h-8 text-fuchsia-300 dark:text-fuchsia-700 mx-auto mb-2" />
            <p className="text-xs text-slate-400 italic">No topics yet — add the key things students need to revise, or upload a JSON list.</p>
          </div>
        )}
      </div>

      <button
        onClick={addTopic}
        className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-500 hover:to-purple-500 text-white rounded-xl text-xs font-black cursor-pointer transition-all shadow-md shadow-fuchsia-950/20"
      >
        <Plus className="w-3.5 h-3.5" /> Add Topic
      </button>
    </div>
  );
}

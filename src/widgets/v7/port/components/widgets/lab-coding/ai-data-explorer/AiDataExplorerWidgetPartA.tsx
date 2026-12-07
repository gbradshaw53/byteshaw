// Split out of AiDataExplorerWidget.tsx (copied from CompshawV7) to keep files under 500 lines.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Database, Sparkles, ShieldAlert, Loader2, Download, RotateCcw, BookOpen } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../../utils/safeStorage';
import type { AiDataExplorerWidgetState } from './useAiDataExplorerWidget';
import { type Dataset, EXAMPLE_TOPICS, DatasetPanel } from './aiDataExplorerWidgetParts';

export function AiDataExplorerWidgetPartA({ s }: { s: AiDataExplorerWidgetState }) {
  const { block, isTeacherMode, isEditingSettings, data, persist, title, topic, setTopic, isGenerating, dataset, redirectMessage, dataset2, isGenerating2, handleGenerate, handleGenerateSecond, handleDownload, chartColumn, chartColumn2 } = s;
  return (
    <>
      <div className="px-5 py-4 border-b border-slate-800 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-sky-500/15 flex items-center justify-center shrink-0">
          <Database className="w-4.5 h-4.5 text-sky-400" />
        </div>
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-sky-400">Year 8 · AI Data Explorer</span>
          <h2 className="text-base font-black text-white mt-0.5">{title}</h2>
        </div>
      </div>

      {isTeacherMode && isEditingSettings && (
        <div className="p-4 border-b border-slate-800 bg-slate-900/60 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1">Widget Title</label>
            <input
              type="text"
              value={data.title || ''}
              onChange={(e) => persist({ title: e.target.value })}
              className="w-full border border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-slate-900 text-white font-bold"
              placeholder="Widget Title"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1">Instructions shown above the topic box</label>
            <textarea
              value={data.instructions || ''}
              onChange={(e) => persist({ instructions: e.target.value })}
              rows={2}
              className="w-full border border-slate-700 rounded-lg px-3 py-1.5 text-xs bg-slate-900 text-white resize-y"
            />
          </div>
          <p className="text-[10px] text-slate-500 leading-relaxed">
            Every dataset is REAL, genuine facts/statistics (populations, mountains, planets, sport records, etc.) recalled by an AI strictly limited to harmless, age-appropriate topics at a Year 8 reading level, with content-safety filtering on top — off-topic or inappropriate requests are refused and redirected, never answered. This can't be turned off per-widget. The data always includes a few deliberate PRESENTATION problems (blanks, inconsistent formatting, a duplicate row) for students to clean before analysing it — the facts themselves are never altered to create these.
          </p>
        </div>
      )}

      <div className="p-5 space-y-4">
        {data.instructions && (
          <div className="flex items-start gap-2 bg-sky-950/20 border border-sky-900/50 rounded-xl p-3">
            <Sparkles className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <p className="text-xs text-sky-200 leading-relaxed">{data.instructions}</p>
          </div>
        )}

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleGenerate(); }}
            maxLength={200}
            disabled={isGenerating}
            placeholder="What real data would you like? e.g. tallest mountains in the world"
            className="flex-1 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm bg-slate-900 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/50 disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => handleGenerate()}
            disabled={isGenerating || !topic.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-bold cursor-pointer transition-colors shrink-0"
          >
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {isGenerating ? 'Generating…' : 'Generate Data'}
          </button>
        </div>

        {!dataset && !redirectMessage && (
          <div className="flex flex-wrap gap-1.5">
            {EXAMPLE_TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => handleGenerate(t)}
                disabled={isGenerating}
                className="text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:border-sky-500 hover:text-sky-300 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                {t}
              </button>
            ))}
          </div>
        )}

        {redirectMessage && (
          <div className="flex items-start gap-2 bg-amber-950/40 border border-amber-900/60 rounded-xl p-3.5">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-200 leading-relaxed">{redirectMessage}</p>
          </div>
        )}

        {dataset && dataset.columns.length > 0 && (
          <DatasetPanel
            dataset={dataset}
            chartColumn={chartColumn}
            headerActions={
              <>
                <button
                  type="button"
                  onClick={() => handleDownload(dataset)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer transition-colors"
                  title="Download as a CSV file to open in a spreadsheet"
                >
                  <Download className="w-3.5 h-3.5" /> Download CSV
                </button>
                <button
                  type="button"
                  onClick={() => handleGenerate()}
                  disabled={isGenerating}
                  className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  title="Generate a new dataset on the same topic"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Regenerate
                </button>
                {!dataset2 && (
                  <button
                    type="button"
                    onClick={handleGenerateSecond}
                    disabled={isGenerating2}
                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white cursor-pointer transition-colors"
                    title="Generate a second, independent dataset on the same topic to compare against"
                  >
                    {isGenerating2 ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    Compare with a Second Dataset
                  </button>
                )}
              </>
            }
          />
        )}

        {dataset2 && dataset2.columns.length > 0 && (
          <div className="space-y-2 pt-1 border-t border-slate-800">
            <p className="text-[11px] text-violet-300 font-semibold pt-2">
              Comparison dataset — the same topic, pulled independently. The messy formatting/blanks will differ from the first, but the real figures (once both are cleaned) should roughly agree — a genuine extra check, not just more rows.
            </p>
            <DatasetPanel
              dataset={dataset2}
              chartColumn={chartColumn2}
              headerActions={
                <>
                  <button
                    type="button"
                    onClick={() => handleDownload(dataset2, '-comparison')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer transition-colors"
                    title="Download as a CSV file to open in a spreadsheet"
                  >
                    <Download className="w-3.5 h-3.5" /> Download CSV
                  </button>
                  <button
                    type="button"
                    onClick={handleGenerateSecond}
                    disabled={isGenerating2}
                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    title="Generate a new comparison dataset on the same topic"
                  >
                    {isGenerating2 ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                    Regenerate Comparison
                  </button>
                </>
              }
            />
          </div>
        )}

        <p className="text-[10px] text-slate-500 text-center">This tool only provides real, harmless factual data for spreadsheet practice — anything else will be politely redirected.</p>
      </div>
    </>
  );
}

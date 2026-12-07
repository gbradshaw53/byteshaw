/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Download, CheckSquare, Square } from 'lucide-react';
import { CurriculumPages } from '../../../../types';
import { CurriculumMapData } from './curriculumMapTypes';
import { YearPlannerYearGroupData } from '../../../../widgetData/toolWidgetData';
import {
  findYearPlannerSources, describeYearPlannerYearGroup,
  importYearPlannerIntoCurriculumMap, YearPlannerImportSource,
} from './curriculumMapYearPlannerImport';

interface CurriculumMapImportModalProps {
  allPages: CurriculumPages | undefined;
  data: CurriculumMapData;
  onImport: (next: CurriculumMapData) => void;
  onClose: () => void;
}

/**
 * "Import from Year Planner" — lets a teacher/admin pull the topics
 * they've already planned week-by-week in a Year Planner widget straight
 * into the Curriculum Map instead of retyping every topic a second time.
 * Two steps: pick which Year Planner (schools normally have just one, but
 * nothing stops there being more), then pick which of its year groups to
 * bring in. Each selected year group's topics get grouped by term into
 * plain checklist boxes — see curriculumMapYearPlannerImport.ts for
 * exactly how that mapping works and what it deliberately leaves alone.
 */
export function CurriculumMapImportModal({ allPages, data, onImport, onClose }: CurriculumMapImportModalProps) {
  const sources = useMemo(() => findYearPlannerSources(allPages), [allPages]);
  const [selectedSource, setSelectedSource] = useState<YearPlannerImportSource | null>(sources.length === 1 ? sources[0] : null);
  const [selectedYearIds, setSelectedYearIds] = useState<Set<string>>(new Set());

  const yearGroups: YearPlannerYearGroupData[] = selectedSource ? Object.values(selectedSource.data.yearPlanners) : [];

  const toggleYear = (ygId: string) => {
    setSelectedYearIds((prev) => {
      const next = new Set(prev);
      if (next.has(ygId)) next.delete(ygId);
      else next.add(ygId);
      return next;
    });
  };

  const handleImport = () => {
    if (!selectedSource || selectedYearIds.size === 0) return;
    onImport(importYearPlannerIntoCurriculumMap(data, selectedSource.data, Array.from(selectedYearIds)));
    onClose();
  };

  // Rendered via a portal straight to document.body — this modal is opened
  // from deep inside the curriculum page's block tree, which sits under
  // ancestors (the editing toolbar's own sticky/transformed containers)
  // that create their own stacking context. A plain `fixed` + high z-index
  // here only wins against siblings *within* that same context — it still
  // rendered behind the admin edit toolbar regardless of z-index value,
  // exactly the bug every other modal in this app already avoids by using
  // this same pattern (see CurriculumMapGamificationModals.tsx alongside
  // this file for the established example).
  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <h3 className="text-sm font-black text-white flex items-center gap-2">
            <Download className="w-4 h-4 text-indigo-400" />
            Import from Year Planner
          </h3>
          <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {sources.length === 0 && (
            <p className="text-xs text-slate-400">
              No Year Planner widget was found anywhere in this curriculum yet — add one and plan out some topics first, then come back here to import them.
            </p>
          )}

          {sources.length > 1 && !selectedSource && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Which Year Planner?</p>
              {sources.map((src) => (
                <button
                  key={src.blockId}
                  type="button"
                  onClick={() => setSelectedSource(src)}
                  className="w-full text-left px-3 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 transition-colors cursor-pointer"
                >
                  {src.blockTitle}
                </button>
              ))}
            </div>
          )}

          {selectedSource && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Which year groups from "{selectedSource.blockTitle}"?
              </p>
              {yearGroups.length === 0 && (
                <p className="text-xs text-slate-500 italic">This Year Planner has no year groups with topics yet.</p>
              )}
              {yearGroups.map((yg) => {
                const { label } = describeYearPlannerYearGroup(yg);
                const checked = selectedYearIds.has(yg.yearId);
                const topicCount = new Set(
                  yg.terms.flatMap((t) => t.weeks.flatMap((w) => (w.topics?.length ? w.topics : w.topic ? [w.topic] : [])))
                ).size;
                return (
                  <button
                    key={yg.yearId}
                    type="button"
                    onClick={() => toggleYear(yg.yearId)}
                    className={`w-full flex items-center gap-2.5 text-left px-3 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                      checked ? 'bg-indigo-950/60 border-indigo-500/50 text-white' : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {checked ? <CheckSquare className="w-4 h-4 text-indigo-400 shrink-0" /> : <Square className="w-4 h-4 text-slate-500 shrink-0" />}
                    <span className="text-xs font-bold flex-1">{label}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{topicCount} topic{topicCount === 1 ? '' : 's'}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {selectedSource && yearGroups.length > 0 && (
          <div className="p-4 border-t border-slate-800 flex items-center justify-between gap-3">
            <p className="text-[10px] text-slate-500">
              Topics are grouped by term into new checklist boxes. A year group already on the map gets its terms replaced — everything else about it stays as-is.
            </p>
            <button
              type="button"
              onClick={handleImport}
              disabled={selectedYearIds.size === 0}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-black rounded-xl shrink-0 cursor-pointer transition-all"
            >
              Import {selectedYearIds.size > 0 ? `(${selectedYearIds.size})` : ''}
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

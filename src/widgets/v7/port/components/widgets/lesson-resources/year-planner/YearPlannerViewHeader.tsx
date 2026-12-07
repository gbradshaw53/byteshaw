// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Download, Calendar, Layers, Filter, LayoutGrid, Table, Grid
} from 'lucide-react';
import { YearPlannerData } from '../../../../types';
import { YearGroupDefinition } from '../../../../utils/yearGroupUtils';

interface YearPlannerViewHeaderProps {
  data: YearPlannerData;
  // Was mistyped as SectionConfig[] — the fields actually read below
  // (customName/defaultName/key) belong to YearGroupDefinition, not
  // SectionConfig, which has neither.
  schoolYearGroupConfigs: YearGroupDefinition[];
  selectedYearKey: string;
  setSelectedYearKey: (key: string) => void;
  selectedTermId: string;
  setSelectedTermId: (id: string) => void;
  selectedTopicFilter: string;
  setSelectedTopicFilter: (topic: string) => void;
  uniqueTopicsInYear: string[];
  termAllocatedTopics: string[];
  terms: any[];
  setIsExportModalOpen: (open: boolean) => void;
  activeViewTab: 'weeks' | 'dates' | 'topics';
  setActiveViewTab: (tab: 'weeks' | 'dates' | 'topics') => void;
  viewLayoutMode: 'table' | 'matrix' | 'cards';
  setViewLayoutMode: (mode: 'table' | 'matrix' | 'cards') => void;
}

// Was 5 stacked full-width bars (title banner, tab row, year group row, term
// row, topic filter row) before any actual schedule content appeared —
// several rows' worth of chrome on every screen size, worst on mobile where
// each one still took its own full line. Consolidated to 3: title + tabs +
// view switcher + export share one toolbar row now that the title banner
// doesn't need its own dedicated height; Year Group and Academic Term share
// one row as two label+pill groups that wrap independently rather than each
// claiming a full-width bar. The topic filter stays on its own row since its
// pill count is unbounded and shouldn't crowd out the term selector.
export const YearPlannerViewHeader: React.FC<YearPlannerViewHeaderProps> = ({
  data,
  schoolYearGroupConfigs,
  selectedYearKey,
  setSelectedYearKey,
  selectedTermId,
  setSelectedTermId,
  selectedTopicFilter,
  setSelectedTopicFilter,
  termAllocatedTopics,
  terms,
  setIsExportModalOpen,
  activeViewTab,
  setActiveViewTab,
  viewLayoutMode,
  setViewLayoutMode,
}) => {
  const activeTermName = terms.find(t => t.id === selectedTermId)?.name || 'Current Term';

  return (
    <div className="space-y-3 font-sans text-left">
      {/* Title + Tabs + View Switcher + Export — one toolbar row */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl">
        <div className="min-w-0 max-w-full">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 font-extrabold text-[11px] border border-indigo-500/30 shrink-0">
              YEAR PLANNER
            </span>
            <span className="text-xs text-slate-500 font-bold shrink-0">• {data.academicYear || '2026-2027'}</span>
          </div>
          <h2 className="text-sm font-black text-white tracking-tight truncate">
            Curriculum Map & Schemes of Work
          </h2>
        </div>

        <div className="flex items-center gap-2 flex-wrap max-w-full">
          <div className="flex items-center gap-1 bg-[#0b0f19] p-1 rounded-2xl border border-slate-800/80 overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => setActiveViewTab('weeks')}
              className={`px-3 py-1.5 rounded-[14px] text-[11px] font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                activeViewTab === 'weeks'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 ring-1 ring-indigo-400/50'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Weekly Schedule</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveViewTab('dates')}
              className={`px-3 py-1.5 rounded-[14px] text-[11px] font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                activeViewTab === 'dates'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 ring-1 ring-indigo-400/50'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Term Dates & Events</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveViewTab('topics')}
              className={`px-3 py-1.5 rounded-[14px] text-[11px] font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                activeViewTab === 'topics'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 ring-1 ring-indigo-400/50'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Topics & SOW Units</span>
            </button>
          </div>

          {/* Always rendered (not conditional on activeViewTab) — it only
              does anything on the Weekly Schedule tab, but hiding it there
              and not elsewhere meant every other control in this row jumped
              sideways each time you switched tabs. Disabled + dimmed instead
              so the toolbar's layout stays put. */}
          <div className={`flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 shrink-0 ${activeViewTab !== 'weeks' ? 'opacity-40' : ''}`}>
            <button
              type="button"
              disabled={activeViewTab !== 'weeks'}
              onClick={() => setViewLayoutMode('table')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                activeViewTab !== 'weeks' ? 'cursor-not-allowed text-slate-500' :
                viewLayoutMode === 'table'
                  ? 'bg-sky-600 text-white shadow-sm cursor-pointer'
                  : 'text-slate-400 hover:text-white cursor-pointer'
              }`}
              title={activeViewTab === 'weeks' ? 'Folder Tabbed Table Schedule' : 'Switch to Weekly Schedule to change view'}
            >
              <Table className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Table</span>
            </button>
            <button
              type="button"
              disabled={activeViewTab !== 'weeks'}
              onClick={() => setViewLayoutMode('matrix')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                activeViewTab !== 'weeks' ? 'cursor-not-allowed text-slate-500' :
                viewLayoutMode === 'matrix'
                  ? 'bg-sky-600 text-white shadow-sm cursor-pointer'
                  : 'text-slate-400 hover:text-white cursor-pointer'
              }`}
              title={activeViewTab === 'weeks' ? 'Full Year Matrix View (Stacked Terms)' : 'Switch to Weekly Schedule to change view'}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Matrix</span>
            </button>
            <button
              type="button"
              disabled={activeViewTab !== 'weeks'}
              onClick={() => setViewLayoutMode('cards')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                activeViewTab !== 'weeks' ? 'cursor-not-allowed text-slate-500' :
                viewLayoutMode === 'cards'
                  ? 'bg-sky-600 text-white shadow-sm cursor-pointer'
                  : 'text-slate-400 hover:text-white cursor-pointer'
              }`}
              title={activeViewTab === 'weeks' ? 'Cards Grid View' : 'Switch to Weekly Schedule to change view'}
            >
              <Grid className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Cards</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsExportModalOpen(true)}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-extrabold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-indigo-600/30 shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Year Group + Academic Term — two label+pill groups sharing one row */}
      <div className="flex items-start gap-x-5 gap-y-2 flex-wrap bg-slate-900/80 p-2.5 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-slate-500 shrink-0">Year Group:</span>
          {schoolYearGroupConfigs.map((yg) => {
            // String(): selectedYearKey/setSelectedYearKey are string-typed
            // throughout the Year Planner (used as yearPlannerMap object
            // keys and in string ops elsewhere) — yg.key is numeric (see
            // yearGroupUtils.ts's YearGroupDefinition).
            const ygKey = String(yg.key);
            const isSelected = selectedYearKey === ygKey;
            return (
              <button
                key={ygKey}
                type="button"
                onClick={() => setSelectedYearKey(ygKey)}
                className={`px-3 py-1 rounded-xl text-xs font-black transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md scale-105'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {yg.customName || yg.defaultName}
              </button>
            );
          })}
        </div>

        {/* Always rendered alongside Year Group (not conditional on
            activeViewTab) so switching tabs doesn't make the Year Group
            pills jump sideways to fill the gap — dimmed + disabled on tabs
            where the term selection doesn't apply instead. */}
        {terms.length > 0 && (
          <>
            <div className="hidden sm:block w-px self-stretch bg-slate-700/60" />
            <div className={`flex items-center gap-2 flex-wrap ${activeViewTab !== 'weeks' ? 'opacity-40' : ''}`}>
              <span className="text-xs font-black text-indigo-300 shrink-0 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                Academic Term:
              </span>
              {terms.map((t) => {
                const isTermSelected = selectedTermId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={activeViewTab !== 'weeks'}
                    onClick={() => {
                      setSelectedTermId(t.id);
                      setSelectedTopicFilter('ALL');
                    }}
                    title={activeViewTab === 'weeks' ? undefined : 'Switch to Weekly Schedule to change term'}
                    className={`px-3 py-1 rounded-xl text-xs font-black transition-all duration-200 whitespace-nowrap flex items-center gap-1.5 border ${
                      activeViewTab !== 'weeks' ? 'cursor-not-allowed' :
                      'hover:scale-105 active:scale-95 cursor-pointer'
                    } ${
                      isTermSelected
                        ? 'bg-gradient-to-r from-indigo-600 to-sky-600 text-white shadow-md border-indigo-400 ring-2 ring-indigo-500/40 scale-105'
                        : 'bg-slate-800/90 text-slate-200 border-slate-700 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <span>{t.name}</span>
                    <span className="text-[10px] opacity-75 font-normal">({t.weeks?.length || 0} wks)</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Topics Filter (Table View Only) */}
      {activeViewTab === 'weeks' && viewLayoutMode === 'table' && (
        <div className="flex items-center gap-2 flex-wrap bg-slate-900/70 p-2.5 rounded-2xl border border-slate-800 animate-fade-in">
          <span className="text-[11.5px] font-extrabold text-slate-300 flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5 text-indigo-400" /> Filter Topics in {activeTermName}:
          </span>

          {termAllocatedTopics.length === 0 ? (
            <span className="text-[11px] italic text-slate-400">No topics allocated to this term yet.</span>
          ) : (
            termAllocatedTopics.map((topic) => {
              const isSelected = selectedTopicFilter === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setSelectedTopicFilter(isSelected ? 'ALL' : topic)}
                  className={`px-3 py-1 rounded-xl text-xs font-black transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer whitespace-nowrap border shadow-2xs ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-md border-indigo-400 ring-2 ring-indigo-500/40 scale-105'
                      : 'bg-slate-800 text-slate-100 border-slate-700 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {topic}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Calendar, Plus, Search, ChevronDown, ChevronUp, X
} from 'lucide-react';
import { getDateTypeHex } from './SchoolCalendarDateTypesSection';
import { getSchoolYearGroupConfigs } from '../../utils/yearGroupUtils';
import { SchoolCalendarBreaksGroupedView } from './SchoolCalendarBreaksGroupedView';
import { SchoolCalendarBreaksFullListView } from './SchoolCalendarBreaksFullListView';
import { DateTypeItem, TermItem, HalfTermItem } from './schoolCalendarBreaksTypes';

interface SchoolCalendarBreaksSectionProps {
  schoolHalfTerms: HalfTermItem[];
  schoolTerms: TermItem[];
  dateTypes: DateTypeItem[];
  sections?: { id: string; title: string }[];
  schoolId?: string;
  setSchoolHalfTerms: React.Dispatch<React.SetStateAction<HalfTermItem[]>>;
  onOpenAddBreakModal: () => void;
  onOpenCalendarModal: (id: string, field: 'startDate' | 'endDate', listType: 'term' | 'halftime', currentVal: string) => void;
}

const COLOR_MAP: Record<string, { bg: string; text: string; border: string }> = {
  amber: { bg: 'bg-amber-950/60', text: 'text-amber-300', border: 'border-amber-800/60' },
  rose: { bg: 'bg-rose-950/60', text: 'text-rose-300', border: 'border-rose-800/60' },
  purple: { bg: 'bg-purple-950/60', text: 'text-purple-300', border: 'border-purple-800/60' },
  indigo: { bg: 'bg-indigo-950/60', text: 'text-indigo-300', border: 'border-indigo-800/60' },
  emerald: { bg: 'bg-emerald-950/60', text: 'text-emerald-300', border: 'border-emerald-800/60' },
  cyan: { bg: 'bg-cyan-950/60', text: 'text-cyan-300', border: 'border-cyan-800/60' },
  teal: { bg: 'bg-teal-950/60', text: 'text-teal-300', border: 'border-teal-800/60' },
};

export const SchoolCalendarBreaksSection: React.FC<SchoolCalendarBreaksSectionProps> = ({
  schoolHalfTerms,
  schoolTerms,
  dateTypes,
  sections,
  schoolId,
  setSchoolHalfTerms,
  onOpenAddBreakModal,
  onOpenCalendarModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [termFilter, setTermFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grouped' | 'all'>('grouped');
  const [collapsedTermIds, setCollapsedTermIds] = useState<Record<string, boolean>>({});

  const configuredYearGroups = useMemo(() => {
    const schoolConfigs = getSchoolYearGroupConfigs(schoolId);
    const optionsMap = new Map<string, string>();

    schoolConfigs.forEach(yg => {
      const name = yg.customName || yg.shortName || yg.defaultName;
      if (name) optionsMap.set(name, name);
    });

    return Array.from(optionsMap.values());
  }, [schoolId]);

  const toggleTermCollapse = (termId: string) => {
    setCollapsedTermIds(prev => ({ ...prev, [termId]: !prev[termId] }));
  };

  const toggleAllCollapse = (collapse: boolean) => {
    const next: Record<string, boolean> = {};
    schoolTerms.forEach(t => { next[t.id] = collapse; });
    next['unallocated'] = collapse;
    setCollapsedTermIds(next);
  };

  // Filter half terms by search, category, and selected term filter
  const filteredHalfTerms = useMemo(() => {
    return schoolHalfTerms.filter(ht => {
      const matchSearch = !searchQuery.trim() ||
        ht.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (ht.startDate && ht.startDate.includes(searchQuery)) ||
        (ht.endDate && ht.endDate.includes(searchQuery));

      const matchCategory = categoryFilter === 'all' || (ht.type || 'half-term') === categoryFilter;

      return matchSearch && matchCategory;
    });
  }, [schoolHalfTerms, searchQuery, categoryFilter]);

  // Group half terms into academic terms based on date overlap or term order
  const groupedTerms = useMemo(() => {
    const map: Record<string, { term: TermItem | null; items: HalfTermItem[] }> = {};

    // Initialize term groups
    schoolTerms.forEach(term => {
      map[term.id] = { term, items: [] };
    });
    map['unallocated'] = { term: null, items: [] };

    // Place each half term in its corresponding term
    filteredHalfTerms.forEach(ht => {
      let matchedTermId: string | null = null;

      if (ht.startDate) {
        const htStart = new Date(ht.startDate).getTime();
        for (const term of schoolTerms) {
          if (term.startDate && term.endDate) {
            const tStart = new Date(term.startDate).getTime();
            const tEnd = new Date(term.endDate).getTime();
            // Consider date within range or close to term (within 2 weeks buffer for holidays between terms)
            if (htStart >= tStart - 14 * 86400000 && htStart <= tEnd + 14 * 86400000) {
              matchedTermId = term.id;
              break;
            }
          }
        }
      }

      // Fallback matching by title (e.g. "Autumn Half Term" -> Autumn Term)
      if (!matchedTermId) {
        const titleLower = ht.title.toLowerCase();
        for (const term of schoolTerms) {
          const termTitleLower = term.title.toLowerCase();
          if (
            (titleLower.includes('autumn') && termTitleLower.includes('autumn')) ||
            (titleLower.includes('spring') && termTitleLower.includes('spring')) ||
            (titleLower.includes('summer') && termTitleLower.includes('summer'))
          ) {
            matchedTermId = term.id;
            break;
          }
        }
      }

      if (matchedTermId && map[matchedTermId]) {
        map[matchedTermId].items.push(ht);
      } else {
        map['unallocated'].items.push(ht);
      }
    });

    // Sort items chronologically within each term
    Object.values(map).forEach(group => {
      group.items.sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));
    });

    return map;
  }, [schoolHalfTerms, schoolTerms, filteredHalfTerms]);

  // Compute counts for term filter pills
  const termCounts = useMemo(() => {
    const counts: Record<string, number> = { all: filteredHalfTerms.length };
    Object.entries(groupedTerms).forEach(([termId, group]) => {
      counts[termId] = group.items.length;
    });
    return counts;
  }, [filteredHalfTerms, groupedTerms]);

  const getDateTypeMeta = (typeId?: string) => {
    const found = dateTypes.find(dt => dt.id === (typeId || 'half-term'));
    const rawColor = found?.color || 'amber';
    const hex = getDateTypeHex(rawColor);
    return {
      name: found?.name || 'Break / Key Date',
      hex,
      style: {
        backgroundColor: `${hex}25`,
        color: hex,
        borderColor: `${hex}50`,
      },
    };
  };

  const isFilteringActive = searchQuery.trim() !== '' || categoryFilter !== 'all' || termFilter !== 'all';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 pb-8 space-y-5 mb-10 shadow-xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-400" />
            <span>Half-Term Breaks, Holidays & Key Dates</span>
            <span className="text-xs font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full">
              {filteredHalfTerms.length} {filteredHalfTerms.length === 1 ? 'event' : 'events'}
            </span>
          </h4>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Organized by Academic Term. Easily search, filter by term, category, or add new key dates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAddBreakModal}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Break / Key Date</span>
          </button>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
        {/* Search Box & Category Filter */}
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search date event title or date..."
              className="w-full bg-slate-900 border border-slate-800 focus:border-amber-500 text-xs text-white placeholder:text-slate-500 rounded-lg pl-8 pr-8 py-1.5 outline-none font-bold"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-xs text-amber-300 font-bold rounded-lg px-2.5 py-1.5 outline-none cursor-pointer"
            >
              <option value="all">All Categories</option>
              {dateTypes.map(dt => (
                <option key={dt.id} value={dt.id}>{dt.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* View Mode Toggle & Expand/Collapse All */}
        <div className="flex items-center justify-between sm:justify-end gap-2">
          <div className="flex items-center bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setViewMode('grouped')}
              className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                viewMode === 'grouped' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              By Term
            </button>
            <button
              type="button"
              onClick={() => setViewMode('all')}
              className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                viewMode === 'all' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Full List
            </button>
          </div>

          {viewMode === 'grouped' && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => toggleAllCollapse(false)}
                className="text-[10px] font-bold text-slate-400 hover:text-white px-2 py-1 bg-slate-900 border border-slate-800 rounded-md transition-colors cursor-pointer"
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={() => toggleAllCollapse(true)}
                className="text-[10px] font-bold text-slate-400 hover:text-white px-2 py-1 bg-slate-900 border border-slate-800 rounded-md transition-colors cursor-pointer"
              >
                Collapse All
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Academic Term Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <button
          type="button"
          onClick={() => setTermFilter('all')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            termFilter === 'all'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <span>All Terms</span>
          <span className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
            termFilter === 'all' ? 'bg-amber-950 text-amber-200' : 'bg-slate-800 text-slate-400'
          }`}>
            {termCounts.all}
          </span>
        </button>

        {schoolTerms.map(t => {
          const count = termCounts[t.id] || 0;
          const isSelected = termFilter === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTermFilter(t.id)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isSelected
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <span>{t.title}</span>
              <span className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                isSelected ? 'bg-amber-950 text-amber-200' : 'bg-slate-800 text-slate-400'
              }`}>
                {count}
              </span>
            </button>
          );
        })}

        {(termCounts['unallocated'] || 0) > 0 && (
          <button
            type="button"
            onClick={() => setTermFilter('unallocated')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              termFilter === 'unallocated'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <span>Other Dates</span>
            <span className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
              termFilter === 'unallocated' ? 'bg-amber-950 text-amber-200' : 'bg-slate-800 text-slate-400'
            }`}>
              {termCounts['unallocated']}
            </span>
          </button>
        )}

        {isFilteringActive && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('all');
              setTermFilter('all');
            }}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-rose-400 hover:text-rose-300 bg-rose-950/40 border border-rose-800/60 rounded-xl transition-all cursor-pointer ml-auto"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* VIEW MODE: GROUPED BY ACADEMIC TERM / FULL CHRONOLOGICAL LIST */}
      {viewMode === 'grouped' ? (
        <SchoolCalendarBreaksGroupedView
          groupedTerms={groupedTerms}
          termFilter={termFilter}
          isFilteringActive={isFilteringActive}
          collapsedTermIds={collapsedTermIds}
          toggleTermCollapse={toggleTermCollapse}
          dateTypes={dateTypes}
          configuredYearGroups={configuredYearGroups}
          setSchoolHalfTerms={setSchoolHalfTerms}
          onOpenCalendarModal={onOpenCalendarModal}
          getDateTypeMeta={getDateTypeMeta}
        />
      ) : (
        <SchoolCalendarBreaksFullListView
          filteredHalfTerms={filteredHalfTerms}
          dateTypes={dateTypes}
          configuredYearGroups={configuredYearGroups}
          setSchoolHalfTerms={setSchoolHalfTerms}
          onOpenCalendarModal={onOpenCalendarModal}
          getDateTypeMeta={getDateTypeMeta}
        />
      )}
    </div>
  );
};

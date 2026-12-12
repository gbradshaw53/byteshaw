/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, Plus, X, Tag, Sparkles } from 'lucide-react';
import { getSchoolYearGroupConfigs } from '../../utils/yearGroupUtils';

interface SchoolCalendarAddBreakModalProps {
  isOpen: boolean;
  onClose: () => void;
  dateTypes: { id: string; name: string; color: string; description?: string }[];
  sections?: { id: string; title: string }[];
  schoolId?: string;
  onAddBreak: (newBreak: { title: string; type: string; startDate: string; endDate: string; yearGroups?: string[] }) => void;
}

export const SchoolCalendarAddBreakModal: React.FC<SchoolCalendarAddBreakModalProps> = ({
  isOpen,
  onClose,
  dateTypes,
  sections,
  schoolId,
  onAddBreak,
}) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState(dateTypes[0]?.id || 'half-term');
  const [selectedYearGroups, setSelectedYearGroups] = useState<string[]>(['all']);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  const configuredYearGroups = useMemo(() => {
    const schoolConfigs = getSchoolYearGroupConfigs(schoolId);
    const optionsMap = new Map<string, string>();
    
    schoolConfigs.forEach(yg => {
      const name = yg.customName || yg.shortName || yg.defaultName;
      if (name) optionsMap.set(name, name);
    });

    return Array.from(optionsMap.values());
  }, [schoolId]);

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setType(dateTypes[0]?.id || 'half-term');
      setSelectedYearGroups(['all']);
      setStartDate('');
      setEndDate('');
      setError(null);
    }
  }, [isOpen, dateTypes]);

  if (!isOpen) return null;

  const toggleYearGroup = (ygName: string) => {
    if (ygName === 'all') {
      setSelectedYearGroups(['all']);
      return;
    }

    let next = selectedYearGroups.filter(y => y !== 'all');
    if (next.includes(ygName)) {
      next = next.filter(y => y !== ygName);
    } else {
      next.push(ygName);
    }

    if (next.length === 0) {
      setSelectedYearGroups(['all']);
    } else {
      setSelectedYearGroups(next);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Please enter a title for the break or key date.');
      return;
    }

    onAddBreak({
      title: cleanTitle,
      type,
      startDate: startDate || startDate,
      endDate: endDate || startDate || endDate,
      yearGroups: selectedYearGroups.length > 0 ? selectedYearGroups : ['all'],
    });

    onClose();
  };

  const handleStartDateChange = (val: string) => {
    setStartDate(val);
    if (!endDate || endDate < val) {
      setEndDate(val);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden text-slate-100 space-y-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white">Add Break / Key Date</h3>
              <p className="text-[11px] text-slate-400">Insert a holiday, half-term, or INSET day</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-left">
          {error && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs font-bold">
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-300 mb-1.5">
              Title <span className="text-amber-400">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Autumn Half Term, INSET Training Day"
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 rounded-xl px-3.5 py-2 text-xs text-white font-bold outline-none transition-all placeholder:text-slate-600"
              autoFocus
            />
          </div>

          {/* Type / Category */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1">
              <Tag className="w-3 h-3 text-amber-400" />
              <span>Category / Type</span>
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-white font-bold outline-none cursor-pointer"
            >
              {dateTypes.map((dt) => (
                <option key={dt.id} value={dt.id}>
                  {dt.name}
                </option>
              ))}
            </select>
          </div>

          {/* Target Year Group Scope */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-300 mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                <span>Target Year Groups (Multi-Select)</span>
              </span>
              <span className="text-[10px] text-slate-400 font-normal">Select all that apply</span>
            </label>
            <div className="flex flex-wrap gap-1.5 p-2 bg-slate-950 border border-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => toggleYearGroup('all')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedYearGroups.includes('all')
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                🌐 Whole School
              </button>
              {configuredYearGroups.map(ygName => {
                const isSelected = selectedYearGroups.includes(ygName);
                return (
                  <button
                    key={ygName}
                    type="button"
                    onClick={() => toggleYearGroup(ygName)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    🎓 {ygName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Start Date & End Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-300 mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-white font-bold outline-none cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-300 mb-1.5">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-white font-bold outline-none cursor-pointer"
              />
            </div>
          </div>

          {/* Footer Controls */}
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-800/80">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Break / Key Date</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

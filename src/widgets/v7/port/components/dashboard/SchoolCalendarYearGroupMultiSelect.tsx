/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Split out of SchoolCalendarBreaksSection.tsx (which was over the
// project's 500-line convention) — the "Target Year Groups" dropdown used
// by each break/key-date row, standalone with no dependency on the rest
// of that file.

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

interface YearGroupMultiSelectDropdownProps {
  value: string[];
  configuredYearGroups: string[];
  onChange: (nextYearGroups: string[]) => void;
}

export function YearGroupMultiSelectDropdown({ value, configuredYearGroups, onChange }: YearGroupMultiSelectDropdownProps) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeYgs = value && value.length > 0 ? value : ['all'];
  const isAll = activeYgs.includes('all');

  const toggle = (ygName: string) => {
    if (ygName === 'all') {
      onChange(['all']);
      return;
    }
    const clean = activeYgs.filter(y => y !== 'all');
    let next: string[];
    if (clean.includes(ygName)) {
      next = clean.filter(y => y !== ygName);
    } else {
      next = [...clean, ygName];
    }
    if (next.length === 0) next = ['all'];
    onChange(next);
  };

  const labelText = isAll
    ? '🌐 Whole School'
    : activeYgs.length === 1
    ? `🎓 ${activeYgs[0]}`
    : `🎓 ${activeYgs.length} Year Groups`;

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full bg-slate-950 border border-slate-800 hover:border-indigo-500/60 text-indigo-300 rounded-lg px-2.5 py-1.5 text-xs font-bold flex items-center justify-between transition-all cursor-pointer truncate"
      >
        <span className="truncate">{labelText}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1 z-[1000] w-56 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 space-y-1 text-left animate-in fade-in zoom-in-95 duration-100">
          <div className="text-[10px] font-black uppercase text-slate-400 px-2 py-1 border-b border-slate-800 flex items-center justify-between">
            <span>Select Target Year Groups</span>
          </div>

          <button
            type="button"
            onClick={() => toggle('all')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              isAll
                ? 'bg-indigo-600/20 text-indigo-200 border border-indigo-500/30'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-2">
              <span className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                isAll ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-950 border-slate-700'
              }`}>
                {isAll && <Check className="w-3 h-3 stroke-[3]" />}
              </span>
              <span>🌐 Whole School</span>
            </span>
          </button>

          <div className="border-t border-slate-800/80 my-1" />

          <div className="max-h-48 overflow-y-auto space-y-0.5 pr-1">
            {configuredYearGroups.map(yg => {
              const isChecked = !isAll && activeYgs.includes(yg);
              return (
                <button
                  key={yg}
                  type="button"
                  onClick={() => toggle(yg)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isChecked
                      ? 'bg-purple-600/20 text-purple-200 border border-purple-500/30'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                      isChecked ? 'bg-purple-600 border-purple-500 text-white' : 'bg-slate-950 border-slate-700'
                    }`}>
                      {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <span>🎓 {yg}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

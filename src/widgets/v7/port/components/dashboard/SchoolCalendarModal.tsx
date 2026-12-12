/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface SchoolCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentVal: string;
  onSelectDate: (dateStr: string) => void;
}

export function SchoolCalendarModal({ isOpen, onClose, currentVal, onSelectDate }: SchoolCalendarModalProps) {
  const [viewDate, setViewDate] = React.useState(() => {
    if (currentVal && !isNaN(Date.parse(currentVal))) {
      return new Date(currentVal);
    }
    return new Date();
  });

  React.useEffect(() => {
    if (currentVal && !isNaN(Date.parse(currentVal))) {
      setViewDate(new Date(currentVal));
    }
  }, [currentVal]);

  if (!isOpen) return null;

  const formatLocalDate = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const getDaysInMonth = (year: number, month: number) => {
    const date = new Date(year, month, 1);
    const days: { dateStr: string; dayNum: number; isCurrentMonth: boolean }[] = [];
    
    let firstDayIndex = date.getDay();
    firstDayIndex = (firstDayIndex + 6) % 7; // Monday start

    const prevMonthDays = new Date(year, month, 0).getDate();
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, prevMonthDays - i);
      days.push({
        dateStr: formatLocalDate(d),
        dayNum: d.getDate(),
        isCurrentMonth: false
      });
    }

    const totalDays = new Date(year, month + 1, 0).getDate();
    for (let i = 1; i <= totalDays; i++) {
      const d = new Date(year, month, i);
      days.push({
        dateStr: formatLocalDate(d),
        dayNum: i,
        isCurrentMonth: true
      });
    }

    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, month + 1, i);
      days.push({
        dateStr: formatLocalDate(d),
        dayNum: i,
        isCurrentMonth: false
      });
    }

    return days;
  };

  return createPortal(
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-[99999] flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-sm font-black text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span>Select Date</span>
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between px-2">
          <button
            type="button"
            onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-extrabold text-white">
            {viewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </span>
          <button
            type="button"
            onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
            <div key={d} className="text-[10px] font-bold text-slate-400 py-1">{d}</div>
          ))}
          {getDaysInMonth(viewDate.getFullYear(), viewDate.getMonth()).map((dayObj, idx) => {
            const isSelected = currentVal === dayObj.dateStr;
            const isToday = formatLocalDate(new Date()) === dayObj.dateStr;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectDate(dayObj.dateStr)}
                className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md'
                    : isToday
                    ? 'border border-indigo-500 text-indigo-300 bg-indigo-950/30'
                    : dayObj.isCurrentMonth
                    ? 'text-slate-200 hover:bg-slate-800'
                    : 'text-slate-600 hover:bg-slate-800/50'
                }`}
              >
                {dayObj.dayNum}
              </button>
            );
          })}
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

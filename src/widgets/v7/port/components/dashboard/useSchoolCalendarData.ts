/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Split out of SchoolCalendarTab.tsx (which was over the project's
// 500-line convention) — all state and handlers for the date types,
// academic terms, half-terms/key dates, calendar-picker modal, and the
// AI PDF/photo import flow, extracted verbatim.

import { useRef, useState, useMemo, Dispatch, SetStateAction, ChangeEvent, FormEvent } from 'react';
import { SectionConfig } from '../../types';
import { getFreshIdToken } from '../../utils/firebaseClient';
import { SchoolCalendarExportData } from '../../utils/schoolCalendarImportExport';
import { API_BASE, apiFetch } from '../../utils/api';
import { getSchoolYearGroupConfigs } from '../../utils/yearGroupUtils';
import { appAlert } from '../../utils/appDialog';

interface ImportedTerm { title: string; startDate: string; endDate: string }
interface ImportedHalfTerm { title: string; startDate: string; endDate: string; type: string; yearGroups?: string[] }
interface ImportedCategory { id: string; name: string; color: string; description?: string }

export function useSchoolCalendarData(schoolId: string, sections: SectionConfig[], setYearGroups: Dispatch<SetStateAction<SectionConfig[]>>) {
  // Existing date types from sections[0] or default defaults
  const existingDateTypes = sections.find(yg => yg.dateTypes && yg.dateTypes.length > 0)?.dateTypes;
  const [dateTypes, setDateTypes] = useState<{ id: string; name: string; color: string; description?: string }[]>(() => {
    return existingDateTypes || [
      { id: 'half-term', name: 'Half-Term Break', color: 'amber', description: 'Standard school half-term holiday' },
      { id: 'holiday', name: 'Holiday Closure', color: 'rose', description: 'Major school holiday (Christmas, Easter, Summer)' },
      { id: 'exeat', name: 'Exeat', color: 'purple', description: 'Weekend leave or short break' },
      { id: 'inset', name: 'INSET Training Day', color: 'indigo', description: 'Teacher professional development day (no students)' },
      { id: 'exam', name: 'Exam Period', color: 'emerald', description: 'School exams and assessment windows' },
      { id: 'report', name: 'Report / Markbook Deadline', color: 'cyan', description: 'Student report deadline or grade entry cutoff' },
      { id: 'parent-meeting', name: "Parents' Evening / Meeting", color: 'orange', description: 'Parent teacher evening or consultation day' },
      { id: 'event', name: 'School Event / Concert', color: 'pink', description: 'School concerts, ceremonies, or whole-school events' },
    ];
  });

  // New Date Type form state
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeColor, setNewTypeColor] = useState('indigo');
  const [newTypeDesc, setNewTypeDesc] = useState('');

  const configuredYearGroups = useMemo(() => {
    const schoolConfigs = getSchoolYearGroupConfigs(schoolId);
    const optionsMap = new Map<string, string>();
    schoolConfigs.forEach(yg => {
      const name = yg.customName || yg.shortName || yg.defaultName;
      if (name) optionsMap.set(name, name);
    });
    return Array.from(optionsMap.values());
  }, [schoolId]);

  // Terms state
  const existingTerms = sections.find(yg => yg.termDates && yg.termDates.length > 0)?.termDates;
  const [schoolTerms, setSchoolTerms] = useState<{ id: string; title: string; startDate: string; endDate: string }[]>(() => {
    return existingTerms || [
      { id: 'term-1', title: 'Autumn Term 2026', startDate: '2026-09-02', endDate: '2026-12-18' },
      { id: 'term-2', title: 'Spring Term 2027', startDate: '2027-01-04', endDate: '2027-03-26' },
      { id: 'term-3', title: 'Summer Term 2027', startDate: '2027-04-12', endDate: '2027-07-23' },
    ];
  });

  // Half Terms / Key Dates state
  const existingHalfTerms = sections.find(yg => yg.halfTerms && yg.halfTerms.length > 0)?.halfTerms;
  const [schoolHalfTerms, setSchoolHalfTerms] = useState<{ id: string; title: string; startDate: string; endDate: string; type?: string; yearGroups?: string[] }[]>(() => {
    return existingHalfTerms || [
      { id: 'ht-1', title: 'Autumn Half Term', startDate: '2026-10-26', endDate: '2026-10-30', type: 'half-term' },
      { id: 'ht-2', title: 'Christmas Holidays', startDate: '2026-12-21', endDate: '2027-01-01', type: 'holiday' },
      { id: 'ht-3', title: 'Spring Half Term', startDate: '2027-02-15', endDate: '2027-02-19', type: 'half-term' },
      { id: 'ht-4', title: 'Easter Holidays', startDate: '2027-03-29', endDate: '2027-04-09', type: 'holiday' },
      { id: 'ht-5', title: 'Summer Half Term', startDate: '2027-05-31', endDate: '2027-06-04', type: 'half-term' },
      { id: 'ht-6', title: 'INSET Training Day', startDate: '2026-09-01', endDate: '2026-09-01', type: 'inset' },
    ];
  });

  // Active Section Tab ('terms' | 'types' | 'breaks' | 'all')
  const [activeSectionTab, setActiveSectionTab] = useState<'terms' | 'types' | 'breaks' | 'all'>('terms');

  // Calendar Modal State
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);
  const [calendarTarget, setCalendarTarget] = useState<{ id: string; field: 'startDate' | 'endDate'; listType: 'term' | 'halftime'; currentVal: string } | null>(null);

  // Add Break Modal State
  const [addBreakModalOpen, setAddBreakModalOpen] = useState(false);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // AI PDF/Image Calendar Import
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importPreview, setImportPreview] = useState<{ terms: ImportedTerm[]; halfTerms: ImportedHalfTerm[]; newCategories: ImportedCategory[] } | null>(null);

  const handleImportFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file later
    if (!file) return;

    setImporting(true);
    setImportError(null);
    setImportPreview(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      // Sent so the AI matches against THIS school's actual category names
      // and defined year groups instead of generic fixed lists.
      formData.append('existingCategories', JSON.stringify(dateTypes.map(dt => ({ id: dt.id, name: dt.name }))));
      formData.append('configuredYearGroups', JSON.stringify(configuredYearGroups));
      const response = await fetch(`${API_BASE}/api/import-school-calendar`, {
        method: 'POST',
        body: formData,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to read dates from that document.');
      }
      setImportPreview({ terms: data.terms || [], halfTerms: data.halfTerms || [], newCategories: data.newCategories || [] });
    } catch (err: any) {
      setImportError(err?.message || 'Failed to read dates from that document. Please try again or enter dates manually.');
    } finally {
      setImporting(false);
    }
  };

  // Merges imported terms/half-terms into the existing lists: an existing
  // entry whose title matches (case-insensitively) gets its dates updated in
  // place, everything else is added as a new entry — so re-importing a
  // corrected document doesn't just pile up duplicates alongside what's
  // already there.
  const applyImportedDates = () => {
    if (!importPreview) return;

    // Add any newly-detected categories first, so the half-terms below that
    // reference them by id resolve to a real, visible category rather than
    // an orphaned id the "Category / Type" dropdown doesn't recognise.
    setDateTypes(prev => {
      const next = [...prev];
      importPreview.newCategories.forEach(cat => {
        if (!next.some(dt => dt.id === cat.id)) {
          next.push({ id: cat.id, name: cat.name, color: cat.color, description: cat.description });
        }
      });
      return next;
    });

    setSchoolTerms(prev => {
      const next = [...prev];
      importPreview.terms.forEach(imported => {
        const impLower = imported.title.trim().toLowerCase();
        const match = next.find(t => {
          const tLower = t.title.trim().toLowerCase();
          if (tLower === impLower) return true;
          if ((tLower.includes('autumn') || tLower.includes('michaelmas')) && (impLower.includes('autumn') || impLower.includes('michaelmas'))) return true;
          if ((tLower.includes('spring') || tLower.includes('lent') || tLower.includes('hilary')) && (impLower.includes('spring') || impLower.includes('lent') || impLower.includes('hilary'))) return true;
          if ((tLower.includes('summer') || tLower.includes('trinity')) && (impLower.includes('summer') || impLower.includes('trinity'))) return true;
          return false;
        });
        if (match) {
          match.title = imported.title;
          match.startDate = imported.startDate;
          match.endDate = imported.endDate;
        } else {
          next.push({ id: `term-imported-${Date.now()}-${next.length}`, title: imported.title, startDate: imported.startDate, endDate: imported.endDate });
        }
      });
      return next;
    });

    setSchoolHalfTerms(prev => {
      const next = [...prev];
      importPreview.halfTerms.forEach(imported => {
        const match = next.find(h => h.title.trim().toLowerCase() === imported.title.trim().toLowerCase());
        if (match) {
          match.startDate = imported.startDate;
          match.endDate = imported.endDate;
          match.type = imported.type;
          match.yearGroups = (imported as any).yearGroups || match.yearGroups || ['all'];
        } else {
          next.push({ id: `ht-imported-${Date.now()}-${next.length}`, title: imported.title, startDate: imported.startDate, endDate: imported.endDate, type: imported.type, yearGroups: (imported as any).yearGroups || ['all'] });
        }
      });
      return next;
    });

    setImportPreview(null);
  };

  // Wholesale replace for a structured CSV/JSON re-import (as opposed to
  // applyImportedDates above, which merges the AI PDF/photo import's
  // best-guess reads into the existing lists by matching title).
  const handleStructuredImport = (data: SchoolCalendarExportData) => {
    setDateTypes(data.dateTypes);
    setSchoolTerms(data.schoolTerms);
    setSchoolHalfTerms(data.schoolHalfTerms);
  };

  const openCalendarModal = (id: string, field: 'startDate' | 'endDate', listType: 'term' | 'halftime', currentVal: string) => {
    setCalendarTarget({ id, field, listType, currentVal });
    setCalendarModalOpen(true);
  };

  const handleSelectDate = (dateStr: string) => {
    if (!calendarTarget) return;
    if (calendarTarget.listType === 'term') {
      setSchoolTerms(prev => prev.map(t => t.id === calendarTarget.id ? { ...t, [calendarTarget.field]: dateStr } : t));
    } else {
      setSchoolHalfTerms(prev => prev.map(h => h.id === calendarTarget.id ? { ...h, [calendarTarget.field]: dateStr } : h));
    }
    setCalendarModalOpen(false);
    setCalendarTarget(null);
  };

  // Date Types Handlers
  const handleAddDateType = (e: FormEvent) => {
    e.preventDefault();
    if (!newTypeName.trim()) return;
    const typeId = newTypeName.toLowerCase().replace(/[^a-z0-9]/g, '-');
    if (dateTypes.some(d => d.id === typeId)) {
      void appAlert('A date type with this name already exists.');
      return;
    }
    setDateTypes(prev => [...prev, { id: typeId, name: newTypeName.trim(), color: newTypeColor, description: newTypeDesc.trim() }]);
    setNewTypeName('');
    setNewTypeDesc('');
  };

  const handleDeleteDateType = (id: string) => {
    if (dateTypes.length <= 1) {
      void appAlert('You must keep at least one date type.');
      return;
    }
    setDateTypes(prev => prev.filter(d => d.id !== id));
  };

  const handleInsertBreak = (newBreak: { title: string; type: string; startDate: string; endDate: string; yearGroups?: string[] }) => {
    const newHt = { id: `ht-${Date.now()}`, yearGroups: ['all'], ...newBreak };
    setSchoolHalfTerms(prev => [...prev, newHt]);
  };

  const handleAddTerm = () => {
    const newTerm = { id: `term-${Date.now()}`, title: `Term ${schoolTerms.length + 1}`, startDate: '', endDate: '' };
    setSchoolTerms(prev => [...prev, newTerm]);
  };

  // Year Planner/Scheme of Work resolve Autumn/Spring/Summer by term-1/
  // term-2/term-3 id (falling back to a title match) — see
  // yearPlannerDateUtils.ts — so keeping at least one term prevents those
  // widgets from losing every school-configured date to their own
  // hardcoded fallback dates.
  const handleDeleteTerm = (id: string) => {
    if (schoolTerms.length <= 1) {
      void appAlert('You must keep at least one academic term.');
      return;
    }
    setSchoolTerms(prev => prev.filter(t => t.id !== id));
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const activeSchoolId = schoolId || localStorage.getItem('cs_school_id') || 'default-school';
      try {
        localStorage.setItem(`cs_school_calendar_terms_${activeSchoolId}`, JSON.stringify(schoolTerms));
        localStorage.setItem(`cs_school_calendar_halfterms_${activeSchoolId}`, JSON.stringify(schoolHalfTerms));
        localStorage.setItem('cs_school_calendar_terms', JSON.stringify(schoolTerms));
        localStorage.setItem('cs_school_calendar_halfterms', JSON.stringify(schoolHalfTerms));
      } catch {
        // Ignore storage warnings
      }

      const updatedWithCalendar = sections.map(yg => ({
        ...yg,
        termDates: schoolTerms,
        halfTerms: schoolHalfTerms,
        dateTypes: dateTypes
      }));
      // Through the server, calendar fields only: it adds them to each
      // existing year group and leaves everything else (categories, titles,
      // order) as it is. This used to write every year group straight to
      // the database from the browser, replacing them with this screen's
      // copy — and deleting any it didn't have.
      const token = await getFreshIdToken();
      const res = await apiFetch('/api/sections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-school-id': activeSchoolId, Authorization: `Bearer ${token || ''}` },
        body: JSON.stringify({ calendarOnly: true, termDates: schoolTerms, halfTerms: schoolHalfTerms, dateTypes }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'The server could not save the calendar.');
      setYearGroups(updatedWithCalendar);
      setMessage({ text: 'School calendar, academic terms, and date types saved successfully!', type: 'success' });
    } catch (err: any) {
      console.error('[School Calendar Save] Error:', err);
      setMessage({ text: `Failed to save calendar settings: ${err?.message || 'Unknown error'}`, type: 'error' });
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  const handleToggleImportPreviewYearGroup = (index: number, ygName: string) => {
    if (!importPreview) return;
    const updatedHalfTerms = [...importPreview.halfTerms];
    const item = updatedHalfTerms[index];
    const activeYgs = item.yearGroups && item.yearGroups.length > 0 ? item.yearGroups : ['all'];
    let nextYgs: string[];

    if (ygName === 'all') {
      nextYgs = ['all'];
    } else {
      const clean = activeYgs.filter(y => y !== 'all');
      if (clean.includes(ygName)) {
        nextYgs = clean.filter(y => y !== ygName);
      } else {
        nextYgs = [...clean, ygName];
      }
      if (nextYgs.length === 0) nextYgs = ['all'];
    }

    updatedHalfTerms[index] = {
      ...item,
      yearGroups: nextYgs,
    };

    setImportPreview({
      ...importPreview,
      halfTerms: updatedHalfTerms,
    });
  };

  return {
    dateTypes, setDateTypes,
    newTypeName, setNewTypeName,
    newTypeColor, setNewTypeColor,
    newTypeDesc, setNewTypeDesc,
    schoolTerms, setSchoolTerms,
    schoolHalfTerms, setSchoolHalfTerms,
    activeSectionTab, setActiveSectionTab,
    calendarModalOpen, setCalendarModalOpen,
    calendarTarget,
    addBreakModalOpen, setAddBreakModalOpen,
    saving, message,
    fileInputRef,
    importing, importError, setImportError,
    importPreview, setImportPreview,
    handleImportFileSelected,
    applyImportedDates,
    handleStructuredImport,
    openCalendarModal,
    handleSelectDate,
    handleAddDateType,
    handleDeleteDateType,
    handleInsertBreak,
    handleAddTerm,
    handleDeleteTerm,
    handleSaveAll,
    handleToggleImportPreviewYearGroup,
  };
}

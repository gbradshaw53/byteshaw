// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, CalendarRange, Sparkles
} from 'lucide-react';
import { CurriculumBlock, SectionConfig, YearPlannerData } from '../../../../types';

import { getSchoolYearGroupConfigs } from '../../../../utils/yearGroupUtils';
import { getSchoolCalendarData } from './yearPlannerDateUtils';
import { getExportCssStyles, scaleFontSizesForOneNote } from './yearPlannerExportUtils';
import { generateExportHtml as generateExportHtmlFromPreview } from './YearPlannerExportPreview';
import { YearPlannerExportSidebar } from './YearPlannerExportSidebar';
import { YEAR_PLANNER_DEFAULT_DATA } from './yearPlannerDefaultData';

interface YearPlannerExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  block?: CurriculumBlock;
  yearPlannerData?: YearPlannerData;
  data?: YearPlannerData;
  yearPlannerMap?: any;
  sections?: SectionConfig[];
  allBlocks?: CurriculumBlock[];
  initialYearKey?: string;
}

export function YearPlannerExportModal({
  isOpen,
  onClose,
  block,
  yearPlannerData,
  data,
  sections = [],
  allBlocks = [],
  initialYearKey = 'all',
}: YearPlannerExportModalProps) {
  const activeData: YearPlannerData = yearPlannerData || data || YEAR_PLANNER_DEFAULT_DATA;
  const blockTitle = block?.title || activeData.title || 'Academic Year Planner';

  const [selectedYearScope, setSelectedYearScope] = useState<string>(initialYearKey);
  const [selectedTermScope, setSelectedTermScope] = useState<string>('all');
  const [exportLayout, setExportLayout] = useState<'table' | 'small_table' | 'matrix' | 'cards' | 'poster'>('matrix');
  const [pageOrientation, setPageOrientation] = useState<'landscape' | 'portrait'>('landscape');
  // Detailed/Compact Table only — each term's own table can already run to
  // several printed pages, so a break here just controls whether the NEXT
  // term starts on a fresh page or carries straight on beneath it.
  const [pageBreakAfterTerm, setPageBreakAfterTerm] = useState(false);
  const [exportStyle, setExportStyle] = useState<'modern' | 'emerald' | 'violet' | 'ocean' | 'amber' | 'mono'>('modern');

  // Display Toggles
  const [includeObjectives, setIncludeObjectives] = useState(true);
  const [includeActivities, setIncludeActivities] = useState(true);
  const [includeAssessment, setIncludeAssessment] = useState(true);
  const [includeEvents, setIncludeEvents] = useState(true);

  // Which event categories to actually show when includeEvents is on — the
  // school's configured date types (Half-Term, Holiday, INSET, Exam, Exeat,
  // etc., or any custom ones added in Calendar Dates settings), all
  // included by default. undefined/null in getEventsForWeek means "show
  // everything", so this only needs to hold explicit exclusions once a
  // teacher deselects something.
  const { dateTypes: availableEventTypes } = useMemo(() => getSchoolCalendarData(sections), [sections]);
  const [includedEventTypeIds, setIncludedEventTypeIds] = useState<Set<string>>(
    () => new Set(availableEventTypes.map(dt => dt.id))
  );
  const toggleEventTypeId = (id: string) => {
    setIncludedEventTypeIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  // Status feedback
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [copiedOneNote, setCopiedOneNote] = useState(false);
  const [downloadedWord, setDownloadedWord] = useState(false);
  const [downloadedCsv, setDownloadedCsv] = useState(false);

  const { schoolTermDates } = getSchoolCalendarData(sections);
  const schoolYearGroupConfigs = getSchoolYearGroupConfigs();

  const yearPlannerMap = activeData.yearPlanners || {};
  const resolvedPlannerMap: Record<string, any> = {};

  schoolYearGroupConfigs.forEach((yg) => {
    // String(): yg.key is numeric (YearGroupDefinition.key), but this is
    // used in template literals and against string yearPlannerMap keys below.
    const key = String(yg.key);
    const legacyKey = `year${key}`;
    const existing = yearPlannerMap[key] || yearPlannerMap[legacyKey] || (key === '10' ? yearPlannerMap['gcse'] : key === '12' ? yearPlannerMap['alevel'] : undefined) || yearPlannerMap[Object.keys(yearPlannerMap)[0]];
    
    resolvedPlannerMap[key] = {
      ...(existing || {}),
      yearId: key,
      yearTitle: yg.customName || yg.defaultName,
      shortName: yg.shortName || `Y${key}`,
      terms: (existing?.terms && existing.terms.length > 0) ? existing.terms : [
        { id: `${key}-autumn`, name: schoolTermDates[0]?.title ? `${schoolTermDates[0].title}` : 'Autumn Term', weeks: [] },
        { id: `${key}-spring`, name: schoolTermDates[1]?.title ? `${schoolTermDates[1].title}` : 'Spring Term', weeks: [] },
        { id: `${key}-summer`, name: schoolTermDates[2]?.title ? `${schoolTermDates[2].title}` : 'Summer Term', weeks: [] }
      ]
    };
  });

  const schoolBranding = useMemo(() => {
    try {
      const stored = localStorage.getItem('cs_school_branding');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }, []);
  const schoolName = schoolBranding?.name || '';
  const schoolLogoUrl = schoolBranding?.useCustomImage !== false ? (schoolBranding?.logoUrl || '') : '';

  const generateExportHtml = (forWordDoc = false, forOneNote = false) => {
    let html = getExportCssStyles(
      exportStyle,
      pageOrientation,
      blockTitle,
      activeData.description || '',
      forWordDoc,
      schoolName,
      schoolLogoUrl,
      forOneNote
    );

    html += generateExportHtmlFromPreview({
      exportLayout,
      selectedYearKey: selectedYearScope,
      selectedTermScope,
      includeEvents,
      includeObjectives,
      includeActivities,
      includeAssessment,
      resolvedPlannerMap,
      yearPlannerData: activeData,
      sections,
      allowedEventCategories: includedEventTypeIds,
      pageBreakAfterTerm,
    });

    html += `</body></html>`;
    return html;
  };

  const handlePrint = () => {
    try {
      const htmlContent = generateExportHtml(false, false);
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
        }, 300);
      }
    } catch (err) {
      console.error('Print export failed:', err);
    }
  };

  const handleCopyHtml = () => {
    const htmlContent = generateExportHtml(false, false);
    navigator.clipboard.writeText(htmlContent);
    setCopiedHtml(true);
    setTimeout(() => setCopiedHtml(false), 3000);
  };

  const handleCopyToOneNote = async () => {
    try {
      // Same generated HTML as Print/PDF, but with every inline font-size
      // bumped up and logos removed — OneNote renders images without CSS
      // constraint, resulting in gigantic logos.
      const htmlContent = scaleFontSizesForOneNote(generateExportHtml(false, true));
      const textContent = htmlContent.replace(/<[^>]+>/g, '');
      
      if (navigator.clipboard && window.ClipboardItem) {
        const blobHtml = new Blob([htmlContent], { type: 'text/html' });
        const blobText = new Blob([textContent], { type: 'text/plain' });
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/html': blobHtml,
            'text/plain': blobText
          })
        ]);
      } else {
        await navigator.clipboard.writeText(htmlContent);
      }
      setCopiedOneNote(true);
      setTimeout(() => setCopiedOneNote(false), 3000);
    } catch (err) {
      console.error('OneNote copy fallback:', err);
      handleCopyHtml();
      setCopiedOneNote(true);
      setTimeout(() => setCopiedOneNote(false), 3000);
    }
  };

  const handleDownloadWord = () => {
    const htmlContent = generateExportHtml(true);
    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${blockTitle.toLowerCase().replace(/[^a-z0-9]/g, '_')}_planner.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloadedWord(true);
    setTimeout(() => setDownloadedWord(false), 3000);
  };

  const handleDownloadCsv = () => {
    let csv = 'Year Group,Term,Week Number,Week Date,Topic,Title,Objectives,Activities,Assessment\n';
    
    schoolYearGroupConfigs.forEach((yg) => {
      const yearData = resolvedPlannerMap[yg.key];
      if (!yearData) return;
      
      (yearData.terms || []).forEach((t: any) => {
        (t.weeks || []).forEach((w: any) => {
          const row = [
            `"${yearData.yearTitle}"`,
            `"${t.name}"`,
            `"${w.weekNumber || ''}"`,
            `"${w.startDate || ''}"`,
            `"${(w.topic || '').replace(/"/g, '""')}"`,
            `"${(w.title || '').replace(/"/g, '""')}"`,
            `"${(w.objectives || '').replace(/"/g, '""')}"`,
            `"${(w.activities || '').replace(/"/g, '""')}"`,
            `"${(w.assessment || '').replace(/"/g, '""')}"`,
          ].join(',');
          csv += row + '\n';
        });
      });
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${blockTitle.toLowerCase().replace(/[^a-z0-9]/g, '_')}_planner.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloadedCsv(true);
    setTimeout(() => setDownloadedCsv(false), 3000);
  };

  const activeYearOptions = useMemo(() => {
    return schoolYearGroupConfigs.map(yg => ({
      key: yg.key,
      title: yg.customName || yg.defaultName
    }));
  }, [schoolYearGroupConfigs]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100005] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 font-sans text-left animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-6xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
              <CalendarRange className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <span>Export Planner & Schemes of Work</span>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800">
                  Print, PDF, Word, CSV
                </span>
              </h2>
              <p className="text-xs text-slate-400">Export high-resolution printing documents, Word docs, or CSV spreadsheets</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <YearPlannerExportSidebar
            selectedYearKey={selectedYearScope}
            setSelectedYearKey={setSelectedYearScope}
            selectedTermScope={selectedTermScope}
            setSelectedTermScope={setSelectedTermScope}
            exportLayout={exportLayout}
            setExportLayout={setExportLayout}
            exportStyle={exportStyle}
            setExportStyle={setExportStyle}
            pageOrientation={pageOrientation}
            setPageOrientation={setPageOrientation}
            pageBreakAfterTerm={pageBreakAfterTerm}
            setPageBreakAfterTerm={setPageBreakAfterTerm}
            includeObjectives={includeObjectives}
            setIncludeObjectives={setIncludeObjectives}
            includeActivities={includeActivities}
            setIncludeActivities={setIncludeActivities}
            includeAssessment={includeAssessment}
            setIncludeAssessment={setIncludeAssessment}
            includeEvents={includeEvents}
            setIncludeEvents={setIncludeEvents}
            availableEventTypes={availableEventTypes}
            includedEventTypeIds={includedEventTypeIds}
            toggleEventTypeId={toggleEventTypeId}
            activeYearOptions={activeYearOptions}
            copied={copiedHtml}
            copiedOneNote={copiedOneNote}
            handlePrint={handlePrint}
            handleDownloadHtml={handleDownloadWord}
            handleCopyHtml={handleCopyHtml}
            handleCopyToOneNote={handleCopyToOneNote}
            handleDownloadCsv={handleDownloadCsv}
          />

          {/* Live Document Preview Panel */}
          <div className="lg:col-span-8 flex flex-col bg-slate-950 rounded-2xl border border-slate-800 p-4 shadow-inner overflow-hidden min-h-[450px]">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800 text-xs font-bold text-slate-400">
              <span className="flex items-center gap-1.5 text-indigo-400">
                <Sparkles className="w-4 h-4" /> Live Document Preview ({exportLayout.toUpperCase()} - {pageOrientation.toUpperCase()})
              </span>
              <span className="text-[11px] text-slate-500">Updates live based on layout settings</span>
            </div>
            <iframe
              title="Export Document Preview"
              srcDoc={generateExportHtml(false)}
              className="w-full flex-1 rounded-xl border border-slate-800 bg-white"
            />
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

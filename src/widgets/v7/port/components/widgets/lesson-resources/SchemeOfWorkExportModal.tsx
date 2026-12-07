import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { CurriculumBlock } from '../../../types';
import { X, BookOpen, Maximize2, Minimize2 } from 'lucide-react';
import { SowExportStyleTheme, THEMES } from './scheme-of-work-export/sowExportThemes';
import { SowExportContext } from './scheme-of-work-export/sowExportContext';
import { generateOneNoteHtml } from './scheme-of-work-export/generateOneNoteExport';
import { generateWordHtml } from './scheme-of-work-export/generateWordExport';
import { generatePDFHtml } from './scheme-of-work-export/generatePdfExport';
import { generatePlainText } from './scheme-of-work-export/generatePlainTextExport';
import { ExportControlsPanel, SowPageOrientation } from './scheme-of-work-export/ExportControlsPanel';
import { ExportPreviewPanel } from './scheme-of-work-export/ExportPreviewPanel';
import { appAlert } from '../../../utils/appDialog';

interface SchemeOfWorkExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  block: CurriculumBlock;
  initialUnitId?: string;
  /** Needed to resolve a lesson resource linked via the legacy linkToBlockId field to its widget's title — without it, such a link is silently dropped from the export. */
  allBlocks?: CurriculumBlock[];
}

export function SchemeOfWorkExportModal({
  isOpen,
  onClose,
  block,
  initialUnitId = 'all',
  allBlocks = [],
}: SchemeOfWorkExportModalProps) {
  // State
  const [selectedUnitScope, setSelectedUnitScope] = useState<string>(initialUnitId);
  const [exportStyle, setExportStyle] = useState<SowExportStyleTheme>('modern-slate');
  const [pageOrientation, setPageOrientation] = useState<SowPageOrientation>('portrait');
  const [previewMode, setPreviewMode] = useState<'onenote' | 'pdf' | 'word'>('onenote');

  // Display toggles
  const [includeOverview, setIncludeOverview] = useState(true);
  const [includeActivities, setIncludeActivities] = useState(true);
  const [includeResources, setIncludeResources] = useState(true);
  const [includeAssessment, setIncludeAssessment] = useState(true);
  const [includeInspectionEvidence, setIncludeInspectionEvidence] = useState(false);

  // Status feedback
  const [copiedOneNote, setCopiedOneNote] = useState(false);
  const [downloadedWord, setDownloadedWord] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const theme = THEMES[exportStyle];

  const unitsToExport = useMemo(() => {
    const allUnits = block.schemeOfWorkData?.units || [];
    if (selectedUnitScope === 'all') return allUnits;
    return allUnits.filter(u => u.id === selectedUnitScope);
  }, [block.schemeOfWorkData?.units, selectedUnitScope]);

  const ctx: SowExportContext = {
    theme,
    block,
    unitsToExport,
    includeOverview,
    includeActivities,
    includeResources,
    includeAssessment,
    allBlocks,
    pageOrientation,
    includeInspectionEvidence,
  };

  // Action 1: Copy for OneNote
  const handleCopyForOneNote = () => {
    const htmlPayload = generateOneNoteHtml(ctx);
    const plainTextPayload = generatePlainText(ctx);

    if (navigator.clipboard && window.ClipboardItem) {
      const clipboardItem = new ClipboardItem({
        'text/html': new Blob([htmlPayload], { type: 'text/html' }),
        'text/plain': new Blob([plainTextPayload], { type: 'text/plain' }),
      });
      navigator.clipboard.write([clipboardItem]).then(() => {
        setCopiedOneNote(true);
        setTimeout(() => setCopiedOneNote(false), 3000);
      }).catch(() => {
        void appAlert('Failed to copy. Please try again.');
      });
    } else {
      navigator.clipboard.writeText(plainTextPayload).then(() => {
        setCopiedOneNote(true);
        setTimeout(() => setCopiedOneNote(false), 3000);
      });
    }
  };

  // Action 2: Download Word Document (.doc with narrow margins)
  const handleDownloadWord = () => {
    const wordHtml = generateWordHtml(ctx);
    const blob = new Blob(['﻿' + wordHtml], {
      type: 'application/msword;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const scopeLabel = selectedUnitScope === 'all' ? 'Full_Scheme' : 'Unit_Export';
    const sanitizedTitle = (block.title || 'Scheme_of_Work').replace(/[^a-zA-Z0-9]/g, '_');
    link.download = `${sanitizedTitle}_${scopeLabel}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setDownloadedWord(true);
    setTimeout(() => setDownloadedWord(false), 3500);
  };

  // Action 3: Export PDF / Open Printable Separate Window
  const handleExportPDF = () => {
    const htmlPayload = generatePDFHtml(ctx);
    const printWin = window.open('', '_blank', 'width=1050,height=1000');

    if (!printWin) {
      void appAlert('Pop-up window blocked. Please allow popups to save/print as PDF.');
      return;
    }

    const docContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${block.title || 'Scheme of Work'} - Printable PDF</title>
        <link href="${window.location.origin}/vendor/fonts/plus-jakarta-sans/latin-400.css" rel="stylesheet"><link href="${window.location.origin}/vendor/fonts/plus-jakarta-sans/latin-500.css" rel="stylesheet"><link href="${window.location.origin}/vendor/fonts/plus-jakarta-sans/latin-600.css" rel="stylesheet"><link href="${window.location.origin}/vendor/fonts/plus-jakarta-sans/latin-700.css" rel="stylesheet"><link href="${window.location.origin}/vendor/fonts/plus-jakarta-sans/latin-800.css" rel="stylesheet">
        <style>
          @media print {
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white !important; padding: 0 !important; }
            .no-print { display: none !important; }
            /* The on-screen card look below (max-width, padding, shadow) is
               sized for comfortable reading in a browser tab, not for the
               printable area of an A4 page — left in place, a portrait
               page's ~718px-wide printable area was narrower than the
               1000px card, so the lesson roadmap table's right-most
               column(s) were silently clipped off the edge on every print/
               PDF export. Printing instead fills the full page width. */
            .print-container { max-width: 100% !important; padding: 0 !important; box-shadow: none !important; border-radius: 0 !important; }
            @page { size: A4 ${pageOrientation}; margin: 10mm; }
          }
          body {
            font-family: ${theme.fontFamily};
            background: #f8fafc;
            color: #0f172a;
            margin: 0;
            padding: 24px;
            -webkit-font-smoothing: antialiased;
          }
          .print-container { max-width: ${pageOrientation === 'landscape' ? '1250px' : '1000px'}; margin: 0 auto; background: #ffffff; padding: 24px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); }
        </style>
      </head>
      <body>
        <div class="no-print" style="position: sticky; top: 0; background: #0f172a; color: white; padding: 14px 24px; margin: -24px -24px 24px -24px; display: flex; align-items: center; justify-content: space-between; font-family: sans-serif; border-bottom: 2px solid #334155; z-index: 9999;">
          <div>
            <strong style="font-size: 14px;">Scheme of Work Roadmap — Printable PDF Document</strong>
            <span style="font-size: 12px; color: #94a3b8; display: block; margin-top: 2px;">Select "Save as PDF" as Destination in browser print dialog to generate PDF file.</span>
          </div>
          <div style="display: flex; gap: 10px;">
            <button onclick="window.print()" style="background: #38bdf8; color: #0f172a; border: none; padding: 8px 18px; font-weight: 800; font-size: 13px; border-radius: 8px; cursor: pointer;">
              🖨️ Print / Save as PDF
            </button>
            <button onclick="window.close()" style="background: #334155; color: #ffffff; border: none; padding: 8px 14px; font-weight: 700; font-size: 13px; border-radius: 8px; cursor: pointer;">
              Close
            </button>
          </div>
        </div>
        <div class="print-container">
          ${htmlPayload}
        </div>
        <script>
          setTimeout(() => {
            window.print();
          }, 600);
        </script>
      </body>
      </html>
    `;

    printWin.document.open();
    printWin.document.write(docContent);
    printWin.document.close();
  };

  const activePreviewHtml = useMemo(() => {
    if (!isOpen || !block?.schemeOfWorkData) return '';
    if (previewMode === 'word') return generateWordHtml(ctx);
    return generateOneNoteHtml(ctx);
  }, [
    isOpen,
    block?.schemeOfWorkData,
    previewMode,
    selectedUnitScope,
    exportStyle,
    pageOrientation,
    includeOverview,
    includeActivities,
    includeResources,
    includeAssessment,
    includeInspectionEvidence,
    theme,
  ]);

  if (!isOpen || !block?.schemeOfWorkData) return null;

  return createPortal(
    <div className="fixed inset-0 z-[999999] bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full ${isFullscreen ? 'max-w-none h-full' : 'max-w-6xl h-[80vh] max-h-[720px] min-h-[420px]'} my-auto flex flex-col overflow-hidden text-left transition-all duration-200`}>
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 px-6 flex items-center justify-between shrink-0 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/90 flex items-center justify-center shadow-lg shadow-indigo-500/30 border border-indigo-400/40">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <span>Export Scheme of Work Roadmap</span>
                <span className="text-[10px] bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 px-2.5 py-0.5 rounded-full font-extrabold uppercase">
                  OneNote • PDF • Word
                </span>
              </h3>
              <p className="text-xs text-slate-300 font-medium mt-0.5">
                Customize layout, filter by unit or whole course, and export with narrow margins
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Window'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content Body */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">

          <ExportControlsPanel
            block={block}
            selectedUnitScope={selectedUnitScope}
            setSelectedUnitScope={setSelectedUnitScope}
            exportStyle={exportStyle}
            setExportStyle={setExportStyle}
            pageOrientation={pageOrientation}
            setPageOrientation={setPageOrientation}
            includeOverview={includeOverview}
            setIncludeOverview={setIncludeOverview}
            includeActivities={includeActivities}
            setIncludeActivities={setIncludeActivities}
            includeResources={includeResources}
            setIncludeResources={setIncludeResources}
            includeAssessment={includeAssessment}
            setIncludeAssessment={setIncludeAssessment}
            includeInspectionEvidence={includeInspectionEvidence}
            setIncludeInspectionEvidence={setIncludeInspectionEvidence}
            handleCopyForOneNote={handleCopyForOneNote}
            handleDownloadWord={handleDownloadWord}
            handleExportPDF={handleExportPDF}
            copiedOneNote={copiedOneNote}
            downloadedWord={downloadedWord}
          />

          <ExportPreviewPanel
            previewMode={previewMode}
            setPreviewMode={setPreviewMode}
            unitsToExport={unitsToExport}
            theme={theme}
            activePreviewHtml={activePreviewHtml}
          />
        </div>
      </div>
    </div>,
    document.body
  );
}

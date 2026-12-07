import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { CurriculumBlock, WeeklyPlannerWeek, WeeklyPlannerItem } from '../../../types';
import { X, FileText, Copy, Check, Printer, Download } from 'lucide-react';
import { ExportStyleTheme, THEMES, getDefaultExportStyleForPlannerTheme } from './weekly-planner-export/weeklyPlannerExportThemes';
import { ExportContext } from './weekly-planner-export/weeklyPlannerExportContext';
import { generateOneNoteHtml } from './weekly-planner-export/generateOneNoteExport';
import { generatePDFHtml } from './weekly-planner-export/generatePdfExport';
import { generateWordHtml } from './weekly-planner-export/generateWordExport';
import { generatePlainText } from './weekly-planner-export/generatePlainTextExport';
import { ExportControlsPanel } from './weekly-planner-export/ExportControlsPanel';
import { ExportPreviewPanel } from './weekly-planner-export/ExportPreviewPanel';
import { resolveWeeks } from './weekly-planner-parts/weeklyPlannerSowLink';
import { getMicrosoftGraphAccessToken } from '../../../utils/msGraphExportAuth';
import { getFreshIdToken } from '../../../utils/firebaseClient';
import { getErrorMessage } from '../../../utils/errors';
import { appAlert } from '../../../utils/appDialog';

interface WeeklyPlannerExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  block: CurriculumBlock;
  activePlannerWeekId: string | null;
  activeTermId: string | null;
  activeTopicId?: string | null;
  completedPlannerItems: string[];
  getNormalizedLinks: (item: WeeklyPlannerItem) => any[];
  allBlocks: CurriculumBlock[];
}

export function WeeklyPlannerExportModal({
  isOpen,
  onClose,
  block,
  activePlannerWeekId,
  activeTermId,
  activeTopicId,
  completedPlannerItems,
  getNormalizedLinks,
  allBlocks,
}: WeeklyPlannerExportModalProps) {
  const [exportScope, setExportScope] = useState<'current-week' | 'current-filter' | 'all'>('current-week');
  // Default the export theme to whichever style most closely matches the
  // planner's own on-screen theme (block.weeklyPlannerData.theme) rather than
  // always starting on the unrelated 'clean-minimal' style — previously the
  // exported/previewed document's colours had no relation to what the
  // student was actually looking at on screen. They can still pick a
  // different export style from the panel afterwards.
  const [exportStyle, setExportStyle] = useState<ExportStyleTheme>(
    () => getDefaultExportStyleForPlannerTheme(block?.weeklyPlannerData?.theme)
  );
  const [includeCompletedStatus, setIncludeCompletedStatus] = useState<boolean>(true);
  const [includeObjectives, setIncludeObjectives] = useState<boolean>(true);
  const [includeLinks, setIncludeLinks] = useState<boolean>(true);
  
  const [oneNoteCopied, setOneNoteCopied] = useState<boolean>(false);
  const [wordCopied, setWordCopied] = useState<boolean>(false);

  // "Push directly into OneNote" (Microsoft Graph) — distinct from the
  // clipboard-copy OneNote export above: this one is a real network call
  // (a Microsoft consent popup + a server round trip), the first async
  // export action in this modal, so it needs its own loading/error state
  // rather than just a copied/not-copied boolean.
  const [onenotePushStatus, setOnenotePushStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [onenotePushMessage, setOnenotePushMessage] = useState<string>('');
  const [onenotePushUrl, setOnenotePushUrl] = useState<string | null>(null);

  const [previewMode, setPreviewMode] = useState<'pdf' | 'word' | 'onenote'>('pdf');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [isExpandedPreview, setIsExpandedPreview] = useState<boolean>(false);

  // Resolved here (not just relied on from the caller) so both the
  // student-facing export button and the teacher edit view's own export
  // button show a SOW-linked week's current content — the teacher path
  // passes the raw, unresolved block.
  const weeks = useMemo(
    () => resolveWeeks(block?.weeklyPlannerData?.weeks || [], allBlocks),
    [block?.weeklyPlannerData?.weeks, allBlocks]
  );
  const terms = block?.weeklyPlannerData?.terms || [];
  const topics = block?.weeklyPlannerData?.topics || [];
  const useTerms = !!block?.weeklyPlannerData?.useTerms && terms.length > 0;
  const useTopics = !!block?.weeklyPlannerData?.useTopics && topics.length > 0;

  const theme = THEMES[exportStyle] || THEMES['clean-minimal'];

  // Filter weeks based on selected exportScope
  const getSelectedWeeks = (): WeeklyPlannerWeek[] => {
    if (exportScope === 'current-week') {
      const found = weeks.find((w) => w.id === activePlannerWeekId);
      return found ? [found] : weeks.slice(0, 1);
    }
    if (exportScope === 'current-filter') {
      let filtered = [...weeks];
      if (useTerms && activeTermId && activeTermId !== 'all') {
        filtered = filtered.filter((w) => w.termId === activeTermId);
      }
      if (useTopics && activeTopicId && activeTopicId !== 'all') {
        if (activeTopicId === 'unassigned') {
          filtered = filtered.filter((w) => !w.topicId || !topics.some((t) => t.id === w.topicId));
        } else {
          filtered = filtered.filter((w) => w.topicId === activeTopicId);
        }
      }
      return filtered.length > 0 ? filtered : weeks;
    }
    return weeks;
  };

  const selectedWeeks = getSelectedWeeks();

  const getScopeLabel = (): string => {
    if (exportScope === 'current-week') {
      const activeWeek = weeks.find((w) => w.id === activePlannerWeekId);
      return activeWeek ? `Week ${activeWeek.weekNumber}: ${activeWeek.title}` : 'Selected Week';
    }
    if (exportScope === 'current-filter') {
      if (useTopics && activeTopicId && activeTopicId !== 'all') {
        const top = topics.find((t) => t.id === activeTopicId);
        if (top) return `Topic Focus: ${top.title}`;
      }
      if (useTerms && activeTermId && activeTermId !== 'all') {
        const trm = terms.find((t) => t.id === activeTermId);
        if (trm) return `Term Focus: ${trm.title}`;
      }
      return 'Filtered View';
    }
    return `Full Curriculum Plan (${weeks.length} Weeks)`;
  };

  const ctx: ExportContext = {
    theme,
    block,
    selectedWeeks,
    completedPlannerItems,
    includeCompletedStatus,
    includeObjectives,
    includeLinks,
    getNormalizedLinks,
    allBlocks,
    useTerms,
    useTopics,
    terms,
    topics,
    scopeLabel: getScopeLabel(),
  };


  // Action: Copy for OneNote
  const handleCopyForOneNote = async () => {
    const htmlPayload = generateOneNoteHtml(ctx);
    const plainPayload = generatePlainText(ctx);

    try {
      if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
        const htmlBlob = new Blob([htmlPayload], { type: 'text/html' });
        const textBlob = new Blob([plainPayload], { type: 'text/plain' });
        const clipboardItem = new ClipboardItem({
          'text/html': htmlBlob,
          'text/plain': textBlob,
        });
        await navigator.clipboard.write([clipboardItem]);
      } else {
        const container = document.createElement('div');
        container.style.position = 'fixed';
        container.style.pointerEvents = 'none';
        container.style.opacity = '0';
        container.innerHTML = htmlPayload;
        document.body.appendChild(container);

        const range = document.createRange();
        range.selectNodeContents(container);
        const selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
          document.execCommand('copy');
          selection.removeAllRanges();
        }
        document.body.removeChild(container);
      }

      setOneNoteCopied(true);
      setTimeout(() => setOneNoteCopied(false), 3500);
    } catch (err) {
      console.error('Failed to copy formatted HTML for OneNote:', err);
      try {
        await navigator.clipboard.writeText(plainPayload);
        setOneNoteCopied(true);
        setTimeout(() => setOneNoteCopied(false), 3500);
      } catch (e2) {
        void appAlert('Clipboard access blocked. Please select text in preview and copy manually.');
      }
    }
  };

  // Action: Push directly into OneNote via Microsoft Graph — unlike
  // handleCopyForOneNote above, this never touches the clipboard or
  // OneNote's paste sanitizer at all: it creates the page directly
  // (POST /me/onenote/pages), so the full styling in generateOneNoteHtml
  // renders as intended rather than needing the flat-color/nbsp-indent
  // workarounds the clipboard path relies on.
  const handlePushToOneNote = async () => {
    setOnenotePushStatus('loading');
    setOnenotePushMessage('');
    setOnenotePushUrl(null);

    try {
      // Requesting this scope opens its own Microsoft consent popup,
      // separate from the app's own sign-in session — see
      // getMicrosoftGraphAccessToken's doc comment. A tenant that
      // restricts Notes.Create to admin-only consent (common for school
      // Microsoft accounts) surfaces its rejection here.
      const accessToken = await getMicrosoftGraphAccessToken(['Notes.Create']);
      // rich=true: real <ul> bullet indentation (section labels stay
      // plain bold either way now — see generateOneNoteExport.ts, that no
      // longer depends on rich at all). The actual page-width fix now
      // lives server-side in oneNoteExportRoutes.ts's absolute-position
      // wrapper, not in this flag.
      const html = generateOneNoteHtml(ctx, true);
      const idToken = await getFreshIdToken();

      const res = await fetch('/api/weekly-planner/onenote-push', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
        },
        body: JSON.stringify({ accessToken, title: block.title || 'Weekly Curriculum Planner', html }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to create the OneNote page.');
      }

      setOnenotePushStatus('success');
      setOnenotePushUrl(data.webUrl || null);
      setTimeout(() => {
        setOnenotePushStatus('idle');
        setOnenotePushUrl(null);
      }, 5000);
    } catch (err) {
      console.error('Failed to push OneNote page via Microsoft Graph:', err);
      setOnenotePushStatus('error');
      setOnenotePushMessage(getErrorMessage(err) || 'Failed to create the OneNote page.');
    }
  };

  // Action: Download MS Word Document
  const handleDownloadWord = () => {
    const wordHtml = generateWordHtml(ctx);
    const blob = new Blob(['\ufeff' + wordHtml], {
      type: 'application/msword;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const sanitizedTitle = (block.title || 'Curriculum_Plan').replace(/[^a-zA-Z0-9]/g, '_');
    link.download = `${sanitizedTitle}_Export.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setWordCopied(true);
    setTimeout(() => setWordCopied(false), 3500);
  };

  // Action: Export PDF / Print
  const handleExportPDF = () => {
    const htmlPayload = generatePDFHtml(ctx);
    const printWin = window.open('', '_blank', 'width=950,height=1000');

    if (!printWin) {
      void appAlert('Pop-up window blocked. Please allow popups to save/print as PDF.');
      return;
    }

    const docContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${block.title || 'Curriculum Planner'} - Printable PDF</title>
        <link href="${window.location.origin}/vendor/fonts/plus-jakarta-sans/latin-400.css" rel="stylesheet"><link href="${window.location.origin}/vendor/fonts/plus-jakarta-sans/latin-500.css" rel="stylesheet"><link href="${window.location.origin}/vendor/fonts/plus-jakarta-sans/latin-600.css" rel="stylesheet"><link href="${window.location.origin}/vendor/fonts/plus-jakarta-sans/latin-700.css" rel="stylesheet"><link href="${window.location.origin}/vendor/fonts/plus-jakarta-sans/latin-800.css" rel="stylesheet">
        <style>
          @media print {
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white !important; }
            .no-print { display: none !important; }
            @page { size: A4 portrait; margin: 10mm; }
          }
          body { 
            font-family: ${theme.fontFamily}; 
            background: #f8fafc; 
            color: #0f172a; 
            margin: 0; 
            padding: 24px; 
            -webkit-font-smoothing: antialiased; 
          }
          .print-container { max-width: 880px; margin: 0 auto; }
        </style>
      </head>
      <body>
        <div class="no-print" style="position: sticky; top: 0; background: #0f172a; color: white; padding: 14px 20px; margin: -24px -24px 24px -24px; display: flex; align-items: center; justify-content: space-between; font-family: sans-serif; border-bottom: 2px solid #334155; z-index: 9999;">
          <div>
            <strong style="font-size: 14px;">Formatted Printable / PDF Document</strong>
            <span style="font-size: 12px; color: #94a3b8; display: block; margin-top: 2px;">Select "Save as PDF" as Destination in browser print dialog to generate PDF file.</span>
          </div>
          <button onclick="window.print()" style="background: #38bdf8; color: #0f172a; border: none; padding: 8px 18px; font-weight: 800; font-size: 13px; border-radius: 8px; cursor: pointer;">
            Print / Save as PDF
          </button>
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
    if (!isOpen || !block?.weeklyPlannerData) return '';
    if (previewMode === 'word') return generateWordHtml(ctx);
    if (previewMode === 'onenote') return generateOneNoteHtml(ctx);
    return generatePDFHtml(ctx);
  }, [
    isOpen,
    block?.weeklyPlannerData,
    previewMode,
    exportScope,
    exportStyle,
    includeCompletedStatus,
    includeObjectives,
    includeLinks,
    activePlannerWeekId,
    activeTermId,
    activeTopicId,
    completedPlannerItems,
    selectedWeeks,
    theme,
    block.title,
  ]);

  if (!isOpen || !block?.weeklyPlannerData) return null;

  return createPortal(
    <div className="fixed inset-0 z-[999999] bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-6xl h-[75vh] max-h-[640px] min-h-[350px] my-auto flex flex-col overflow-hidden text-left">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 px-6 flex items-center justify-between shrink-0 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/90 flex items-center justify-center shadow-lg shadow-indigo-500/30 border border-indigo-400/40">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <span>Export Curriculum Plan</span>
                <span className="text-[10px] bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 px-2.5 py-0.5 rounded-full font-extrabold uppercase">
                  PDF • Word • OneNote
                </span>
              </h3>
              <p className="text-xs text-slate-300 font-medium">
                Generate polished documents or copy rich tables for Microsoft OneNote & Word
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer border border-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 bg-slate-50/50 dark:bg-slate-900/50">
          {/* Left Column: Export Controls */}
          <ExportControlsPanel
            weeks={weeks}
            exportScope={exportScope}
            setExportScope={setExportScope}
            exportStyle={exportStyle}
            setExportStyle={setExportStyle}
            theme={theme}
            includeCompletedStatus={includeCompletedStatus}
            setIncludeCompletedStatus={setIncludeCompletedStatus}
            includeObjectives={includeObjectives}
            setIncludeObjectives={setIncludeObjectives}
            includeLinks={includeLinks}
            setIncludeLinks={setIncludeLinks}
            handleExportPDF={handleExportPDF}
            handleDownloadWord={handleDownloadWord}
            handleCopyForOneNote={handleCopyForOneNote}
            wordCopied={wordCopied}
            oneNoteCopied={oneNoteCopied}
            handlePushToOneNote={handlePushToOneNote}
            onenotePushStatus={onenotePushStatus}
          />

          {/* Right Column: High-Res Document Preview Canvas */}
          <ExportPreviewPanel
            selectedWeeks={selectedWeeks}
            previewMode={previewMode}
            setPreviewMode={setPreviewMode}
            zoomLevel={zoomLevel}
            setZoomLevel={setZoomLevel}
            isExpandedPreview={isExpandedPreview}
            setIsExpandedPreview={setIsExpandedPreview}
            activePreviewHtml={activePreviewHtml}
            theme={theme}
            handleExportPDF={handleExportPDF}
            handleDownloadWord={handleDownloadWord}
            handleCopyForOneNote={handleCopyForOneNote}
          />
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800 p-4 px-6 flex items-center justify-between shrink-0">
          <span className="text-xs text-slate-600 dark:text-slate-400 font-semibold">
            {onenotePushStatus === 'loading'
              ? '⏳ Waiting for Microsoft sign-in and creating the page…'
              : onenotePushStatus === 'success'
              ? (
                <>
                  ✅ Created in your OneNote!{' '}
                  {onenotePushUrl && (
                    <a href={onenotePushUrl} target="_blank" rel="noopener noreferrer" className="underline font-black">
                      Open in OneNote →
                    </a>
                  )}
                </>
              )
              : onenotePushStatus === 'error'
              ? `❌ ${onenotePushMessage}`
              : oneNoteCopied
              ? '✅ Table copied to clipboard! Ready to paste into OneNote or Word.'
              : wordCopied
              ? '✅ Microsoft Word document downloaded!'
              : 'Select options, choose a theme, and click Print, Download, or Copy.'}
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

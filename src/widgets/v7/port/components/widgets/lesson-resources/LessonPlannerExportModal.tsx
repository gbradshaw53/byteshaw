import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { CurriculumBlock } from '../../../types';
import { X, ClipboardList } from 'lucide-react';
import { LessonPlannerExportStyleTheme, THEMES } from './lesson-planner-export/lessonPlannerExportThemes';
import { LessonPlannerExportContext, LessonPlannerPageOrientation } from './lesson-planner-export/lessonPlannerExportContext';
import { generateOneNoteHtml } from './lesson-planner-export/generateOneNoteExport';
import { generateWordHtml } from './lesson-planner-export/generateWordExport';
import { generatePDFHtml } from './lesson-planner-export/generatePdfExport';
import { generatePlainText } from './lesson-planner-export/generatePlainTextExport';
import { ExportControlsPanel } from './lesson-planner-export/ExportControlsPanel';
import { ExportPreviewPanel } from './lesson-planner-export/ExportPreviewPanel';
import { useLessonPlanLanguageCheck } from './lesson-planner-export/useLessonPlanLanguageCheck';
import { appAlert } from '../../../utils/appDialog';

interface LessonPlannerExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  block: CurriculumBlock;
  allBlocks?: CurriculumBlock[];
}

export function LessonPlannerExportModal({
  isOpen,
  onClose,
  block,
  allBlocks = [],
}: LessonPlannerExportModalProps) {
  const data = block.lessonPlannerData || {
    subjectTopic: block.title || 'Lesson Plan',
    yearGroupClass: '',
    priorLearning: '',
    keyVocabulary: '',
    learningObjective: '',
    successCriteria: '',
    endGoalConnections: '',
    phases: [],
    sendLowPriorAttainers: '',
    highPriorAttainers: '',
    commonMisconceptions: '',
    formativeAssessmentNotes: '',
    teacherEvaluation: '',
  };

  const [exportStyle, setExportStyle] = useState<LessonPlannerExportStyleTheme>('modern-slate');
  const [previewMode, setPreviewMode] = useState<'onenote' | 'pdf' | 'word'>('onenote');

  // Section inclusion toggles
  const [includeSetup, setIncludeSetup] = useState(true);
  const [includeIntent, setIncludeIntent] = useState(true);
  const [includePhases, setIncludePhases] = useState(true);
  const [includeAdaptive, setIncludeAdaptive] = useState(true);
  const [includeImpact, setIncludeImpact] = useState(true);
  const [pageOrientation, setPageOrientation] = useState<LessonPlannerPageOrientation>('portrait');
  const [studentFriendly, setStudentFriendly] = useState(false);
  const languageCheck = useLessonPlanLanguageCheck();

  // Status feedback flags
  const [copiedOneNote, setCopiedOneNote] = useState(false);
  const [copiedPlainText, setCopiedPlainText] = useState(false);
  const [downloadedWord, setDownloadedWord] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const theme = THEMES[exportStyle] || THEMES['modern-slate'];

  const ctx: LessonPlannerExportContext = {
    theme,
    block,
    data,
    includeSetup,
    includeIntent,
    includePhases,
    includeAdaptive,
    includeImpact,
    allBlocks,
    pageOrientation,
    studentFriendly,
  };

  const activePreviewHtml = useMemo(() => {
    if (previewMode === 'word') {
      return generateWordHtml(ctx);
    }
    if (previewMode === 'pdf') {
      return generatePDFHtml(ctx);
    }
    return generateOneNoteHtml(ctx);
  }, [ctx, previewMode]);

  if (!isOpen) return null;

  // Action 1: Copy for OneNote / Staff Notebook (HTML + Plain text fallback)
  const handleCopyOneNote = () => {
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
        void appAlert('Failed to copy formatted HTML. Falling back to plain text.');
        navigator.clipboard.writeText(plainTextPayload);
        setCopiedOneNote(true);
        setTimeout(() => setCopiedOneNote(false), 3000);
      });
    } else {
      navigator.clipboard.writeText(plainTextPayload).then(() => {
        setCopiedOneNote(true);
        setTimeout(() => setCopiedOneNote(false), 3000);
      });
    }
  };

  // Action 2: Download Word Document (.doc with styled HTML blob)
  const handleDownloadWord = () => {
    const wordHtml = generateWordHtml(ctx);
    const blob = new Blob(['\ufeff' + wordHtml], {
      type: 'application/msword;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const sanitizedTitle = (data.subjectTopic || block.title || 'Lesson_Plan').replace(/[^a-zA-Z0-9]/g, '_');
    link.download = `${sanitizedTitle}_Lesson_Plan${studentFriendly ? '_Student' : ''}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadedWord(true);
    setTimeout(() => setDownloadedWord(false), 3000);
  };

  // Action 3: Print / Save as PDF
  const handlePrintPdf = () => {
    const printHtml = generatePDFHtml(ctx, true);
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printHtml);
      printWindow.document.close();
    }
  };

  // Action 4: Copy Plain Text
  const handleCopyPlainText = () => {
    const textPayload = generatePlainText(ctx);
    navigator.clipboard.writeText(textPayload).then(() => {
      setCopiedPlainText(true);
      setTimeout(() => setCopiedPlainText(false), 3000);
    });
  };

  return createPortal(
    <div className="fixed inset-0 z-[999999] flex items-center justify-center p-2 sm:p-4 bg-slate-900/80 backdrop-blur-sm animate-fade-in">
      <div
        className={`bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden transition-all duration-300 ${
          isFullscreen
            ? 'w-full h-full rounded-none'
            : 'w-full max-w-6xl h-[92vh] max-h-[920px]'
        }`}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                Export Lesson Plan
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Format and export this lesson plan for OneNote, MS Word, or print PDF.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Left Controls + Right Preview */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          <ExportControlsPanel
            exportStyle={exportStyle}
            setExportStyle={setExportStyle}
            includeSetup={includeSetup}
            setIncludeSetup={setIncludeSetup}
            includeIntent={includeIntent}
            setIncludeIntent={setIncludeIntent}
            includePhases={includePhases}
            setIncludePhases={setIncludePhases}
            includeAdaptive={includeAdaptive}
            setIncludeAdaptive={setIncludeAdaptive}
            includeImpact={includeImpact}
            setIncludeImpact={setIncludeImpact}
            pageOrientation={pageOrientation}
            setPageOrientation={setPageOrientation}
            studentFriendly={studentFriendly}
            setStudentFriendly={setStudentFriendly}
            onCheckLanguage={() => languageCheck.runCheck(data)}
            isCheckingLanguage={languageCheck.isChecking}
            languageCheckResult={languageCheck.result}
            languageCheckError={languageCheck.error}
            onDismissLanguageCheck={languageCheck.clearResult}
            handleCopyOneNote={handleCopyOneNote}
            handleDownloadWord={handleDownloadWord}
            handlePrintPdf={handlePrintPdf}
            handleCopyPlainText={handleCopyPlainText}
            copiedOneNote={copiedOneNote}
            copiedPlainText={copiedPlainText}
            downloadedWord={downloadedWord}
          />

          <ExportPreviewPanel
            htmlContent={activePreviewHtml}
            previewMode={previewMode}
            setPreviewMode={setPreviewMode}
            isFullscreen={isFullscreen}
            setIsFullscreen={setIsFullscreen}
            pageOrientation={pageOrientation}
          />
        </div>
      </div>
    </div>,
    document.body
  );
}

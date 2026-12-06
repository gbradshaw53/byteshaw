import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Code, Play, Square, RefreshCw,
  Sparkles, Maximize2, Minimize2,
  BookOpen, Lightbulb
} from 'lucide-react';
import PythonCommandGuide from './PythonCommandGuide';
import RichTextRenderer from '../formatRenderer';
import { PathPanelIdeEditorColumn } from './PathPanelIdeEditorColumn';
import { PathPanelIdeOutputColumn } from './PathPanelIdeOutputColumn';
import { appConfirm } from '../shims';

interface PathPanelIdeProps {
  isFullscreen?: boolean;
  theme?: 'dark' | 'light';
  activeTaskTab: 'lesson' | 'exercise' | 'challenge' | 'exam';
  // The task instructions live in PathPanel's own "Selected Lesson Module"
  // panel, which the maximized IDE deliberately hides to give the editor
  // the whole screen — these let the hover floater below show them
  // without that panel being on screen.
  taskBadge?: string;
  taskTitle?: string;
  taskDescription?: string;
  taskMarkScheme?: string[];
  codeContent: string;
  setCodeContent: (val: string) => void;
  saveDraft: (val: string) => void;
  errorLine: number | null;
  setErrorLine: (line: number | null) => void;

  terminalOutput: string;
  isWaitingForInput: boolean;
  currentTypedInput: string;
  setCurrentTypedInput: (val: string) => void;
  inputsToUse: string[];
  setInputsToUse: React.Dispatch<React.SetStateAction<string[]>>;
  inputsToUseRef: React.MutableRefObject<string[]>;
  isWaitingForInputRef: React.MutableRefObject<boolean>;
  runPythonScript: (currentInputs: string[]) => Promise<void>;
  isRunning: boolean;
  handleRunClick: () => Promise<void>;
  isGrading: boolean;
  handleExamGrading: () => Promise<void>;

  handleCopyForOneNote: () => void;
  justCopiedForOneNote: boolean;

  virtualFiles?: Record<string, string>;
  setVirtualFiles?: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  showToast?: (text: string, type?: 'success' | 'error' | 'info') => void;
  activeMilestoneId?: string;
  handleInputSubmit?: (val: string) => void;
  handleResetExercise?: () => void;
}

/**
 * The "GCSE Python IDE" card — header (Run/Evaluate), editor pane, and
 * output terminal with console/text files tabs — split out of PathPanel.tsx.
 */
export function PathPanelIde({
  isFullscreen = false,
  theme = 'dark',
  activeTaskTab,
  taskBadge,
  taskTitle,
  taskDescription,
  taskMarkScheme,
  codeContent,
  setCodeContent,
  saveDraft,
  errorLine,
  setErrorLine,
  terminalOutput,
  isWaitingForInput,
  currentTypedInput,
  setCurrentTypedInput,
  runPythonScript,
  isRunning,
  handleRunClick,
  isGrading,
  handleExamGrading,
  handleCopyForOneNote,
  justCopiedForOneNote,
  virtualFiles = {},
  setVirtualFiles,
  showToast,
  activeMilestoneId = 'u1',
  handleInputSubmit,
  handleResetExercise,
}: PathPanelIdeProps) {
  const [isMaximized, setIsMaximized] = useState(false);
  const [rightPanelTab, setRightPanelTab] = useState<'terminal' | 'files'>('terminal');
  const [activeEditorTab, setActiveEditorTab] = useState<string>('main.py');
  const [isCommandGuideOpen, setIsCommandGuideOpen] = useState<boolean>(false);

  const handleInsertSnippet = (snippet: string) => {
    if (activeEditorTab === 'main.py') {
      const newCode = codeContent.trim() === '' ? `${snippet}\n` : `${codeContent.trimEnd()}\n\n${snippet}\n`;
      setCodeContent(newCode);
      saveDraft(newCode);
    } else if (setVirtualFiles && virtualFiles[activeEditorTab] !== undefined) {
      const current = virtualFiles[activeEditorTab];
      const newContent = current.trim() === '' ? `${snippet}\n` : `${current.trimEnd()}\n\n${snippet}\n`;
      setVirtualFiles(prev => ({ ...prev, [activeEditorTab]: newContent }));
    }
  };

  // Refs for terminal auto-scroll and input auto-focus
  const terminalBottomRef = useRef<HTMLDivElement>(null);
  const terminalInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (terminalBottomRef.current) {
      terminalBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
    if (isWaitingForInput && terminalInputRef.current) {
      terminalInputRef.current.focus();
    }
  }, [terminalOutput, isWaitingForInput]);

  // Text files tab state
  const fileKeys = Object.keys(virtualFiles);
  const isFileHandlingMode = activeMilestoneId === 'u8' || fileKeys.length > 0;
  const [selectedFile, setSelectedFile] = useState<string>(() => fileKeys[0] || 'scores.txt');
  const [isCreatingFile, setIsCreatingFile] = useState(false);
  const [newFileNameInput, setNewFileNameInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const keys = Object.keys(virtualFiles);
    if (!keys.includes(selectedFile) && keys.length > 0) {
      setSelectedFile(keys[0]);
    }
  }, [virtualFiles, selectedFile]);

  useEffect(() => {
    if (activeEditorTab !== 'main.py' && !fileKeys.includes(activeEditorTab)) {
      setActiveEditorTab('main.py');
    }
  }, [fileKeys, activeEditorTab]);

  useEffect(() => {
    if (!isMaximized) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // If the Command Guide or sub-modal is open, do not exit maximized mode
        if (isCommandGuideOpen) return;
        setIsMaximized(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMaximized, isCommandGuideOpen]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = (event.target?.result as string) || '';
      const name = file.name;
      if (setVirtualFiles) {
        setVirtualFiles((prev) => ({ ...prev, [name]: content }));
        setSelectedFile(name);
        setActiveEditorTab(name);
        if (showToast) showToast(`File "${name}" uploaded to workspace!`, 'success');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCreateNewFile = () => {
    let name = newFileNameInput.trim();
    if (!name) return;
    if (!name.includes('.')) name += '.txt';
    if (setVirtualFiles) {
      setVirtualFiles((prev) => ({ ...prev, [name]: '' }));
      setSelectedFile(name);
      setActiveEditorTab(name);
      setIsCreatingFile(false);
      setNewFileNameInput('');
      if (showToast) showToast(`Created new file "${name}".`, 'success');
    }
  };

  const handleDeleteFile = async (fileName: string) => {
    if ((await appConfirm(`Delete file "${fileName}"?`))) {
      if (setVirtualFiles) {
        setVirtualFiles((prev) => {
          const next = { ...prev };
          delete next[fileName];
          return next;
        });
        if (activeEditorTab === fileName) {
          setActiveEditorTab('main.py');
        }
        if (showToast) showToast(`File "${fileName}" removed.`, 'info');
      }
    }
  };

  const handleDownloadFile = (fileName: string) => {
    const content = virtualFiles[fileName] || '';
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  const card = (
    <div
      className={
        isMaximized
          ? `fixed inset-0 z-[100010] ${theme === 'light' ? 'bg-slate-100' : 'bg-[#0F172A]'} flex flex-col h-screen w-screen overflow-hidden`
          : `border ${theme === 'light' ? 'border-slate-300 bg-white shadow-xl' : 'border-[#243044] bg-[#0F172A] shadow-2xl'} rounded-2xl overflow-hidden space-y-px no-scrollbar`
      }
    >
      {/* Hidden File Input for Workspace Uploads */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept=".txt,.csv,.json,.dat,.tsv,.text,.log"
        className="hidden"
      />

      {/* IDE Header */}
      <div className={`${
        theme === 'light' ? 'bg-slate-100 border-slate-300' : 'bg-[#121A2B] border-[#243044]'
      } border-b px-5 py-3 flex items-center justify-between flex-wrap gap-3 shrink-0`}>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          <span className={`ml-2 text-xs sm:text-sm font-black uppercase tracking-wider flex items-center gap-2 ${
            theme === 'light' ? 'text-slate-900' : 'text-white'
          }`}>
            <Code className="w-4 h-4 text-blue-500" /> GCSE Python IDE
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsCommandGuideOpen(true)}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer border shadow-sm ${
              theme === 'light'
                ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300'
                : 'bg-amber-500/10 hover:bg-amber-500/25 text-amber-300 border-amber-500/30'
            }`}
            title="Open GCSE Python Syntax & Command Reference Guide"
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Python</span> Commands
          </button>
          <button
            onClick={handleRunClick}
            className={`px-4 py-1.5 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md ${
              isRunning ? 'bg-red-600 hover:bg-red-500' : 'bg-emerald-600 hover:bg-emerald-500'
            }`}
          >
            {isRunning ? <Square className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
            <span>{isRunning ? 'Stop' : 'Run'}</span>
          </button>
          {activeTaskTab === 'exam' && (
            <button
              onClick={handleExamGrading}
              disabled={isGrading || codeContent.trim() === ''}
              className="px-4 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:from-indigo-800 disabled:to-indigo-800 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              {isGrading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-purple-200" />}
              <span>Evaluate</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsMaximized(v => !v)}
            className={`p-2 rounded-xl transition-all cursor-pointer border ${
              theme === 'light'
                ? 'bg-white hover:bg-slate-200 text-slate-600 hover:text-slate-900 border-slate-300'
                : 'bg-[#182236] hover:bg-[#243044] text-[#8B96AB] hover:text-white border-[#243044]'
            }`}
            title={isMaximized ? 'Restore IDE to normal size (Esc)' : 'Expand IDE to fill the screen — more room to code'}
          >
            {isMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Maximizing instructions hover floater */}
      {isMaximized && taskTitle && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 z-10 flex items-stretch group/taskfloat">
          <div className="w-4 py-6 bg-blue-600/80 group-hover/taskfloat:bg-blue-600 rounded-r-lg flex items-center justify-center shrink-0 shadow-lg transition-colors">
            <BookOpen className="w-3.5 h-3.5 text-white" />
          </div>
          <div className="max-w-0 group-hover/taskfloat:max-w-md overflow-hidden transition-[max-width] duration-300 ease-out">
            <div className="w-96 max-h-[70vh] overflow-y-auto p-4 space-y-2.5 bg-[#0F172A] border-y border-r border-[#243044] rounded-r-xl shadow-2xl no-scrollbar">
              {taskBadge && (
                <span className="inline-block text-[9px] font-black bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-0.5 rounded-full uppercase">
                  {taskBadge}
                </span>
              )}
              <h4 className="text-sm font-black text-white">{taskTitle}</h4>
              {taskDescription && (
                <div className="text-xs text-[#8B96AB] leading-relaxed">
                  <RichTextRenderer content={taskDescription} />
                </div>
              )}
              {taskMarkScheme && taskMarkScheme.length > 0 && (
                <div className="bg-[#182236]/30 border border-[#243044] rounded-lg p-3">
                  <span className="text-[10px] font-bold text-[#8B96AB] block uppercase mb-1">OCR/AQA Examiner Board Criteria:</span>
                  <ul className="text-[10px] text-[#8B96AB] space-y-1 list-disc pl-4 font-mono">
                    {taskMarkScheme.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* IDE Body: Editor Left, Console/Files Right */}
      <div className={`grid grid-cols-1 lg:grid-cols-12 gap-px ${theme === 'light' ? 'bg-slate-200' : 'bg-[#243044]'} ${isMaximized ? 'flex-1 min-h-0 h-[calc(100vh-56px)]' : isFullscreen ? 'min-h-[560px] flex-1 min-h-0' : ''}`}>
        <PathPanelIdeEditorColumn
          theme={theme}
          isFullscreen={isFullscreen}
          isMaximized={isMaximized}
          activeEditorTab={activeEditorTab}
          setActiveEditorTab={setActiveEditorTab}
          isFileHandlingMode={isFileHandlingMode}
          fileKeys={fileKeys}
          handleDeleteFile={handleDeleteFile}
          fileInputRef={fileInputRef}
          isCreatingFile={isCreatingFile}
          setIsCreatingFile={setIsCreatingFile}
          newFileNameInput={newFileNameInput}
          setNewFileNameInput={setNewFileNameInput}
          handleCreateNewFile={handleCreateNewFile}
          setIsCommandGuideOpen={setIsCommandGuideOpen}
          handleResetExercise={handleResetExercise}
          handleCopyForOneNote={handleCopyForOneNote}
          justCopiedForOneNote={justCopiedForOneNote}
          handleDownloadFile={handleDownloadFile}
          codeContent={codeContent}
          setCodeContent={setCodeContent}
          saveDraft={saveDraft}
          errorLine={errorLine}
          setErrorLine={setErrorLine}
          virtualFiles={virtualFiles}
          setVirtualFiles={setVirtualFiles}
          showToast={showToast}
        />

        <PathPanelIdeOutputColumn
          theme={theme}
          isFullscreen={isFullscreen}
          isMaximized={isMaximized}
          fileKeys={fileKeys}
          rightPanelTab={rightPanelTab}
          setRightPanelTab={setRightPanelTab}
          isRunning={isRunning}
          fileInputRef={fileInputRef}
          setIsCreatingFile={setIsCreatingFile}
          terminalOutput={terminalOutput}
          isWaitingForInput={isWaitingForInput}
          terminalInputRef={terminalInputRef}
          terminalBottomRef={terminalBottomRef}
          currentTypedInput={currentTypedInput}
          setCurrentTypedInput={setCurrentTypedInput}
          handleInputSubmit={handleInputSubmit}
          selectedFile={selectedFile}
          setSelectedFile={setSelectedFile}
          virtualFiles={virtualFiles}
          setVirtualFiles={setVirtualFiles}
          handleDownloadFile={handleDownloadFile}
          handleDeleteFile={handleDeleteFile}
        />
      </div>

      {/* Interactive GCSE Python Syntax & Command Reference Guide */}
      <PythonCommandGuide
        isOpen={isCommandGuideOpen}
        onClose={() => setIsCommandGuideOpen(false)}
        theme={theme}
        onInsertCode={handleInsertSnippet}
        showToast={showToast}
      />
    </div>
  );

  return isMaximized ? createPortal(card, document.body) : card;
}

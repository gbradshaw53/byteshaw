import React, { type RefObject } from 'react';
import { FileText, Folder, Upload, Plus, X, Lightbulb, RotateCcw, ClipboardCopy, Check, Download } from 'lucide-react';
import PythonCodeEditor from '../python/PythonCodeEditor';

interface PathPanelIdeEditorColumnProps {
  theme: 'dark' | 'light';
  isFullscreen: boolean;
  isMaximized: boolean;
  activeEditorTab: string;
  setActiveEditorTab: (tab: string) => void;
  isFileHandlingMode: boolean;
  fileKeys: string[];
  handleDeleteFile: (fileName: string) => void;
  fileInputRef: RefObject<HTMLInputElement>;
  isCreatingFile: boolean;
  setIsCreatingFile: (value: boolean) => void;
  newFileNameInput: string;
  setNewFileNameInput: (value: string) => void;
  handleCreateNewFile: () => void;
  setIsCommandGuideOpen: (value: boolean) => void;
  handleResetExercise?: () => void;
  handleCopyForOneNote: () => void;
  justCopiedForOneNote: boolean;
  handleDownloadFile: (fileName: string) => void;
  codeContent: string;
  setCodeContent: (val: string) => void;
  saveDraft: (val: string) => void;
  errorLine: number | null;
  setErrorLine: (line: number | null) => void;
  virtualFiles: Record<string, string>;
  setVirtualFiles?: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  showToast?: (text: string, type?: 'success' | 'error' | 'info') => void;
}

/** Left column of PathPanelIde: main.py + text-file tabs, and the code/text editor body. */
export function PathPanelIdeEditorColumn({
  theme,
  isFullscreen,
  isMaximized,
  activeEditorTab,
  setActiveEditorTab,
  isFileHandlingMode,
  fileKeys,
  handleDeleteFile,
  fileInputRef,
  isCreatingFile,
  setIsCreatingFile,
  newFileNameInput,
  setNewFileNameInput,
  handleCreateNewFile,
  setIsCommandGuideOpen,
  handleResetExercise,
  handleCopyForOneNote,
  justCopiedForOneNote,
  handleDownloadFile,
  codeContent,
  setCodeContent,
  saveDraft,
  errorLine,
  setErrorLine,
  virtualFiles,
  setVirtualFiles,
  showToast,
}: PathPanelIdeEditorColumnProps) {
  return (
    <div className={`lg:col-span-7 ${theme === 'light' ? 'bg-slate-50' : 'bg-[#0B0F19]'} p-4 lg:p-5 flex flex-col space-y-3 ${isMaximized ? 'h-full min-h-0' : isFullscreen ? 'min-h-[560px]' : 'min-h-[340px]'}`}>
      {/* File Tabs Strip */}
      <div className="flex items-center justify-between px-1 gap-2 overflow-x-auto no-scrollbar pb-1 shrink-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* main.py tab */}
          <button
            type="button"
            onClick={() => setActiveEditorTab('main.py')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-t-lg text-xs font-mono transition-all cursor-pointer ${
              activeEditorTab === 'main.py'
                ? theme === 'light'
                  ? 'bg-white text-blue-600 font-bold border-t-2 border-t-blue-600 border-x border-slate-300 shadow-sm'
                  : 'bg-[#0A0F1C] text-blue-400 font-bold border-t-2 border-t-blue-500 border-x border-[#243044]'
                : theme === 'light'
                  ? 'bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-300'
                  : 'bg-[#121A2B]/70 text-[#8B96AB] hover:text-[#E4E9F2] border border-[#243044]/60'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-blue-500" />
            <span>main.py</span>
          </button>

          {/* Text Files Tabs — only shown for file handling exercises or when files are loaded */}
          {isFileHandlingMode && (
            <>
              {fileKeys.map((fName) => {
                const isActive = activeEditorTab === fName;
                return (
                  <div
                    key={fName}
                    onClick={() => setActiveEditorTab(fName)}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-t-lg text-xs font-mono transition-all group cursor-pointer ${
                      isActive
                        ? theme === 'light'
                          ? 'bg-white text-amber-700 font-bold border-t-2 border-t-amber-600 border-x border-slate-300 shadow-sm'
                          : 'bg-[#0A0F1C] text-amber-300 font-bold border-t-2 border-t-amber-500 border-x border-[#243044]'
                        : theme === 'light'
                          ? 'bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-300'
                          : 'bg-[#121A2B]/70 text-[#8B96AB] hover:text-[#E4E9F2] border border-[#243044]/60'
                    }`}
                  >
                    <Folder className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>{fName}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteFile(fName);
                      }}
                      className="p-0.5 hover:text-red-500 rounded transition-all opacity-60 hover:opacity-100 cursor-pointer ml-1"
                      title={`Remove ${fName}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}

              {/* Quick Upload and New File Tab Buttons */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                  theme === 'light'
                    ? 'bg-white hover:bg-slate-200 border-slate-300 text-slate-700'
                    : 'bg-[#182236]/80 hover:bg-[#243044] border-[#243044] text-[#8B96AB] hover:text-[#E4E9F2]'
                }`}
                title="Upload a text or CSV file (.txt, .csv)"
              >
                <Upload className="w-3.5 h-3.5 text-blue-500" />
                <span>Upload</span>
              </button>

              <button
                type="button"
                onClick={() => setIsCreatingFile(true)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                  theme === 'light'
                    ? 'bg-white hover:bg-slate-200 border-slate-300 text-slate-700'
                    : 'bg-[#182236]/80 hover:bg-[#243044] border-[#243044] text-[#8B96AB] hover:text-[#E4E9F2]'
                }`}
                title="Create a new text file"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-500" />
                <span>New</span>
              </button>
            </>
          )}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2 shrink-0">
          {activeEditorTab === 'main.py' ? (
            <>
              <button
                type="button"
                onClick={() => setIsCommandGuideOpen(true)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm ${
                  theme === 'light'
                    ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}
                title="View GCSE Python commands, syntax examples, and cheat sheet"
              >
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                <span>Commands Guide</span>
              </button>
              {handleResetExercise && (
                <button
                  type="button"
                  onClick={handleResetExercise}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm ${
                    theme === 'light'
                      ? 'bg-white hover:bg-rose-50 hover:text-rose-600 text-slate-600 border border-slate-300'
                      : 'bg-[#182236] hover:bg-rose-950/40 hover:text-rose-400 hover:border-rose-500/40 text-[#8B96AB] border border-[#243044]'
                  }`}
                  title="Reset code back to original starter template"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
                  <span>Reset Code</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleCopyForOneNote}
                disabled={codeContent.trim() === ''}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed shadow-sm ${
                  justCopiedForOneNote
                    ? 'bg-emerald-600 text-white'
                    : theme === 'light'
                      ? 'bg-white hover:bg-slate-200 text-slate-700 border border-slate-300'
                      : 'bg-[#182236] hover:bg-[#243044] text-[#8B96AB] hover:text-white border border-[#243044]'
                }`}
                title="Copy code with syntax-highlighting formatting — paste straight into OneNote"
              >
                {justCopiedForOneNote ? <Check className="w-3.5 h-3.5" /> : <ClipboardCopy className="w-3.5 h-3.5" />}
                <span>{justCopiedForOneNote ? 'Copied!' : 'Copy for OneNote'}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => handleDownloadFile(activeEditorTab)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                theme === 'light'
                  ? 'bg-white hover:bg-slate-200 text-slate-700 border-slate-300'
                  : 'bg-[#182236] hover:bg-[#243044] text-[#8B96AB] hover:text-white border-[#243044]'
              }`}
              title="Download file"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          )}
        </div>
      </div>

      {/* Quick inline new file input if triggered */}
      {isCreatingFile && (
        <div className={`p-3 rounded-xl border flex items-center gap-2 ${
          theme === 'light' ? 'bg-slate-100 border-blue-500/50' : 'bg-[#121A2B] border-blue-500/40'
        }`}>
          <input
            type="text"
            value={newFileNameInput}
            onChange={(e) => setNewFileNameInput(e.target.value)}
            placeholder="e.g. notes.txt or scores.csv"
            className={`flex-1 border rounded-lg px-3 py-1.5 text-xs outline-none font-mono ${
              theme === 'light' ? 'bg-white border-slate-300 text-slate-900' : 'bg-[#0A0F1C] border-[#243044] text-white'
            }`}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreateNewFile();
              if (e.key === 'Escape') setIsCreatingFile(false);
            }}
          />
          <button
            type="button"
            onClick={handleCreateNewFile}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg cursor-pointer shadow"
          >
            Create File
          </button>
          <button
            type="button"
            onClick={() => setIsCreatingFile(false)}
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Editor Body */}
      <div className="flex-1 flex flex-col min-h-0">
        {activeEditorTab === 'main.py' ? (
          <PythonCodeEditor
            value={codeContent}
            onChange={(val) => {
              setCodeContent(val);
              saveDraft(val);
              setErrorLine(null);
            }}
            errorLine={errorLine}
            isFullscreen={isFullscreen || isMaximized}
            theme={theme}
          />
        ) : (
          <div className="flex-1 flex flex-col space-y-2 rounded-lg bg-[#0A0F1C] border border-[#243044] p-3 min-h-[260px]">
            <div className="flex items-center justify-between text-[11px] text-[#8B96AB] border-b border-[#243044]/60 pb-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-amber-300 font-bold flex items-center gap-1.5">
                  <Folder className="w-3.5 h-3.5 text-amber-400" />
                  {activeEditorTab}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {(virtualFiles[activeEditorTab] || '').split('\n').length} lines · {(virtualFiles[activeEditorTab] || '').length} bytes
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(virtualFiles[activeEditorTab] || '');
                    if (showToast) showToast(`Copied ${activeEditorTab} to clipboard!`, 'success');
                  }}
                  className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#182236] hover:bg-[#243044] text-[#8B96AB] hover:text-white border border-[#243044] transition-all cursor-pointer"
                >
                  Copy All
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadFile(activeEditorTab)}
                  className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#182236] hover:bg-[#243044] text-[#8B96AB] hover:text-white border border-[#243044] transition-all cursor-pointer"
                >
                  Download
                </button>
              </div>
            </div>
            <textarea
              value={virtualFiles[activeEditorTab] || ''}
              onChange={(e) => {
                const val = e.target.value;
                if (setVirtualFiles) {
                  setVirtualFiles((prev) => ({ ...prev, [activeEditorTab]: val }));
                }
              }}
              className="flex-1 w-full bg-[#070B14] p-3 text-xs sm:text-sm font-mono text-emerald-300 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-amber-500/50 rounded-lg border border-[#243044]/60 resize-y leading-relaxed select-text cursor-text"
              style={{ minHeight: isFullscreen ? '480px' : isMaximized ? '420px' : '240px' }}
              placeholder="Enter text file contents here..."
            />
            <div className="bg-[#121A2B]/60 p-2 rounded border border-[#243044]/40 text-[10px] text-[#8B96AB] font-mono shrink-0 flex items-center justify-between">
              <span>💡 In Python: <strong className="text-blue-300">{`with open("${activeEditorTab}", "r") as f:`}</strong></span>
              <span className="text-slate-500 text-[9px]">Directly editable virtual file</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

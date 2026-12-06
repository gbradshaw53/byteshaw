import React, { type RefObject } from 'react';
import { Terminal, Folder, Upload, Plus, Download, Trash2 } from 'lucide-react';

interface PathPanelIdeOutputColumnProps {
  theme: 'dark' | 'light';
  isFullscreen: boolean;
  isMaximized: boolean;
  fileKeys: string[];
  rightPanelTab: 'terminal' | 'files';
  setRightPanelTab: (tab: 'terminal' | 'files') => void;
  isRunning: boolean;
  fileInputRef: RefObject<HTMLInputElement>;
  setIsCreatingFile: (value: boolean) => void;
  terminalOutput: string;
  isWaitingForInput: boolean;
  terminalInputRef: RefObject<HTMLInputElement>;
  terminalBottomRef: RefObject<HTMLDivElement>;
  currentTypedInput: string;
  setCurrentTypedInput: (val: string) => void;
  handleInputSubmit?: (val: string) => void;
  selectedFile: string;
  setSelectedFile: (name: string) => void;
  virtualFiles: Record<string, string>;
  setVirtualFiles?: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  handleDownloadFile: (fileName: string) => void;
  handleDeleteFile: (fileName: string) => void;
}

/** Right column of PathPanelIde: Console (terminal output + input capture) and Upload & Files tabs. */
export function PathPanelIdeOutputColumn({
  theme,
  isFullscreen,
  isMaximized,
  fileKeys,
  rightPanelTab,
  setRightPanelTab,
  isRunning,
  fileInputRef,
  setIsCreatingFile,
  terminalOutput,
  isWaitingForInput,
  terminalInputRef,
  terminalBottomRef,
  currentTypedInput,
  setCurrentTypedInput,
  handleInputSubmit,
  selectedFile,
  setSelectedFile,
  virtualFiles,
  setVirtualFiles,
  handleDownloadFile,
  handleDeleteFile,
}: PathPanelIdeOutputColumnProps) {
  return (
    <div className={`lg:col-span-5 ${
      theme === 'light' ? 'bg-slate-100/70 border-l border-slate-300' : 'bg-[#0A0F1C]'
    } p-4 lg:p-5 flex flex-col space-y-3 ${isMaximized ? 'h-full min-h-0' : isFullscreen ? 'min-h-[560px]' : 'min-h-[340px]'}`}>
      {/* Tabs bar */}
      <div className="flex items-center justify-between px-1 flex-wrap gap-2 shrink-0">
        <div className={`flex p-1 rounded-xl border ${
          theme === 'light' ? 'bg-white border-slate-300' : 'bg-[#050811] border-[#243044]'
        }`}>
          <button
            type="button"
            onClick={() => setRightPanelTab('terminal')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              rightPanelTab === 'terminal'
                ? 'bg-blue-600 text-white shadow-md'
                : theme === 'light' ? 'text-slate-600 hover:text-slate-900' : 'text-[#8B96AB] hover:text-[#E4E9F2]'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Console</span>
          </button>
          <button
            type="button"
            onClick={() => setRightPanelTab('files')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              rightPanelTab === 'files'
                ? 'bg-blue-600 text-white shadow-md'
                : theme === 'light' ? 'text-slate-600 hover:text-slate-900' : 'text-[#8B96AB] hover:text-[#E4E9F2]'
            }`}
          >
            <Folder className="w-3.5 h-3.5 text-amber-500" />
            <span>Upload & Files ({fileKeys.length})</span>
          </button>
        </div>

        {rightPanelTab === 'terminal' ? (
          <div className="flex items-center gap-2">
            {isRunning ? (
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            ) : (
              <span className="text-[9px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                Ready
              </span>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`px-2.5 py-1 border text-xs font-bold rounded-lg flex items-center gap-1 transition-all cursor-pointer ${
                theme === 'light' ? 'bg-white hover:bg-slate-200 border-slate-300 text-slate-700' : 'bg-[#182236] hover:bg-[#243044] border-[#243044] text-[#E4E9F2]'
              }`}
              title="Upload .txt or .csv file to Python workspace"
            >
              <Upload className="w-3.5 h-3.5 text-blue-500" />
              <span>Upload</span>
            </button>
            <button
              type="button"
              onClick={() => setIsCreatingFile(true)}
              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg flex items-center gap-1 transition-all cursor-pointer shadow"
              title="Create a new blank text file"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New File</span>
            </button>
          </div>
        )}
      </div>

      {/* TAB 1: Console / Terminal Output */}
      {rightPanelTab === 'terminal' && (
        <div className={`flex-1 min-h-0 rounded-xl p-4 text-xs font-mono flex flex-col justify-between overflow-hidden border ${
          theme === 'light'
            ? 'bg-slate-900 border-slate-800 text-emerald-400 shadow-inner'
            : 'bg-[#050811] border-[#243044] text-blue-400'
        }`}>
          <div
            onClick={() => {
              if (isWaitingForInput && terminalInputRef.current) {
                terminalInputRef.current.focus();
              }
            }}
            className={`overflow-y-auto flex-1 min-h-0 ${isMaximized ? 'h-full' : isFullscreen ? 'min-h-[380px]' : 'max-h-[280px] min-h-[200px]'} whitespace-pre-wrap leading-relaxed pr-1 text-xs font-mono no-scrollbar cursor-text`}
          >
            {terminalOutput || '>>> Press Run to start the Python interpreter...\n'}
            {isWaitingForInput && (
              <span className="relative inline font-mono align-baseline">
                {/* 1. Ultra-visible high-contrast typed text */}
                <span className="text-white font-bold bg-white/10 px-0.5 rounded tracking-wide">
                  {currentTypedInput}
                </span>

                {/* 2. Authentic blinking block cursor */}
                <span className="inline-block w-2 h-3.5 bg-emerald-400 animate-pulse ml-0.5 align-middle select-none pointer-events-none" />

                {/* 3. Real input capture overlay */}
                <input
                  ref={terminalInputRef}
                  type="text"
                  value={currentTypedInput}
                  onChange={(e) => setCurrentTypedInput(e.target.value)}
                  className="opacity-0 absolute inset-0 w-full h-full cursor-text p-0 m-0 border-none outline-none focus:outline-none pointer-events-auto text-transparent"
                  autoFocus
                  autoComplete="off"
                  spellCheck="false"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = currentTypedInput;
                      setCurrentTypedInput('');
                      if (handleInputSubmit) {
                        handleInputSubmit(val);
                      }
                    }
                  }}
                />
              </span>
            )}
            <div ref={terminalBottomRef} />
          </div>

          <div className="text-[10px] text-[#8B96AB]/30 mt-2 border-t border-[#243044]/10 pt-2 text-right shrink-0">
            {isRunning ? 'Subprocess active...' : 'Skulpt WebAssembly Sandbox Active'}
          </div>
        </div>
      )}

      {/* TAB 2: Text Files / Datasets Manager */}
      {rightPanelTab === 'files' && (
        <div className="flex-1 bg-[#050811] rounded-lg p-3 flex flex-col space-y-2 overflow-hidden border border-[#243044]/60">
          {/* File list pills */}
          {fileKeys.length > 0 ? (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar shrink-0">
              {fileKeys.map((fName) => {
                const isSel = selectedFile === fName;
                return (
                  <button
                    key={fName}
                    type="button"
                    onClick={() => setSelectedFile(fName)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono transition-all shrink-0 cursor-pointer ${
                      isSel
                        ? 'bg-blue-600/30 text-blue-300 border border-blue-500/50 font-bold'
                        : 'bg-[#0A0F1C] text-[#8B96AB] hover:text-[#E4E9F2] border border-[#243044]'
                    }`}
                  >
                    <Folder className="w-3 h-3 text-amber-400/80" />
                    <span>{fName}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-6 text-xs text-[#8B96AB] space-y-2">
              <p>No text files uploaded yet.</p>
              <button
                type="button"
                onClick={() => {
                  if (setVirtualFiles) {
                    setVirtualFiles({
                      'notes.txt': 'Python file handling demo notes.\nLine 1: Variables and expressions.\nLine 2: Conditionals and branch logic.\n',
                      'scores.txt': 'Alice,85\nBob,92\nCharlie,78\nDaisy,95\nEthan,88\n',
                    });
                    setSelectedFile('notes.txt');
                  }
                }}
                className="px-3 py-1 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white text-[10px] font-bold rounded cursor-pointer"
              >
                + Add Sample notes.txt
              </button>
            </div>
          )}

          {/* Active File Editor in Right Panel */}
          {fileKeys.length > 0 && selectedFile && (
            <div className="flex-1 flex flex-col space-y-1.5 min-h-0">
              <div className="flex items-center justify-between text-[10px] text-[#8B96AB] px-1 shrink-0">
                <span className="font-mono text-emerald-400/90 font-bold flex items-center gap-1">
                  {selectedFile}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadFile(selectedFile)}
                    className="hover:text-white flex items-center gap-1 cursor-pointer"
                    title="Download file"
                  >
                    <Download className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteFile(selectedFile)}
                    className="hover:text-red-400 flex items-center gap-1 cursor-pointer"
                    title="Delete file"
                  >
                    <Trash2 className="w-3 h-3 text-red-400/70" />
                  </button>
                </div>
              </div>

              <textarea
                value={virtualFiles[selectedFile] || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (setVirtualFiles) {
                    setVirtualFiles((prev) => ({ ...prev, [selectedFile]: val }));
                  }
                }}
                className="flex-1 w-full bg-[#0A0F1C] border border-[#243044] rounded-md p-2.5 text-[11px] font-mono text-[#E4E9F2] focus:border-blue-500 focus:outline-none resize-none no-scrollbar leading-relaxed"
                style={{ minHeight: isMaximized ? '320px' : '150px', scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                placeholder="Enter file contents here..."
              />

              <div className="bg-[#121A2B]/60 p-2 rounded border border-[#243044]/40 text-[10px] text-[#8B96AB] font-mono shrink-0">
                💡 Python: <span className="text-blue-300">{`with open("${selectedFile}", "r") as f:`}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

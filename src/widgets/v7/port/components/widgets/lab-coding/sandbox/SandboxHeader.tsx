/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowLeft, Code, Upload, Download } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';

interface SandboxHeaderProps {
  block: CurriculumBlock;
  selectedSetId: string | null;
  setSelectedSetId: (id: string | null) => void;
  isTeacherMode: boolean;
  handleUploadJSON: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleDownloadJSON: () => void;
}

export function SandboxHeader({
  block,
  selectedSetId,
  setSelectedSetId,
  isTeacherMode,
  handleUploadJSON,
  handleDownloadJSON,
}: SandboxHeaderProps) {
  return (
    <div className="flex items-center justify-between bg-gradient-to-r from-cyan-500/10 to-indigo-500/10 dark:from-cyan-950/30 dark:to-indigo-950/30 border border-cyan-100/50 dark:border-cyan-900/20 rounded-2xl p-4 relative overflow-hidden">
      <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
      <div className="flex items-center gap-3 relative">
        {selectedSetId !== null && (
          <button
            type="button"
            onClick={() => setSelectedSetId(null)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 transition-all cursor-pointer shadow-xs shrink-0 mr-1"
          >
            <ArrowLeft size={14} />
            <span>Topics</span>
          </button>
        )}
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-500 text-white shadow-md shadow-cyan-950/10">
          <Code className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-extrabold text-gray-900 dark:text-white tracking-tight">{block.title}</h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 font-medium">Interactive Coding Lab Workspace</p>
        </div>
      </div>
      {isTeacherMode && (
        <div className="flex items-center gap-2 shrink-0 relative">
          <label
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white/80 dark:bg-cyan-950/40 hover:bg-white dark:hover:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400 border border-cyan-200/60 dark:border-cyan-900/40 transition-all cursor-pointer shadow-xs shrink-0"
            title="Upload entire Interactive Coding Lab configuration as JSON"
          >
            <Upload size={14} className="text-cyan-600 dark:text-cyan-400 animate-pulse" />
            <span>Upload JSON</span>
            <input
              type="file"
              accept=".json"
              onChange={handleUploadJSON}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={handleDownloadJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white/80 dark:bg-cyan-950/40 hover:bg-white dark:hover:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400 border border-cyan-200/60 dark:border-cyan-900/40 transition-all cursor-pointer shadow-xs shrink-0"
            title="Download entire Interactive Coding Lab configuration as JSON"
          >
            <Download size={14} className="text-cyan-600 dark:text-cyan-400" />
            <span>Download JSON</span>
          </button>
        </div>
      )}
    </div>
  );
}

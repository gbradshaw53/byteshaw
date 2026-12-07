/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Terminal, CheckCircle2, XCircle } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';

interface SandboxTerminalPanelProps {
  block: CurriculumBlock;
  sandboxPassed: boolean | null;
  validationResults: { outputPassed: boolean; codePassed: boolean } | null;
  sandboxOutput: string;
  sandboxCode: string;
}

/** Under the editor: what the program printed, whether this step's checks
 *  passed, and (for HTML labs) the live web page. */
export function SandboxTerminalPanel({
  block,
  sandboxPassed,
  validationResults,
  sandboxOutput,
  sandboxCode,
}: SandboxTerminalPanelProps) {
  const language = block.sandboxData?.language || 'python';
  const check = (ok: boolean, label: string) => (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${ok ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>
      {ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />} {label}
    </span>
  );

  return (
    <div className="flex flex-col bg-slate-950 border-t border-slate-800">
      <div key={`h-${sandboxPassed}-${sandboxOutput.length}`} className={`flex flex-wrap items-center gap-2 px-3 py-2 bg-slate-900/70 border-b border-slate-800 ${sandboxPassed === false ? 'lab-shake' : ''}`}>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300"><Terminal className="w-3.5 h-3.5 text-cyan-400" /> Output</span>
        {validationResults && (
          <div className="lab-pop flex flex-wrap items-center gap-1.5">
            {check(validationResults.outputPassed, 'Output matches')}
            {check(validationResults.codePassed, 'Code checks')}
          </div>
        )}
        <span className={`ml-auto text-[11px] font-semibold ${sandboxPassed === null ? 'text-slate-500' : sandboxPassed ? 'text-emerald-400' : 'text-rose-400'}`}>
          {sandboxPassed === null ? 'Not run yet' : sandboxPassed ? 'All checks passed' : 'Not quite yet: keep going'}
        </span>
      </div>

      {sandboxPassed === true && (
        <div className="lab-rise flex items-center gap-3 px-4 py-2.5 bg-gradient-to-r from-emerald-500/15 via-cyan-500/10 to-transparent border-b border-emerald-500/20">
          <span className="lab-bounce text-2xl" aria-hidden="true">🎉</span>
          <div>
            <div className="text-sm font-bold text-emerald-300">Nailed it!</div>
            <div className="text-xs text-emerald-200/70">Every check passed. On to the next step when you&rsquo;re ready.</div>
          </div>
        </div>
      )}
      <pre key={sandboxOutput} className="lab-rise min-h-[120px] max-h-[320px] overflow-y-auto px-4 py-3 font-mono text-[13px] leading-relaxed whitespace-pre-wrap break-words text-slate-100">
        {sandboxOutput || <span className="lab-caret text-slate-500">Press <b className="text-slate-300">Run</b> (or Ctrl+Enter) to test your code. Its output appears here.</span>}
      </pre>

      {language === 'html' && (
        <div className="h-56 bg-white border-t border-slate-800 relative">
          <div className="absolute top-1 right-2 bg-slate-900 text-[10px] text-slate-300 px-1.5 py-0.5 rounded font-semibold z-10">Live page</div>
          <iframe title="html-preview" srcDoc={sandboxCode} sandbox="allow-scripts" className="w-full h-full bg-white border-none" />
        </div>
      )}
    </div>
  );
}

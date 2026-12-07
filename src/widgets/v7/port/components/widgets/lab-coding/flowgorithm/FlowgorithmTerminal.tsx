/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PictureInPicture2 } from 'lucide-react';
import { FlowgorithmConsolePanel, FlowgorithmConsolePanelProps } from './FlowgorithmConsolePanel';

interface FlowgorithmTerminalProps extends FlowgorithmConsolePanelProps {
  isPoppedOut: boolean;
  onBringBack: () => void;
}

export const FlowgorithmTerminal: React.FC<FlowgorithmTerminalProps> = ({
  isPoppedOut,
  onBringBack,
  ...panelProps
}) => {
  const { interpreter } = panelProps;
  // Grows once a program has actually been run — keeps the sidebar compact
  // while idle, but gives output/variables room to breathe while there's
  // something to look at (and stays big after completion so results don't
  // immediately shrink back down).
  const isActive = interpreter.status !== 'idle';

  return (
    // Lives in the sidebar now, right under the Classroom Player run
    // controls — it used to sit in its own full-width row below the
    // canvas, which meant seeing console output while running a program
    // required scrolling past the whole canvas first.
    <div className="w-full" id="flowgorithm-console-panel">
      {isPoppedOut ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-3xl p-4 shadow-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
            <PictureInPicture2 className="w-3.5 h-3.5" />
            Console is open in a floating window
          </div>
          <button
            onClick={onBringBack}
            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-[10px] font-bold rounded-lg transition-colors cursor-pointer shrink-0"
          >
            Bring back
          </button>
        </div>
      ) : (
        <div className={`bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-3xl p-5 shadow-sm flex flex-col transition-all duration-300 ${isActive ? 'h-[520px]' : 'h-[280px]'}`}>
          <FlowgorithmConsolePanel {...panelProps} />
        </div>
      )}
    </div>
  );
};

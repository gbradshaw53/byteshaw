import React from 'react';
import { createPortal } from 'react-dom';
import { HelpCircle, Wand2 } from 'lucide-react';

interface RobotModalsProps {
  showDocModal: boolean;
  setShowDocModal: (show: boolean) => void;
  showShareModal: boolean;
  setShowShareModal: (show: boolean) => void;
  shareString: string;
  setShareString: (str: string) => void;
  handleImport: (codeStr: string) => void;
}

export function RobotModals({
  showDocModal,
  setShowDocModal,
  showShareModal,
  setShowShareModal,
  shareString,
  setShareString,
  handleImport,
}: RobotModalsProps) {
  return (
    <>
      {showDocModal && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 p-6 rounded-xl max-w-lg w-full text-slate-200">
            <h3 className="text-lg font-bold font-sans text-white border-b border-slate-800 pb-2 mb-4 flex items-center gap-2">
              <HelpCircle className="text-emerald-400" />
              Robot Programming Guide
            </h3>

            <div className="space-y-3.5 text-xs font-sans overflow-y-auto max-h-[350px] pr-1">
              <p className="text-slate-300 leading-relaxed">
                Welcome, cadet! Let's examine how a robot makes strategic choices. Each line contains a recipe instructions from line 1 onwards:
              </p>

              <div>
                <span className="font-bold text-emerald-400 block mb-0.5">1. Actions (Green Blocks)</span>
                <span className="text-slate-400">These tell physical robot parts what to do:</span>
                <ul className="list-disc pl-5 text-slate-400 space-y-1 mt-1">
                  <li><strong>Move Forward / Backward</strong>: Rotates wheels and glides standard pixels.</li>
                  <li><strong>Turn Left / Right</strong>: Steers in directional degrees angles.</li>
                  <li><strong>Weapon strike</strong>: Shoots a heavy hit, consuming 15 Energy point resources.</li>
                  <li><strong>Shield Force</strong>: Absorbs 80% incoming damage for a few steps.</li>
                  <li><strong>Self-Repair Node</strong>: Re-injects +15 Health points at expense of 25 energy resources.</li>
                </ul>
              </div>

              <div>
                <span className="font-bold text-sky-400 block mb-0.5">2. Sensory Checks (Blue Blocks)</span>
                <p className="text-slate-400">
                  Allows reactive adaptability! <span className="text-sky-300 font-semibold">IF</span> the condition (e.g., enemy observed in front range) is true, the radar tells the CPU and the execution instantly jumps to that line number, bypassing intermediate steps.
                </p>
              </div>

              <div>
                <span className="font-bold text-amber-400 block mb-0.5">3. Unconditional jumps (Orange Blocks)</span>
                <p className="text-slate-400">
                  Creates continuous loops in memory. If reached, it redirects the processor back to a customized previous line, running that section again.
                </p>
              </div>

              <div className="bg-slate-900 p-2.5 rounded border border-slate-800 text-slate-400 font-mono">
                <span className="text-amber-500 font-semibold block mb-1 uppercase text-[10px] tracking-wide">Pro Tip:</span>
                If the program finishes the last line block, it flows back to LINE 1. Make sure to arrange your loops wisely!
              </div>
            </div>

            <button
              id="close-guide-btn"
              onClick={() => setShowDocModal(false)}
              className="mt-6 w-full bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold py-2 rounded-lg transition text-xs shadow cursor-pointer text-center block"
            >
              Back to Cyber-Deck
            </button>
          </div>
        </div>,
        document.body
      )}

      {showShareModal && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 p-6 rounded-xl max-w-md w-full text-slate-200">
            <h3 className="text-lg font-bold font-sans text-white border-b border-slate-800 pb-2 mb-4 flex items-center gap-2">
              <Wand2 className="text-indigo-400" />
              Blueprint Cyber Sharing Deck
            </h3>
            
            <p className="text-xs text-slate-400 mb-4">
              Pass this robot design to other students in your classroom! They can paste this string to fight your custom robot rules.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Your Export Code</label>
                <textarea
                  id="share-string-textarea"
                  readOnly
                  value={shareString}
                  onClick={(e) => e.currentTarget.select()}
                  className="w-full h-24 bg-slate-950 border border-slate-800 rounded p-2 text-[10px] font-mono select-all text-slate-300 focus:outline-none"
                />
                <span className="text-[10.5px] text-emerald-400 block mt-1">✓ Click the box to select all & copy it.</span>
              </div>

              <div className="pt-2 border-t border-slate-800">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">Paste Classmate Blueprint String</label>
                <div className="flex gap-2">
                  <input
                    id="import-blueprint-input"
                    type="text"
                    placeholder="Paste your classmate's code here..."
                    className="flex-1 bg-slate-950 border border-slate-800 text-xs rounded px-2 text-slate-300 font-mono"
                  />
                  <button
                    id="submit-import-btn"
                    onClick={() => {
                      const inp = document.getElementById('import-blueprint-input') as HTMLInputElement;
                      if (inp && inp.value) {
                        handleImport(inp.value);
                      } else {
                        window.showAlert?.('INPUT EXHAUSTION ERROR', 'Please paste a classmate blueprint string first before executing import sequence.', 'error');
                      }
                    }}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2 rounded text-xs transition cursor-pointer"
                  >
                    Import Bot
                  </button>
                </div>
              </div>
            </div>

            <button
              id="close-share-modal-btn"
              onClick={() => {
                setShowShareModal(false);
                setShareString('');
              }}
              className="mt-5 w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2 rounded text-xs transition cursor-pointer"
            >
              Cancel Deck
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

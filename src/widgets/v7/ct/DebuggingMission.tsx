import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cpu, CheckCircle2, AlertCircle, RefreshCw, ArrowRight } from 'lucide-react';
import { CTTab } from './types';

interface DebuggingMissionProps {
  studentName: string;
  debugStatus: 'idle' | 'running_buggy' | 'running_fixed' | 'patched';
  selectedFixOption: string | null;
  carCounter: number;
  debugFeedback: 'none' | 'success' | 'fail';
  handleRunBuggyCode: () => void;
  handleApplyFix: (optionId: string) => void;
  handleRunPatchedCode: () => void;
  handleResetChallenge: (challenge: 'decomp' | 'pattern' | 'abstract' | 'logic' | 'debug' | 'binary') => void;
  setActiveTab: (tab: CTTab) => void;
}

export function DebuggingMission({
  studentName,
  debugStatus,
  selectedFixOption,
  carCounter,
  debugFeedback,
  handleRunBuggyCode,
  handleApplyFix,
  handleRunPatchedCode,
  handleResetChallenge,
  setActiveTab
}: DebuggingMissionProps) {
  return (
    <motion.div
      key="debugging-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-2.5 text-indigo-600 dark:text-indigo-400">
          <Cpu className="w-6 h-6 text-emerald-500" />
          <h3 className="text-xl font-black tracking-tight">Mission 5: The Smart-City Code Doctor</h3>
        </div>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <strong>The Scenario:</strong> A major software bug has hit the city's automated traffic light flow system. The computer program is stuck in an <strong>infinite loop</strong>, causing massive traffic gridlocks!
          <br />
          <strong>Your Mission:</strong> Run the faulty code to diagnose the bug. Then, select the correct code patch from the options, apply the fix, and run the simulation to let the waiting cars pass safely.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Code Editor Panel */}
        <div className="lg:col-span-5 bg-slate-900 rounded-xl p-5 border border-slate-800 space-y-4 shadow-inner">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <span className="text-xs font-mono font-bold text-slate-400">traffic_controller.py</span>
            <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-mono">Python 3</span>
          </div>
          
          <div className="font-mono text-xs md:text-sm space-y-2">
            <div className="text-slate-500"># Smart-City Auto Traffic Loop</div>
            <div><span className="text-pink-400">cars_waiting</span> = <span className="text-violet-400">5</span></div>
            <div className="text-slate-500"></div>
            <div><span className="text-cyan-400">while</span> <span className="text-pink-400">cars_waiting</span> &gt; <span className="text-violet-400">0</span>:</div>
            <div className="pl-6"><span className="text-amber-400">print</span>(<span className="text-emerald-300">"🟢 Light Green: car passes!"</span>)</div>
            
            {/* Highlights fixed line insertion point */}
            {debugStatus === 'patched' || debugStatus === 'running_fixed' ? (
              <div className="pl-6 bg-emerald-950/80 border-l-2 border-emerald-500 text-emerald-400 py-1 font-extrabold animate-pulse">
                cars_waiting = cars_waiting - 1  # Fixed!
              </div>
            ) : (
              <div className="pl-6 bg-rose-950/40 border-l-2 border-rose-500/40 text-slate-500 py-1 italic">
                # [⚠️ BUG: missing countdown command!]
              </div>
            )}
            <div className="text-slate-500"></div>
            <div><span className="text-amber-400">print</span>(<span className="text-emerald-300">"🎉 Gridlock Cleared!"</span>)</div>
          </div>

          <div className="pt-3 flex gap-2">
            <button
              onClick={handleRunBuggyCode}
              disabled={debugStatus === 'running_fixed' || debugStatus === 'running_buggy'}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-30 text-white text-xs font-black rounded-lg cursor-pointer"
            >
              Run Buggy Code
            </button>
            {debugStatus === 'patched' && (
              <button
                onClick={handleRunPatchedCode}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-lg cursor-pointer animate-bounce"
              >
                🚀 Patch & Run fixed Code
              </button>
            )}
          </div>
        </div>

        {/* Simulation Panel */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-950 border border-gray-200 dark:border-slate-900 rounded-xl p-5 flex flex-col justify-between gap-5">
          {/* Interactive Visual Canvas */}
          <div className="relative h-[180px] bg-slate-900 rounded-lg overflow-hidden flex flex-col justify-between p-4 border border-slate-800">
            
            {/* Traffic light indicator */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-mono font-bold text-slate-300">Traffic Node Simulator</span>
              <div className="flex gap-2">
                <span className={`w-3.5 h-3.5 rounded-full ${debugStatus === 'running_fixed' ? 'bg-emerald-500 shadow-lg shadow-emerald-400' : 'bg-rose-500 shadow-lg shadow-rose-400 animate-pulse'}`} />
                <span className="text-xs font-black text-slate-400">
                  {debugStatus === 'running_fixed' ? '🟢 GREEN LIGHT' : '🔴 RED ALERT'}
                </span>
              </div>
            </div>

            {/* Car stream */}
            <div className="relative h-14 bg-slate-800/60 rounded-xl border border-slate-700/40 flex items-center px-4 overflow-hidden">
              {debugStatus === 'running_buggy' && (
                <div className="flex gap-2 animate-bounce">
                  <span className="text-2xl">🚗</span>
                  <span className="text-2xl">🚕</span>
                  <span className="text-2xl">🚙</span>
                  <span className="text-2xl">🚌</span>
                  <span className="text-2xl">🚛</span>
                  <span className="text-2xl">🚗</span>
                  <span className="text-2xl">🚕</span>
                </div>
              )}

              {debugStatus === 'running_fixed' && (
                <div className="flex gap-3">
                  {Array.from({ length: carCounter }).map((_, idx) => (
                    <motion.span 
                      key={idx} 
                      layoutId={`car-${idx}`}
                      className="text-2xl"
                      animate={{ x: 300, opacity: 0 }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: idx * 0.4 }}
                    >
                      🚗
                    </motion.span>
                  ))}
                </div>
              )}

              {debugStatus === 'idle' && (
                <div className="text-xs text-slate-400 font-mono italic">Click 'Run Buggy Code' to run diagnostics...</div>
              )}

              {debugStatus === 'patched' && (
                <div className="text-xs text-emerald-400 font-mono">Code patched successfully. Click 'Patch & Run'!</div>
              )}
            </div>

            {/* Status logs */}
            <div className="text-[11px] font-mono bg-slate-950 p-2.5 rounded border border-slate-800/80 max-h-16 overflow-y-auto">
              {debugStatus === 'running_buggy' && (
                <div className="text-rose-400 animate-pulse">
                  [INFINITE LOOP ALERT] cars_waiting is stuck at 5! Light stays RED. CPU Temp rising. Let a car pass!
                </div>
              )}
              {debugStatus === 'running_fixed' && (
                <div className="text-emerald-400">
                  [DEBUGGER FIXED] Remaining: {carCounter} cars. Driving past signal...
                </div>
              )}
              {debugStatus === 'idle' && (
                <div className="text-slate-400">System idle. Ready for load tests.</div>
              )}
              {debugStatus === 'patched' && (
                <div className="text-emerald-400">Patch ready: subtraction decrement inserted on line 5.</div>
              )}
            </div>
          </div>

          {/* Code repair choices */}
          <div className="space-y-3">
            <span className="text-sm font-black text-gray-700 dark:text-slate-300 uppercase tracking-wider block">Choose the Repair Patch:</span>
            
            <div className="space-y-3">
              {/* Option 1 */}
              <button
                onClick={() => handleApplyFix('fix-1')}
                disabled={debugStatus === 'running_fixed'}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  selectedFixOption === 'fix-1' 
                    ? 'bg-rose-50 dark:bg-rose-950/20 border-rose-400 text-rose-900 dark:text-rose-300' 
                    : 'bg-slate-50 dark:bg-slate-900 border-gray-200 dark:border-slate-800 hover:bg-gray-100 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                }`}
              >
                <span className="font-extrabold text-sm block">🔧 Option 1: Change Conditional Check</span>
                <span className="font-mono text-xs text-slate-500 pl-3 block mt-1">while cars_waiting == 0:</span>
              </button>

              {/* Option 2 (Correct) */}
              <button
                onClick={() => handleApplyFix('fix-2')}
                disabled={debugStatus === 'running_fixed'}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  selectedFixOption === 'fix-2' 
                    ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-400 text-emerald-900 dark:text-emerald-300' 
                    : 'bg-slate-50 dark:bg-slate-900 border-gray-200 dark:border-slate-800 hover:bg-gray-100 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                }`}
              >
                <span className="font-extrabold text-sm block">🚀 Option 2: Decrement waiting count (Correct fix!)</span>
                <span className="font-mono text-xs text-slate-500 pl-3 block mt-1">cars_waiting = cars_waiting - 1</span>
              </button>

              {/* Option 3 */}
              <button
                onClick={() => handleApplyFix('fix-3')}
                disabled={debugStatus === 'running_fixed'}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  selectedFixOption === 'fix-3' 
                    ? 'bg-rose-50 dark:bg-rose-950/20 border-rose-400 text-rose-900 dark:text-rose-300' 
                    : 'bg-slate-50 dark:bg-slate-900 border-gray-200 dark:border-slate-800 hover:bg-gray-100 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                }`}
              >
                <span className="font-extrabold text-sm block">🔧 Option 3: Reset waiting variables</span>
                <span className="font-mono text-xs text-slate-500 pl-3 block mt-1">cars_waiting = 0</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Feedback alerts */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-slate-200 dark:border-slate-800">
        <span className="text-xs text-slate-400">
          Infinite loops occur when the conditional check (e.g., waiting &gt; 0) stays true forever. Programmers must ensure the variables change inside the loop!
        </span>

        <button
          onClick={() => handleResetChallenge('debug')}
          className="p-3 border-2 border-gray-200 hover:bg-gray-100 dark:border-slate-800 dark:hover:bg-slate-800 rounded-xl text-slate-500 transition-all cursor-pointer flex items-center gap-1.5 font-bold"
        >
          <RefreshCw className="w-4 h-4" />
          <span className="text-xs">Reset Code Hospital</span>
        </button>
      </div>

      <AnimatePresence>
        {debugFeedback === 'success' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="p-5 bg-emerald-50 dark:bg-emerald-950/20 border-2 border-emerald-200 dark:border-emerald-800/40 rounded-2xl flex items-start gap-4">
            <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
            <div className="space-y-2 text-sm md:text-base text-slate-800 dark:text-slate-200">
              <strong className="text-emerald-900 dark:text-emerald-400 font-black text-lg block">🏥 Code Repaired Successfully!</strong>
              <p className="leading-relaxed">
                Splendid debugging, {studentName}! You spotted that the loop was infinite because `cars_waiting` was never decremented. By subtracting 1 inside the loop, the check eventually becomes false, allowing the program to end safely. The traffic flows again!
              </p>
              <button
                onClick={() => setActiveTab('binary_search')}
                className="mt-2 text-indigo-600 dark:text-indigo-400 hover:underline font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Move to Binary Sonar Search Lab</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {selectedFixOption && selectedFixOption !== 'fix-2' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="p-5 bg-rose-50 dark:bg-rose-950/20 border-2 border-rose-200 dark:border-rose-800/40 rounded-2xl flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
            <div className="space-y-1.5 text-sm md:text-base text-slate-800 dark:text-slate-200">
              <strong className="text-rose-900 dark:text-rose-400 font-black text-lg block">Logical Error Remains</strong>
              <p className="leading-relaxed">
                That patch didn't fix the loop! Option 1 would stop the loop from ever starting (cars stay gridlocked), and Option 3 clears variables without counting individual cars. Choose Option 2 to deduct one car waiting on each iteration!
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

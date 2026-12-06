import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, CheckCircle2, AlertCircle, RefreshCw, ArrowRight } from 'lucide-react';
import { CTTab } from './types';

interface AlgorithmMissionProps {
  studentName: string;
  inputB: boolean;
  inputC: boolean;
  gate1Operator: 'AND' | 'OR' | 'XOR';
  gate2Operator: 'AND' | 'OR' | 'XOR';
  logicFeedback: 'none' | 'success' | 'fail';
  setInputB: React.Dispatch<React.SetStateAction<boolean>>;
  setInputC: React.Dispatch<React.SetStateAction<boolean>>;
  setGate1Operator: (op: 'AND' | 'OR' | 'XOR') => void;
  setGate2Operator: (op: 'AND' | 'OR' | 'XOR') => void;
  setLogicFeedback: (feedback: 'none' | 'success' | 'fail') => void;
  evaluateLogic: () => void;
  handleResetChallenge: (challenge: 'decomp' | 'pattern' | 'abstract' | 'logic' | 'debug' | 'binary') => void;
  setActiveTab: (tab: CTTab) => void;
}

export function AlgorithmMission({
  studentName,
  inputB,
  inputC,
  gate1Operator,
  gate2Operator,
  logicFeedback,
  setInputB,
  setInputC,
  setGate1Operator,
  setGate2Operator,
  setLogicFeedback,
  evaluateLogic,
  handleResetChallenge,
  setActiveTab
}: AlgorithmMissionProps) {
  return (
    <motion.div
      key="algorithm-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-2.5 text-indigo-600 dark:text-indigo-400">
          <Zap className="w-6 h-6 text-yellow-500" />
          <h3 className="text-xl font-black tracking-tight">Mission 4: The Cyber Security Locksmith</h3>
        </div>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <strong>The Scenario:</strong> A rogue AI has locked down the main school server cluster! To unlock the doors, you need to configure a conditional logic hardware circuit board.
          <br />
          <strong>Your Mission:</strong> Configure the two logic gates (**Gate 1** and **Gate 2**) by selecting operators (AND, OR, XOR) so that when input signals are tested, the final circuit output is **TRUE** (which overrides the lock!).
        </p>
      </div>

      <div className="bg-slate-900 text-slate-100 rounded-2xl p-6 border border-slate-800 relative overflow-hidden">
        {/* Glowing circuit background effect */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.08)_0,transparent_100%)] pointer-events-none" />

        {/* Logic Diagram */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10 max-w-3xl mx-auto py-6">
          
          {/* Left Column: Inputs */}
          <div className="space-y-5 w-full md:w-56 shrink-0">
            {/* Input A */}
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3.5 flex items-center justify-between shadow-sm">
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Input A</span>
                <span className="text-xs md:text-sm font-black text-slate-100">🔌 Main Power Line</span>
              </div>
              <span className="px-2.5 py-1 text-xs font-mono font-black rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                TRUE
              </span>
            </div>

            {/* Input B */}
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3.5 flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Input B</span>
                <span className="text-xs md:text-sm font-black text-slate-100">🔑 Override Switch</span>
                <label className="text-[10px] text-slate-400 block cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={inputB} 
                    onChange={(e) => { setInputB(e.target.checked); setLogicFeedback('none'); }}
                    className="mr-1.5 accent-indigo-500 rounded cursor-pointer"
                  />
                  Toggle Switch
                </label>
              </div>
              <span className={`px-2.5 py-1 text-xs font-mono font-black rounded-lg border transition-colors ${inputB ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border-rose-500/30'}`}>
                {inputB ? 'TRUE' : 'FALSE'}
              </span>
            </div>

            {/* Input C */}
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3.5 flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Input C</span>
                <span className="text-xs md:text-sm font-black text-slate-100">💳 Card Clearance</span>
                <label className="text-[10px] text-slate-400 block cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={inputC} 
                    onChange={(e) => { setInputC(e.target.checked); setLogicFeedback('none'); }}
                    className="mr-1.5 accent-indigo-500 rounded cursor-pointer"
                  />
                  Swipe Card
                </label>
              </div>
              <span className={`px-2.5 py-1 text-xs font-mono font-black rounded-lg border transition-colors ${inputC ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border-rose-500/30'}`}>
                {inputC ? 'TRUE' : 'FALSE'}
              </span>
            </div>
          </div>

          {/* Middle Connective Column: Gate 1 */}
          <div className="flex flex-col items-center justify-center p-4 bg-slate-800/40 border border-slate-800 rounded-2xl w-full md:w-44 shrink-0 shadow-inner">
            <span className="text-[10px] font-mono text-indigo-400 font-extrabold uppercase tracking-widest mb-2">Gate 1</span>
            <div className="space-y-2 w-full text-center">
              <label className="text-xs text-slate-400 block">Select Operator</label>
              <select
                value={gate1Operator}
                onChange={(e) => { setGate1Operator(e.target.value as 'AND' | 'OR' | 'XOR'); setLogicFeedback('none'); }}
                className="bg-slate-900 border border-slate-700 text-white rounded-lg px-2.5 py-1.5 text-xs font-black focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full cursor-pointer"
              >
                <option value="AND">AND (Both must be True)</option>
                <option value="OR">OR (Either can be True)</option>
                <option value="XOR">XOR (Only one is True)</option>
              </select>
            </div>
            <div className="text-[10px] text-slate-500 mt-3 font-mono">Processes: Input A & B</div>
          </div>

          {/* Right Connection Column: Gate 2 */}
          <div className="flex flex-col items-center justify-center p-4 bg-slate-800/40 border border-slate-800 rounded-2xl w-full md:w-44 shrink-0 shadow-inner">
            <span className="text-[10px] font-mono text-indigo-400 font-extrabold uppercase tracking-widest mb-2">Gate 2 (Final)</span>
            <div className="space-y-2 w-full text-center">
              <label className="text-xs text-slate-400 block">Select Operator</label>
              <select
                value={gate2Operator}
                onChange={(e) => { setGate2Operator(e.target.value as 'AND' | 'OR' | 'XOR'); setLogicFeedback('none'); }}
                className="bg-slate-900 border border-slate-700 text-white rounded-lg px-2.5 py-1.5 text-xs font-black focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full cursor-pointer"
              >
                <option value="AND">AND (Both must be True)</option>
                <option value="OR">OR (Either can be True)</option>
                <option value="XOR">XOR (Only one is True)</option>
              </select>
            </div>
            <div className="text-[10px] text-slate-500 mt-3 font-mono">Processes: Gate 1 & C</div>
          </div>

          {/* Final Column: Output Gate */}
          <div className="flex flex-col items-center justify-center p-4 bg-slate-900/80 border border-slate-700 rounded-xl text-center w-full md:w-32">
            <span className="text-[10px] font-mono text-slate-400 block">SYSTEM STATUS</span>
            <div className="my-2 text-2xl animate-pulse">
              {logicFeedback === 'success' ? '🔓' : '🔒'}
            </div>
            <span className={`text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${logicFeedback === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
              {logicFeedback === 'success' ? 'Unlocked' : 'Locked'}
            </span>
          </div>
        </div>
      </div>

      {/* Feedback Hub alerts */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-slate-200 dark:border-slate-800">
        <span className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
          💡 <strong>Hint:</strong> If Input A is True, Input B is False, and Input C is True... what operator makes Gate 1 True, and what operator makes Gate 2 (Gate 1 AND/OR/XOR C) True?
        </span>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleResetChallenge('logic')}
            className="p-3 border-2 border-gray-200 hover:bg-gray-100 dark:border-slate-800 dark:hover:bg-slate-800 rounded-xl text-slate-500 transition-all cursor-pointer flex items-center gap-1.5 font-bold"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="text-xs">Reset Circuit</span>
          </button>

          <button
            onClick={evaluateLogic}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-black rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Zap className="w-4 h-4 text-yellow-300" />
            <span>Test & Fire Circuit</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {logicFeedback === 'success' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="p-5 bg-emerald-50 dark:bg-emerald-950/20 border-2 border-emerald-200 dark:border-emerald-800/40 rounded-2xl flex items-start gap-4">
            <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
            <div className="space-y-2 text-sm md:text-base text-slate-800 dark:text-slate-200">
              <strong className="text-emerald-900 dark:text-emerald-400 font-black text-lg block">🔑 AI Override Complete!</strong>
              <p className="leading-relaxed">
                Sublime logic, {studentName}! You configured the hardware switches and logic gates perfectly. Conditional gates are the absolute foundation of silicon chips and system operations. The server cluster is unlocked!
              </p>
              <button
                onClick={() => setActiveTab('debugging')}
                className="mt-2 text-indigo-600 dark:text-indigo-400 hover:underline font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Move to Debugging Lab</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {logicFeedback === 'fail' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="p-5 bg-rose-50 dark:bg-rose-950/20 border-2 border-rose-200 dark:border-rose-800/40 rounded-2xl flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
            <div className="space-y-1.5 text-sm md:text-base text-slate-800 dark:text-slate-200">
              <strong className="text-rose-900 dark:text-rose-400 font-black text-lg block">Circuit Error: Access Denied</strong>
              <p className="leading-relaxed">
                The security vault sparks with red currents! Your current logical operators did not produce a final **TRUE** signal. Look at the inputs, test other gate combinations, and swipe or toggle inputs where necessary!
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

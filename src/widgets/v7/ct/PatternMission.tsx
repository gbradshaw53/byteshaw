import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Compass, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { CTTab } from './types';

interface PatternMissionProps {
  studentName: string;
  selectedPatternId: string | null;
  isDroneAnimating: boolean;
  handlePatternSelect: (id: string, isCorrect: boolean) => void;
  setActiveTab: (tab: CTTab) => void;
}

const droneActions = [
  'Move Forward 5 metres', 'Scan for Obstacles', 'Turn Right 90°',
  'Move Forward 5 metres', 'Scan for Obstacles', 'Turn Right 90°',
  'Move Forward 5 metres', 'Scan for Obstacles', 'Turn Right 90°',
  'Move Forward 5 metres', 'Scan for Obstacles', 'Turn Right 90°'
];

const patternOptions = [
  { 
    id: 'p-opt-a', 
    title: '🔄 Option A: Repeat Loop (Optimized)', 
    formula: 'Repeat 4 times:\n  [Move Forward 5m ➔ Scan for Obstacles ➔ Turn Right 90°]', 
    isCorrect: true, 
    explanation: '🎉 Perfect! You noticed that drawing a square requires repeating the exact same 3 steps on all 4 sides. This saves massive code space and drone memory!' 
  },
  { 
    id: 'p-opt-b', 
    title: '⚠️ Option B: Incorrect Steps', 
    formula: 'Repeat 12 times:\n  [Move Forward 5m ➔ Turn Right 90°]', 
    isCorrect: false, 
    explanation: '❌ Not quite! This formula repeats 12 times and misses the scan step entirely. It would drive the drone in circles three times without any safety scanners!' 
  },
  { 
    id: 'p-opt-c', 
    title: '🛑 Option C: Reaction Mode', 
    formula: 'If Obstacle Detected:\n  [Turn Right 90°]\nElse:\n  [Move Forward 5m]', 
    isCorrect: false, 
    explanation: '❌ Incorrect. While reactive programming is useful for obstacle avoidance, this does not follow our pre-planned warehouse inspection route.' 
  }
];

export function PatternMission({
  studentName,
  selectedPatternId,
  isDroneAnimating,
  handlePatternSelect,
  setActiveTab
}: PatternMissionProps) {
  return (
    <motion.div
      key="pattern-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-2.5 text-indigo-600 dark:text-indigo-400">
          <Compass className="w-6 h-6" />
          <h3 className="text-xl font-black tracking-tight">Mission 2: The Warehouse Drone Inspector</h3>
        </div>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <strong>The Scenario:</strong> You are coding a flying security drone to inspect a square layout in a modern shipping facility. Its current code list has 12 lines of text, which takes up too much of its limited microchip brain memory!
          <br />
          <strong>Your Mission:</strong> Find the repeating sequence (pattern recognition) and select the perfect <strong>compressed loop code</strong> below to clean up the code.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Raw Instructions Panel */}
        <div className="lg:col-span-5 bg-slate-900 text-slate-100 rounded-xl p-5 border border-slate-800 space-y-4 shadow-inner">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-mono font-bold text-slate-400">drone_code_v1.py</span>
            <span className="text-xs bg-indigo-900/60 text-indigo-400 px-2.5 py-1 rounded border border-indigo-500/35 font-extrabold">Raw 12 Lines</span>
          </div>
          <div className="space-y-1.5 max-h-[250px] overflow-y-auto pr-2">
            {droneActions.map((action, idx) => (
              <div key={idx} className="flex items-center gap-3 text-xs md:text-sm font-mono py-1.5 border-b border-slate-900/50">
                <span className="text-slate-500 select-none">{(idx + 1).toString().padStart(2, '0')}:</span>
                <span className={idx % 3 === 0 ? 'text-emerald-400' : idx % 3 === 1 ? 'text-amber-400' : 'text-indigo-400'}>
                  {action}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Drone Flight Stage */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-950 border border-gray-200 dark:border-slate-900 rounded-xl p-5 flex flex-col justify-between gap-5">
          {/* Interactive flight map */}
          <div className="relative h-[200px] bg-slate-50 dark:bg-slate-900 rounded-lg border border-gray-100 dark:border-slate-800 overflow-hidden flex items-center justify-center">
            {/* Square Flight Path line */}
            <div className="absolute w-[120px] h-[120px] border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-md" />
            
            {/* Delivery Stations */}
            <div className="absolute -translate-x-[60px] -translate-y-[60px] w-3 h-3 rounded-full bg-indigo-500 shadow-md" title="Station 1" />
            <div className="absolute translate-x-[60px] -translate-y-[60px] w-3 h-3 rounded-full bg-indigo-500 shadow-md" title="Station 2" />
            <div className="absolute translate-x-[60px] translate-y-[60px] w-3 h-3 rounded-full bg-indigo-500 shadow-md" title="Station 3" />
            <div className="absolute -translate-x-[60px] translate-y-[60px] w-3 h-3 rounded-full bg-indigo-500 shadow-md" title="Station 4" />

            {/* Visual Drone Sprite */}
            <motion.div 
              className="absolute w-10 h-10 flex items-center justify-center bg-indigo-600 text-white text-lg rounded-xl shadow-xl z-10"
              animate={isDroneAnimating ? {
                x: [-60, 60, 60, -60, -60],
                y: [-60, -60, 60, 60, -60],
                rotate: [0, 90, 180, 270, 360]
              } : { x: -60, y: -60 }}
              transition={{
                duration: 4.5,
                ease: "easeInOut",
                repeat: isDroneAnimating ? 1 : 0
              }}
            >
              🛸
            </motion.div>

            <div className="absolute top-3 left-3 text-xs bg-slate-200/80 dark:bg-slate-800/80 px-2.5 py-1 rounded text-slate-600 dark:text-slate-400 font-bold border border-gray-300/30">
              Flight Simulator Live
            </div>
          </div>

          <div className="space-y-3">
            <span className="text-sm font-black text-gray-700 dark:text-slate-300 uppercase tracking-wider block">Select the Best Code Formula:</span>
            <div className="space-y-3.5">
              {patternOptions.map(opt => {
                const isSelected = selectedPatternId === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handlePatternSelect(opt.id, opt.isCorrect)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col gap-2 ${
                      isSelected
                        ? opt.isCorrect
                          ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-400 text-emerald-900 dark:text-emerald-300'
                          : 'bg-rose-50 dark:bg-rose-950/20 border-rose-400 text-rose-900 dark:text-rose-300'
                        : 'bg-slate-50 dark:bg-slate-900 border-gray-200 dark:border-slate-800 hover:bg-gray-100 dark:hover:bg-slate-800/40 text-gray-800 dark:text-slate-300'
                    }`}
                  >
                    <span className="font-extrabold text-sm md:text-base">{opt.title}</span>
                    <span className="font-mono text-xs opacity-95 whitespace-pre-line leading-relaxed pl-2 border-l-2 border-slate-300 dark:border-slate-700">
                      {opt.formula}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Hub alerts */}
      <AnimatePresence>
        {selectedPatternId && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className={`p-5 border-2 rounded-2xl flex items-start gap-4 ${
              patternOptions.find(o => o.id === selectedPatternId)?.isCorrect
                ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40 text-emerald-900 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800/40 text-rose-900 dark:text-rose-300'
            }`}
          >
            {patternOptions.find(o => o.id === selectedPatternId)?.isCorrect ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1.5 text-sm md:text-base">
              <strong className="font-black text-lg block">
                {patternOptions.find(o => o.id === selectedPatternId)?.isCorrect ? `Woohoo! Excellent Loop, ${studentName}!` : 'Try Again!'}
              </strong>
              <p className="leading-relaxed opacity-90">
                {patternOptions.find(o => o.id === selectedPatternId)?.explanation}
              </p>
              {patternOptions.find(o => o.id === selectedPatternId)?.isCorrect && (
                <button
                  onClick={() => setActiveTab('abstraction')}
                  className="mt-2 text-indigo-600 dark:text-indigo-400 hover:underline font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Next: Abstraction Transit Lab</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

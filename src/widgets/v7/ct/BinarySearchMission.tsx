import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Anchor, Search, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

interface BinarySearchMissionProps {
  studentName: string;
  targetDepth: number;
  binaryGuess: string;
  guessesList: Array<{ depth: number; feedback: 'deeper' | 'shallower' | 'correct' }>;
  pingsLeft: number;
  binaryStatus: 'playing' | 'won' | 'lost';
  minDepth: number;
  maxDepth: number;
  sonarAnimation: boolean;
  activeDivingDepth: number;
  setBinaryGuess: (guess: string) => void;
  handlePingSonar: () => void;
  handleResetChallenge: (challenge: 'decomp' | 'pattern' | 'abstract' | 'logic' | 'debug' | 'binary') => void;
}

export function BinarySearchMission({
  studentName,
  targetDepth,
  binaryGuess,
  guessesList,
  pingsLeft,
  binaryStatus,
  minDepth,
  maxDepth,
  sonarAnimation,
  activeDivingDepth,
  setBinaryGuess,
  handlePingSonar,
  handleResetChallenge
}: BinarySearchMissionProps) {
  return (
    <motion.div
      key="binary-search-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-2.5 text-indigo-600 dark:text-indigo-400">
          <Anchor className="w-6 h-6 text-orange-500" />
          <h3 className="text-xl font-black tracking-tight">Mission 6: The Deep-Sea Gold Hunter</h3>
        </div>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <strong>The Scenario:</strong> You are piloting an exploration submarine looking for a sunken pirate galleon carrying gold. The treasure is resting at a hidden depth between **1 and 100 metres**.
          <br />
          <strong>Your Mission:</strong> You only have **7 sonar pings** before your sub's batteries drain completely! Use **binary search** (guessing the exact middle number of the remaining range) to locate the chest before you run out of power!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Guesses Log Column */}
        <div className="lg:col-span-4 bg-slate-900 rounded-xl p-5 border border-slate-800 flex flex-col justify-between space-y-4 shadow-inner">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-mono font-bold text-slate-400">sonar_logs.txt</span>
              <span className="text-[10px] bg-orange-950 text-orange-400 px-2.5 py-1 rounded border border-orange-500/20 font-mono font-extrabold">
                ⚡ {pingsLeft} Pings Left
              </span>
            </div>

            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-2">
              {guessesList.length === 0 ? (
                <div className="text-xs text-slate-500 font-mono italic">No pings fired yet. Fire your first ping!</div>
              ) : (
                guessesList.map((g, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs font-mono py-1.5 border-b border-slate-900">
                    <span className="text-slate-400">Ping #{idx+1}: {g.depth}m</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                      g.feedback === 'correct' 
                        ? 'bg-emerald-500/20 text-emerald-400' 
                        : g.feedback === 'deeper' 
                          ? 'bg-indigo-500/20 text-indigo-400' 
                          : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {g.feedback}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Current range statistics */}
          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 text-center font-mono space-y-1">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Possible Treasure Range</div>
            <div className="text-base font-black text-orange-400">
              {minDepth}m to {maxDepth}m
            </div>
            <div className="text-[9px] text-slate-500">
              Best Strategy: Guess the middle: {Math.floor((minDepth + maxDepth) / 2)}m
            </div>
          </div>
        </div>

        {/* Ocean column simulator */}
        <div className="lg:col-span-8 bg-gradient-to-b from-sky-400 via-blue-600 to-indigo-950 border-2 border-slate-200 dark:border-slate-900 rounded-2xl p-5 flex flex-col justify-between gap-5 relative overflow-hidden h-[340px]">
          
          {/* Water background ripples effect */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(255,255,255,0.05)_0,transparent_100%)] pointer-events-none" />

          {/* Submarine Sprite */}
          <motion.div 
            className="absolute left-6 text-3xl z-10 select-none flex items-center gap-1"
            animate={{ y: (activeDivingDepth / 100) * 180 + 30 }}
            transition={{ duration: 1, ease: 'easeOut' }}
          >
            <span>🚢</span>
            {sonarAnimation && (
              <span className="text-orange-400 text-xs animate-ping pl-1 font-mono">🔊 ping...</span>
            )}
          </motion.div>

          {/* Treasure box */}
          {binaryStatus === 'won' && (
            <motion.div 
              className="absolute right-12 text-3xl"
              style={{ y: (targetDepth / 100) * 180 + 30 }}
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              👑✨🏆
            </motion.div>
          )}

          {/* Depth Ruler lines */}
          <div className="absolute right-3 top-5 bottom-5 w-4 flex flex-col justify-between border-r border-white/20 text-[9px] text-white/50 font-mono">
            <span>0m</span>
            <span>25m</span>
            <span>50m</span>
            <span>75m</span>
            <span>100m</span>
          </div>

          <div className="relative z-10 flex flex-col justify-between h-full">
            {/* Upper Input controls */}
            <div className="bg-slate-900/80 backdrop-blur-md p-4 rounded-xl border border-white/15 w-full max-w-sm space-y-3">
              <label className="text-xs font-black text-white block uppercase tracking-wider">
                Enter Sonar Target Depth (1 - 100)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={binaryGuess}
                  disabled={binaryStatus !== 'playing'}
                  onChange={(e) => setBinaryGuess(e.target.value)}
                  placeholder="e.g. 50"
                  className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white font-extrabold focus:outline-none focus:ring-2 focus:ring-orange-500 w-full"
                  onKeyDown={(e) => e.key === 'Enter' && handlePingSonar()}
                />
                <button
                  onClick={handlePingSonar}
                  disabled={binaryStatus !== 'playing' || !binaryGuess}
                  className="px-5 py-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-35 disabled:pointer-events-none text-white text-xs font-black rounded-lg transition-all cursor-pointer flex items-center gap-1"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Ping!</span>
                </button>
              </div>
            </div>

            {/* Visual Sonar Ripple */}
            <AnimatePresence>
              {sonarAnimation && (
                <motion.div 
                  initial={{ opacity: 0.5, scale: 0 }}
                  animate={{ opacity: 0, scale: 3.5 }}
                  exit={{ opacity: 0 }}
                  className="absolute left-10 top-1/2 w-12 h-12 rounded-full border-4 border-orange-400 pointer-events-none"
                />
              )}
            </AnimatePresence>

            {/* Status panel */}
            <div className="bg-slate-950/80 p-3 rounded-lg border border-white/10 text-xs font-mono text-white/90">
              {binaryStatus === 'playing' ? (
                <span>Piloting sub at {activeDivingDepth}m. Send pings to survey the depths!</span>
              ) : binaryStatus === 'won' ? (
                <span className="text-emerald-400 font-extrabold">🌟 GOLD SPOTTED AT {targetDepth} METRES! Beam it up!</span>
              ) : (
                <span className="text-rose-400">⚡ Battery flat! Sunken galleon remains lost at {targetDepth}m.</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Hub alerts */}
      <AnimatePresence>
        {binaryStatus === 'won' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="p-5 bg-emerald-50 dark:bg-emerald-950/20 border-2 border-emerald-200 dark:border-emerald-800/40 rounded-2xl flex items-start gap-4">
            <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
            <div className="space-y-2 text-sm md:text-base text-slate-800 dark:text-slate-200">
              <strong className="text-emerald-900 dark:text-emerald-400 font-black text-lg block">👑 Galleon Treasure Recovered!</strong>
              <p className="leading-relaxed">
                Spectacular search algorithm, {studentName}! By dividing the ocean search depth in half each time (Binary Search), you reduced a list of 100 items down to just one in under 7 attempts. If you searched line by line (linear search), you could have taken 100 tries!
              </p>
            </div>
          </motion.div>
        )}

        {binaryStatus === 'lost' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="p-5 bg-rose-50 dark:bg-rose-950/20 border-2 border-rose-200 dark:border-rose-800/40 rounded-2xl flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
            <div className="space-y-1.5 text-sm md:text-base text-slate-800 dark:text-slate-200">
              <strong className="text-rose-900 dark:text-rose-400 font-black text-lg block">Battery Drained! Sub Stalled</strong>
              <p className="leading-relaxed">
                Oh no, you ran out of sonar pings! The treasure chest was located at **{targetDepth} metres**. Remember to use the optimal binary search strategy next time (e.g., guess 50, then if deeper, guess the middle of 51-100: 75, etc.). Press Reset to recharge batteries!
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-end pt-2">
        <button
          onClick={() => handleResetChallenge('binary')}
          className="p-3 border-2 border-gray-200 hover:bg-gray-100 dark:border-slate-800 dark:hover:bg-slate-800 rounded-xl text-slate-500 transition-all cursor-pointer flex items-center gap-1.5 font-bold"
        >
          <RefreshCw className="w-4 h-4" />
          <span className="text-xs">Re-generate Chest & Reset Sub</span>
        </button>
      </div>
    </motion.div>
  );
}

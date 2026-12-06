/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Cpu, CheckCircle2 } from 'lucide-react';

interface AlgoVsAiSectionProps {
  isCompleted: boolean;
  onComplete: (points: number) => void;
}

const rulesPath = [
  { x: 8, y: 50, log: "🏁 Starting traditional robot vacuum... Running rigid hardcoded IF-THEN loop." },
  { x: 20, y: 50, log: "🧹 [Rule Engine] IF Path clear ➔ MOVE_FORWARD. (x: 20%, y: 50%)" },
  { x: 32, y: 50, log: "🧹 [Rule Engine] IF Path clear ➔ MOVE_FORWARD. (x: 32%, y: 50%)" },
  { x: 44, y: 50, log: "🧹 [Rule Engine] IF Path clear ➔ MOVE_FORWARD. (x: 44%, y: 50%)" },
  { x: 56, y: 50, log: "🧹 [Rule Engine] IF Path clear ➔ MOVE_FORWARD. (x: 56%, y: 50%)" },
  { x: 56, y: 50, log: "🐱 [ALERT] Dynamic obstacle (kitty cat) jumps directly in path at x: 58%!" },
];

const aiPath = [
  { x: 8, y: 50, log: "🏁 Starting AI-guided vacuum... Initializing sensory path-finding neural networks." },
  { x: 20, y: 50, log: "📡 [AI Model] Radar Sweep: Path clear. Probability of collision: 0.01. Sweep forward. (x: 20%)" },
  { x: 32, y: 50, log: "📡 [AI Model] Radar Sweep: Path clear. Probability of collision: 0.01. Sweep forward. (x: 32%)" },
  { x: 44, y: 50, log: "📡 [AI Model] Object detected at 55% (Couch obstacle). Confidence: 99.4%." },
  { x: 52, y: 22, log: "🧠 [AI Planner] Calculating dodge trajectory over static object. (x: 52%, y: 22%)" },
  { x: 64, y: 22, log: "🐱 [AI Sensors] Dynamic feline jumps on couch floor! Readjusting real-time speed. (x: 64%)" },
  { x: 74, y: 32, log: "🧠 [AI Planner] Obstacle clear. Initiating soft re-entry curve to floor. (x: 74%)" },
  { x: 82, y: 50, log: "📡 [AI Model] Successfully re-entered cleaning lane. Docking base locked. (x: 82%)" },
  { x: 92, y: 50, log: "🔌 [DOCK] Successfully plugged into charger with 0.00% error! Run successful!" },
];

const initialDustBunnies = [
  { id: 1, x: 20, y: 50, cleaned: false },
  { id: 2, x: 32, y: 50, cleaned: false },
  { id: 3, x: 44, y: 50, cleaned: false },
  { id: 4, x: 50, y: 22, cleaned: false },
  { id: 5, x: 74, y: 32, cleaned: false },
  { id: 6, x: 82, y: 50, cleaned: false },
];

export function AlgoVsAiSection({ isCompleted, onComplete }: AlgoVsAiSectionProps) {
  const [algoMode, setAlgoMode] = useState<'rules' | 'ai'>('rules');
  const [simActive, setSimActive] = useState<boolean>(false);
  const [simStep, setSimStep] = useState<number>(0);
  const [vacuumPos, setVacuumPos] = useState({ x: 8, y: 50 });
  const [simLog, setSimLog] = useState<string[]>([]);
  const [obstacleHit, setObstacleHit] = useState<boolean>(false);
  const [simPath, setSimPath] = useState<{ x: number; y: number }[]>([]);
  const [dustBunnies, setDustBunnies] = useState<{ id: number; x: number; y: number; cleaned: boolean }[]>(initialDustBunnies);

  // Grid simulation using percentage paths
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (simActive) {
      interval = setInterval(() => {
        setSimStep(prevStep => {
          const nextStep = prevStep + 1;
          const currentPath = algoMode === 'rules' ? rulesPath : aiPath;

          if (nextStep < currentPath.length) {
            const nextPoint = currentPath[nextStep];
            setVacuumPos({ x: nextPoint.x, y: nextPoint.y });
            setSimPath(prev => [...prev, { x: nextPoint.x, y: nextPoint.y }]);
            setSimLog(prev => [...prev, nextPoint.log]);

            // Clean up dust bunnies
            setDustBunnies(prevDust => prevDust.map(bunny => {
              const dx = bunny.x - nextPoint.x;
              const dy = bunny.y - nextPoint.y;
              const distance = Math.sqrt(dx * dx + dy * dy);
              if (distance < 9) {
                return { ...bunny, cleaned: true };
              }
              return bunny;
            }));

            // Handle Rules mode crash
            if (algoMode === 'rules' && nextStep === rulesPath.length - 1) {
              setObstacleHit(true);
              setSimLog(prev => [
                ...prev,
                "💥 [CRASH] Rigid flowchart encountered unexpected obstacle and frozen. System halted."
              ]);
              setSimActive(false);
            }

            // Handle AI success
            if (algoMode === 'ai' && nextStep === aiPath.length - 1) {
              setSimActive(false);
              if (!isCompleted) {
                onComplete(15);
              }
            }
          } else {
            setSimActive(false);
          }

          return nextStep;
        });
      }, 800);
    }
    return () => clearInterval(interval);
  }, [simActive, algoMode]);

  const handleStartSim = (mode: 'rules' | 'ai') => {
    setAlgoMode(mode);
    setVacuumPos({ x: 8, y: 50 });
    setSimStep(0);
    setObstacleHit(false);
    setSimPath([{ x: 8, y: 50 }]);
    setDustBunnies(initialDustBunnies.map(b => ({ ...b })));
    const firstLog = mode === 'rules' ? rulesPath[0].log : aiPath[0].log;
    setSimLog([firstLog]);
    setSimActive(true);
  };

  return (
    <motion.div
      key="algo_vs_ai-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-6"
    >
      <div className="space-y-2">
        <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
          <Cpu className="w-5 h-5 text-cyan-600" /> Challenge 3: Rule-Based Algorithms vs. Machine Learning
        </h3>
        <p className="text-sm text-slate-600">
          Standard algorithms use hard-coded rules: <code className="font-mono bg-slate-100 px-1 text-red-600">IF obstacle: TURN</code>.
          But what if unexpected events happen (like a moving pet)? AI uses sensory prediction models to generalized path plans. Watch them run side-by-side!
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Simulation Area */}
        <div className="lg:col-span-2 border border-slate-200 rounded-2xl overflow-hidden shadow-lg flex flex-col justify-between h-[360px] relative bg-slate-950">
          {/* Grid Floor Overlay */}
          <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
            backgroundImage: `linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }} />

          {/* Charging Dock Base */}
          <div className="absolute right-[4%] top-[50%] -translate-y-1/2 w-14 h-20 rounded-xl bg-slate-900 border-2 border-emerald-500/40 flex flex-col items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.15)] z-10">
            <span className="text-lg">🔌</span>
            <span className="text-[8px] font-black tracking-widest text-emerald-400 mt-1 uppercase">DOCK</span>
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse mt-1" />
          </div>

          {/* Couch Obstacle Object */}
          <div className="absolute left-[55%] top-[50%] -translate-x-1/2 -translate-y-1/2 px-4 py-3 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center gap-2 shadow-2xl z-10">
            <span className="text-xl">🛋️</span>
            <div className="text-left">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider leading-none">Couch Zone</p>
              <p className="text-[8px] text-slate-500">Static Obstacle</p>
            </div>
          </div>

          {/* Dynamic obstacle kitty cat */}
          {simStep >= 5 && (
            <motion.div
              initial={{ scale: 0, y: -20 }}
              animate={{ scale: 1, y: 0 }}
              className="absolute left-[56%] top-[40%] -translate-x-1/2 -translate-y-1/2 text-3xl z-20"
            >
              🐱
              <span className="absolute -top-3 -right-3 bg-red-600 text-[8px] font-black text-white px-1 py-0.5 rounded animate-bounce">JUMP!</span>
            </motion.div>
          )}

          {/* Dust Bunnies */}
          {dustBunnies.map(bunny => (
            !bunny.cleaned && (
              <div
                key={bunny.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center transition-all duration-300 scale-100"
                style={{ left: `${bunny.x}%`, top: `${bunny.y}%` }}
              >
                <span className="text-sm animate-pulse">💨</span>
              </div>
            )
          ))}

          {/* Path Trace Line */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
            {simPath.length > 1 && (
              <path
                d={`M ${simPath.map(p => {
                  // Convert percentage to exact bounding box percentages inside SVG path
                  return `${p.x}%,${p.y}%`;
                }).join(' L ')}`}
                fill="none"
                stroke={algoMode === 'ai' ? '#06b6d4' : '#f43f5e'}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opacity-70"
                strokeDasharray="5,4"
              />
            )}
          </svg>

          {/* Moving vacuum cleaner robot */}
          <motion.div
            className={`absolute w-12 h-12 rounded-full border-2 flex flex-col items-center justify-center text-xs shadow-xl z-30 -translate-x-1/2 -translate-y-1/2 transition-colors duration-300 ${
              obstacleHit
                ? 'bg-rose-950 border-rose-500 text-rose-200'
                : algoMode === 'ai'
                  ? 'bg-cyan-950 border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                  : 'bg-slate-900 border-slate-500 text-slate-200'
            }`}
            style={{ left: `${vacuumPos.x}%`, top: `${vacuumPos.y}%` }}
            animate={obstacleHit ? { rotate: [0, -10, 10, -10, 0] } : { scale: [1, 1.05, 1] }}
            transition={obstacleHit ? { duration: 0.4, repeat: 3 } : { repeat: Infinity, duration: 1.5 }}
          >
            <span className="text-sm">🤖</span>
            <span className="text-[7px] font-black tracking-widest uppercase">{algoMode === 'ai' ? 'ML-AI' : 'STATIC'}</span>
          </motion.div>

          {/* Crash Explosion */}
          {obstacleHit && (
            <div className="absolute left-[56%] top-[50%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-40">
              <span className="text-4xl animate-ping">💥</span>
              <span className="bg-red-600 text-white font-extrabold text-[9px] px-2 py-0.5 rounded shadow mt-2">COLLISION SHUTDOWN</span>
            </div>
          )}

          {/* Radar Range Finder (AI mode scanning) */}
          {algoMode === 'ai' && simActive && (
            <div
              className="absolute w-28 h-28 border border-cyan-400/30 rounded-full animate-ping pointer-events-none -translate-x-1/2 -translate-y-1/2 z-10 transition-all duration-300"
              style={{ left: `${vacuumPos.x}%`, top: `${vacuumPos.y}%` }}
            />
          )}

          {/* Simulation HUD bar */}
          <div className="p-3 bg-slate-900/90 backdrop-blur-xs text-slate-300 text-[10px] flex justify-between items-center border-b border-slate-800 z-10 font-mono">
            <span className="flex items-center gap-1.5 font-bold">
              <span className={`w-2 h-2 rounded-full ${simActive ? 'bg-amber-500 animate-pulse' : 'bg-slate-500'}`} />
              LIVING ROOM MAP SIMULATOR
            </span>
            <span className={`font-semibold ${obstacleHit ? 'text-red-400' : 'text-cyan-400'}`}>
              POS: {vacuumPos.x}%, {vacuumPos.y}% | CLEANED: {dustBunnies.filter(d => d.cleaned).length}/6 DUST
            </span>
          </div>

          {/* Footer Area */}
          <div className="p-3 bg-slate-900 border-t border-slate-800/60 z-10 flex gap-2">
            <button
              onClick={() => handleStartSim('rules')}
              disabled={simActive}
              className="flex-1 bg-slate-800 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs py-2 rounded-xl border border-slate-700 transition-colors"
            >
              Run Rule-Based Vacuum
            </button>
            <button
              onClick={() => handleStartSim('ai')}
              disabled={simActive}
              className="flex-1 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-bold text-xs py-2 rounded-xl shadow transition-colors"
            >
              Run ML AI Vacuum (Dodger)
            </button>
          </div>
        </div>

        {/* Console Logger */}
        <div className="bg-slate-950 text-cyan-400 p-4 rounded-2xl border border-slate-800/60 font-mono text-[10px] flex flex-col justify-between h-[360px] shadow-lg">
          <div>
            <div className="text-cyan-300 font-bold border-b border-cyan-800/50 pb-2 flex justify-between items-center uppercase tracking-wider">
              <span>📋 Controller Log</span>
              <span className="text-[8px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">THREAD_v1.0</span>
            </div>
            <div className="space-y-2 mt-3 overflow-y-auto max-h-[250px] scrollbar-thin">
              {simLog.map((log, idx) => {
                let logColor = 'text-slate-300';
                if (log.includes('💥') || log.includes('❌')) logColor = 'text-red-400 font-bold';
                if (log.includes('🎉') || log.includes('SUCCESS') || log.includes('🔌')) logColor = 'text-emerald-400 font-bold';
                if (log.includes('🧠') || log.includes('AI Planner')) logColor = 'text-cyan-300';
                return (
                  <div key={idx} className={`${logColor} leading-snug border-l border-slate-800 pl-2 py-0.5`}>
                    {log}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="text-slate-500 text-[9px] border-t border-slate-800/60 pt-2 flex justify-between">
            <span>CPU_TEMP: 42°C</span>
            <span>State: {simActive ? 'RUNNING' : obstacleHit ? 'CRASHED' : 'IDLE'}</span>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-gray-100 flex justify-between items-center flex-wrap gap-4">
        <span className="text-xs text-slate-500">
          💡 Run the <strong>ML AI Vacuum</strong> controller and help it avoid the dynamic feline obstacle to earn your points!
        </span>

        {isCompleted && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center gap-2.5 text-xs font-bold shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-600/10" />
            <span>Completed! 15 points awarded! AI adapts to environmental noise, unlike static codegates.</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
